const { PermissionFlagsBits } = require('discord.js')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { MemberLogChannel } = require('../../Functions/Server/member-log')

const Needed = ['ViewChannel', 'SendMessages', 'EmbedLinks', 'AttachFiles']

// Startup report: where the join / leave messages of each server go, and can Seia post there?
module.exports = async (client) => {
    for (const [guildId, Entry] of Object.entries(Config.Channels.MemberLog)) {
        const guild = client.guilds.cache.get(guildId)
        if (!guild) continue
        for (const Which of ['Welcome', 'Goodbye']) {
            if (!Entry[Which]) continue
            const channel = MemberLogChannel(guild, Which)
            if (!channel) {
                Log.Warn(`${Which} (${guild.name}) - channel "${Entry[Which]}" not found, no message will be sent`)
                continue
            }
            const missing = Needed.filter(p => !channel.permissionsFor(guild.members.me)?.has(PermissionFlagsBits[p]))
            if (missing.length) Log.Warn(`${Which} (${guild.name}) - missing permissions in #${channel.name}: ${missing.join(', ')}`)
            else Log.Info(`${Which} (${guild.name}) - #${channel.name}`)
        }
    }
}
