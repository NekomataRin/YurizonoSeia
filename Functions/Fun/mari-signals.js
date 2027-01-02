const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits: Can } = require('discord.js')
const mongoose = require('mongoose')
const wait = require('node:timers/promises').setTimeout

const Config = require('../../Utils/config')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { SavedLanguage } = require('../../Utils/language')
const { V2 } = require('../../Utils/container')
const { DbReady } = require('../../Database/connect')
const { Colors } = require('../../Assets/Achievements/stamps')
const { GiveStamps, TellLater, OfMari } = require('./stamp-book')
const { GiveGameExp, DAY_MS } = require('../Ranking/game-exp')

/*
New stamps right after a command of Iochi Mari (v2.8.0, owner's idea). She writes a small document in her capped collection StampSignals once
everything about a command is in her database ({ UserID, GuildID, ChannelID, Hidden = her answer was private, At }, UserID null = she has just
started), Seia waits there with a live ("tailable") cursor: no asking again and again. Only reads her database. A lost signal costs nothing: the
stamps are found after their next command with Seia, like before.
Stamps are only told to the one who got them (owner's rule), and without a command of her own Seia can't send a private message. So she leaves a
line with a button in that channel, the stamps show up in private when it's pressed (Events/interactionCreate/new-stamps.js)

A single player /song-guess also gives EXP (v2.17.0, owner's idea, her v2.21.0): its signal has `Game: { Kind: 'quiz', Points (as she shows them, with
the multiplier of the mods), Easy (a mod that makes it easier) }`, a draw of /song-gacha `{ Kind: 'gacha', Draws, Stars: { 4, 5, 6 -> cards } }` (v2.18.0). MariAt of Database/Ranking/game-exp.js = no game counts twice, so the games
that ended while Seia was away (a day at most) are counted at her start
*/
const RETRY_MS = 60000, OLD_MS = 2 * 60000            // looks for the collection again / a signal older than this is left to their next command
const NOTE_MS = 3 * 60000                             // how long the line stays when nobody presses it
const ALIVE_MS = 5000                                 // a cursor that lives this long works (a wrong collection refuses it at once)
const BUTTON = 'stamps:new:'                          // + the user's ID
const Notes = new Map()                               // channel + user -> the line that is there

function Note(UserID, New, vi) {
    const n = New.length, best = Math.max(...New.map(s => s.Stars))
    return V2({
        embeds: [new EmbedBuilder().setColor(Colors[best - 1]).setDescription(vi
            ? `<:SeiaPeek:1244890461592621147> <@${UserID}> Sensei vừa có **${n}** ấn mới nhờ Iochi Mari đó! Bấm để xem nhé, chỉ mình Sensei thấy thôi.`
            : `<:SeiaPeek:1244890461592621147> <@${UserID}> Sensei, Iochi Mari just got you **${n}** new stamp${(n === 1) ? '' : 's'}! Press to have a look, only you will see it.`)],
        components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(BUTTON + UserID).setStyle(ButtonStyle.Success)
            .setEmoji('1244128244664504392').setLabel(vi ? '| Xem ấn mới' : '| Show me'))],
        allowedMentions: { parse: [] }
    })
}

// Who a signal is about: { guild, user, member, channel } for the EXP, null = not on that server (anymore). Discord doesn't answer = without the
// member: no EXP is lost because of a slow connection
async function WhoOf(guild, UserID, ChannelID) {
    const member = await guild.members.fetch(UserID).catch(err => (err.code === 10007) ? null : undefined)
    if (member === null || member?.user.bot) return null
    const user = member?.user ?? guild.client.users.cache.get(UserID) ?? { id: UserID, username: UserID, toString: () => `<@${UserID}>` }
    return { guild, user, member: member ?? null, channel: guild.channels.cache.get(ChannelID) ?? null }
}

// EXP of one of her games, nothing else of the signal
async function GiveExp(client, { UserID, GuildID, ChannelID, Game, At }) {
    const guild = client.guilds.cache.get(GuildID), gacha = (Game?.Kind === 'gacha'), points = (gacha) ? Game : Number(Game?.Points)
    if (!UserID || !guild || !(gacha || (Game?.Kind === 'quiz' && points > 0)) || !(Clock.Now() - At < DAY_MS)) return
    const Who = await WhoOf(guild, UserID, ChannelID)
    if (Who) await GiveGameExp({ ...Who, Kind: Game.Kind, points, easy: !!Game.Easy, MariAt: At, at: At })
}

// Seia's start: the games that ended while she was away. One after the other, the oldest first (MariAt)
async function Missed(client, signals) {
    for (const signal of await signals.find({ At: { $gt: Clock.Now() - DAY_MS }, Game: { $exists: true } }).sort({ $natural: 1 }).toArray()) await GiveExp(client, signal)
}

async function OnSignal(client, { UserID, GuildID, ChannelID, Hidden, At, Game }) {
    if (Game) await GiveExp(client, { UserID, GuildID, ChannelID, Game, At }).catch(err => Log.Error('EXP of a game of Iochi Mari:', err))
    const guild = client.guilds.cache.get(GuildID)
    if (!UserID || !guild || Clock.Now() - At > OLD_MS) return
    const { New } = await GiveStamps(GuildID, UserID, ['uses', ...OfMari], { Who: await WhoOf(guild, UserID, ChannelID), Elsewhere: false })
    if (!New.length) return
    //Kept until they have seen them, whatever happens to the line below
    await TellLater(GuildID, UserID, New)
    if (Hidden) return

    const channel = guild.channels.cache.get(ChannelID) ?? await guild.channels.fetch(ChannelID).catch(() => null)
    const allowed = channel?.permissionsFor?.(guild.members.me)
    if (!allowed?.has([Can.ViewChannel, (channel.isThread()) ? Can.SendMessagesInThreads : Can.SendMessages])) return
    const Lang = await SavedLanguage(UserID).catch(() => null), key = `${ChannelID}:${UserID}`, before = Notes.get(key)
    const sent = await channel.send(Note(UserID, [...(before?.New ?? []), ...New], (Lang ?? 'vi') === 'vi')).catch(err => void Log.Warn('New stamps: no line in the channel:', err.message))
    if (!sent) return
    //One line per person: the new one stands for the old one too
    before?.Remove()
    const note = { New: [...(before?.New ?? []), ...New], Remove: () => { if (Notes.get(key) === note) Notes.delete(key); clearTimeout(timer); return sent.delete().catch(() => {}) } }
    const timer = setTimeout(note.Remove, NOTE_MS).unref()
    Notes.set(key, note)
}
// The line was used
const Used = (ChannelID, UserID) => Notes.get(`${ChannelID}:${UserID}`)?.Remove()

let listening = false
async function Listen(client) {
    if (listening) return
    listening = true
    let last = null, told = null
    const Tell = (state, ...line) => { if (told !== state) Log[(state === 'on') ? 'Info' : 'Warn']('Signals of Iochi Mari:', ...line); told = state }
    for (;;) {
        let alive = null
        try {
            const mongo = mongoose.connection.client
            if (mongo && DbReady()) {
                const signals = mongo.db(Config.Mari.Database).collection('StampSignals')
                if (!last) await Missed(client, signals).catch(err => Log.Warn('Games of Iochi Mari from while Seia was away: EXP not given:', err.message))
                //From the newest one on; after a break from the last one that was seen
                last ??= (await signals.find({}, { projection: { _id: 1 } }).sort({ $natural: -1 }).limit(1).next())?._id ?? null
                if (last) {
                    const cursor = signals.find({ _id: { $gt: last } }, { tailable: true, awaitData: true, maxAwaitTimeMS: 1000 })
                    alive = setTimeout(Tell, ALIVE_MS, 'on', 'listening').unref()
                    //null = the cursor is dead (collection emptied or made again)
                    for (let signal; (signal = await cursor.next()); last = signal._id) await OnSignal(client, signal).catch(err => Log.Error('Stamps after a command of Iochi Mari:', err))
                    await cursor.close().catch(() => {})
                }
            }
        } catch (err) {
            //She isn't there yet, no connection, or the collection isn't capped: the stamps come with the next command of Seia
            Tell('off', 'not available, trying again every minute:', err.message)
        }
        clearTimeout(alive)
        await wait(RETRY_MS, null, { ref: false })
    }
}

module.exports = { Listen, OnSignal, Used, BUTTON }
