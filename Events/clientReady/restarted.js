const { WebhookClient } = require('discord.js')
const { SeiaEmbed } = require('../../Utils/embed')
const Log = require('../../Utils/logger')
const { Take } = require('../../Utils/restart-note')
const { version } = require('../../package.json')

// Seia is back after /restart: finishes the message of that command (its token works for 15 minutes)
module.exports = async (client) => {
    const note = Take()
    if (!note) return
    const { app, token, user, at, vi, text } = note, seconds = Math.max(Math.round((Date.now() - at) / 1000), 1)
    Log.Info(`Restarted in ${seconds}s, running v${version}`)
    const embed = SeiaEmbed({ user: await client.users.fetch(user) }, 'Green')
        .setTitle(`<:seiaheh:1244128244664504392> • ${vi ? 'Em quay lại rồi đây!' : 'I\'m back!'}`)
        .setDescription(`${text}\n<:seiaehem:1244128370669650060> • ${vi ? `Đang chạy \`v${version}\`, khởi động lại mất \`${seconds}s\`` : `Running \`v${version}\`, restarted in \`${seconds}s\``}`)
    await new WebhookClient({ id: app, token }).editMessage('@original', { embeds: [embed] }).catch(err => Log.Warn('/restart: could not finish its message:', err.message))
}
