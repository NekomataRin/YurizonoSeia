const Level = require('../../Database/Ranking/Leveling')
const { FromTotal, GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')
const Log = require('../../Utils/logger')
const { Guilds, Exp, Restrictions } = require('../../Utils/Ranking/guilds')
const { GivesExp } = require('../../Functions/Ranking/exp-channels')
const { ExpMultiplier } = require('../../Functions/Ranking/exp-event')
const { UpdateRankRoles } = require('../../Functions/Ranking/rank-roles')
const { LevelUpMessage, NewRoleMessage, RealmUp } = require('../../Functions/Ranking/level-up')
const { SavedLanguage } = require('../../Utils/language')
const { AddGlobalExp } = require('../../Functions/Ranking/global-exp')
const { GiveStamps, TellLater } = require('../../Functions/Fun/stamp-book')

// guildId-userId of people who just got EXP (each message can't give EXP before this runs out)
const cd = new Set()

// min <= result < max
function Random(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
}

// Adds the EXP to the database itself (never read, count, write back: something else can change the total meanwhile).
// Returns the document after it
async function AddExp(message, amount) {
    //Same total on the leaderboard: whoever reached it first ranks higher (Discord's time of the message)
    const Add = () => Level.findOneAndUpdate(
        { GuildID: message.guild.id, UserID: message.author.id },
        { $inc: { total: amount }, $set: { ReachedAt: message.createdTimestamp }, $setOnInsert: { background: 'none', restrict: 'Code-0' } },
        { upsert: true, new: true }
    ).lean()
    //First EXP ever and the document was made by something else at the same moment: once more is enough
    return Add().catch(err => { if (err.code !== 11000) throw err; return Add() })
}

module.exports = async (client, message) => {
    if (message.author.bot || !message.inGuild()) return
    if ((message.content.length) <= 1) return

    //Only some categories / channels give EXP (Utils/Ranking/guilds.js)
    const GuildConfig = Guilds[message.guild.id]
    if (!GuildConfig || !GivesExp(message.channel, GuildConfig)) return

    const cdKey = `${message.guild.id}-${message.author.id}`
    if (cd.has(cdKey)) return

    //Event EXP lol (/exp-event): x2 to x5
    let xpToGive = Random(...Exp.Normal.Exp) * ExpMultiplier()
    const expCD = Random(...Exp.Normal.Cooldown) * 1000

    //Cooldown starts right away, so 2 fast messages can't both give EXP
    cd.add(cdKey)
    setTimeout(() => cd.delete(cdKey), expCD)

    //EXP penalty (/exp-penalty) of this server
    const Me = await Level.findOne({ GuildID: message.guild.id, UserID: message.author.id }).select('-_id restrict').lean()
    xpToGive = Math.floor(xpToGive * (Restrictions[Me?.restrict] ?? 1))
    if (xpToGive <= 0) return

    const { total } = await AddExp(message, xpToGive)
    const { level } = FromTotal(total), oldLevel = FromTotal(total - xpToGive).level
    //Global EXP: its own number, saved apart from the server's
    const world = await AddGlobalExp(message.author.id, message.guild.id, xpToGive, message.createdTimestamp)
    const global = (world === null) ? null : { from: GlobalFromTotal(world - xpToGive).level, to: GlobalFromTotal(world).level }, Broke = !!global && RealmUp(global.from, global.to)

    //Milestone roles (servers with RankRoles)
    const Roles = await UpdateRankRoles(message.member, total)
    if (level === oldLevel && !Roles.length && !Broke) return

    //In the language they chose with /setup-language. Never chosen (null: many people only chat) = the server's (Lang in guilds.js),
    //with a small line about how to change it. (undefined = the database didn't answer)
    const Channel = client.channels.cache.get(GuildConfig.LevelUpChannel) || message.channel, Saved = await SavedLanguage(message.author.id).catch(() => undefined)
    const vi = (Saved ?? GuildConfig.Lang ?? 'vi') === 'vi', Who = { member: message.member, user: message.author, vi, Hint: Saved === null }
    if (level === oldLevel && !Broke) return Channel.send(NewRoleMessage({ ...Who, Roles }))

    //Stamps of that level (/stamp-book). The first look can give others too: those are told in private, after their next command
    const { New } = await GiveStamps(message.guild.id, message.author.id, ['level', 'global']).catch(err => { Log.Error('Stamp book:', err); return { New: [] } })
    const Here = New.filter(s => ['level', 'global'].includes(s.Group)), Others = New.filter(s => !Here.includes(s))
    if (Others.length) await TellLater(message.guild.id, message.author.id, Others).catch(err => Log.Error('Stamp book:', err))

    await Channel.send(await LevelUpMessage({ ...Who, total, oldLevel, global, Roles, New: Here }))
}
