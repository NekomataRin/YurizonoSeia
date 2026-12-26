const { ChannelType, PermissionFlagsBits } = require('discord.js')

const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const Notices = require('../../Assets/MessageLog/notices')
const BotChannel = require('../../Database/Server/bot-channels')
const { BuildMessages } = require('../../Commands/Utils/changelog')

// guildId -> ID of the log channel Seia made there (known once she has started)
const Made = new Map()

// The log channel of a server (Utils/config.js MessageLog), null = no log.
// Deleted / edited messages (Events) and moderation actions (ModLog in Functions/Moderation/mod.js) share it
function MessageLogChannel(guild) {
    const Setting = Config.Channels.MessageLog[guild.id]
    const id = (typeof Setting === 'string') ? Setting : Made.get(guild.id)
    return (id && guild.channels.cache.get(id)) || null
}

// A channel with the right name only counts when members can't see it: deleted messages must never show up in public
const HiddenChannel = (guild, Name) => guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.name === Name
    && !c.permissionsFor(guild.roles.everyone)?.has(PermissionFlagsBits.ViewChannel))

// Startup: finds the log channel of a server, makes it the first time (only admins and Seia see it).
// Once it's made it belongs to the admins: a new name or place is kept, a deleted one is never made again
async function SetupMessageLog(guild, Setting) {
    const Key = { GuildID: guild.id, Name: Setting.Name }
    let Saved = null, Known = true
    try {
        Saved = await BotChannel.findOne(Key).lean()
    } catch {
        Known = false
    }

    let channel = guild.channels.cache.get(Saved?.ChannelID) ?? HiddenChannel(guild, Setting.Name), created = false
    if (!channel) {
        if (!Known) {
            Log.Warn(`Message log (${guild.name}): the database doesn't answer, #${Setting.Name} is looked for on the next start`)
            return null
        }
        if (Saved) {
            Log.Info(`Message log (${guild.name}): #${Setting.Name} was deleted there, nothing is logged (a new hidden channel with that name turns it on again)`)
            return null
        }
        channel = await guild.channels.create({
            name: Setting.Name,
            type: ChannelType.GuildText,
            parent: guild.channels.cache.get(Setting.Category)?.id,
            topic: Setting.Topic,
            permissionOverwrites: [
                { id: guild.id, deny: ['ViewChannel'] },
                { id: guild.client.user.id, allow: ['ViewChannel', 'SendMessages', 'EmbedLinks', 'AttachFiles', 'ReadMessageHistory'] }
            ],
            reason: 'Log of deleted / edited messages + mod actions, made by Seia'
        })
        created = true
    }

    Made.set(guild.id, channel.id)
    Log.Info(`Message log (${guild.name}) - #${channel.name}${created ? ' (just made)' : ''}`)
    if (!Known) return channel

    try {
        const New = (Saved?.ChannelID !== channel.id)
        if (New) await BotChannel.updateOne(Key, { $set: { ChannelID: channel.id, Noticed: false } }, { upsert: true })
        // The owner's note, once per channel, forwarded to the owner's own log: they can't see this channel.
        // Only the note, what members wrote stays on their server
        if (Notices[guild.id] && (New || !Saved.Noticed)) {
            const Posted = []
            for (const message of BuildMessages(Notices[guild.id])) Posted.push(await channel.send(message))
            await BotChannel.updateOne(Key, { $set: { Noticed: true } })
            if (Setting.ForwardNote) {
                for (const message of Posted) {
                    await message.forward(Setting.ForwardNote).catch(err => Log.Error(`Message log (${guild.name}): the note is posted, but cannot be forwarded:`, err))
                }
            }
        }
    } catch (err) {
        Log.Warn(`Message log (${guild.name}): cannot save the channel or post the note in it (${err.message}), trying again on the next start`)
    }
    return channel
}

async function SetupMessageLogs(client) {
    for (const [guildId, Setting] of Object.entries(Config.Channels.MessageLog)) {
        const guild = client.guilds.cache.get(guildId)
        if (!guild?.available || typeof Setting === 'string') continue
        await SetupMessageLog(guild, Setting).catch(err => Log.Error(`Message log (${guild.name}):`, err))
    }
}

module.exports = { MessageLogChannel, SetupMessageLogs }
