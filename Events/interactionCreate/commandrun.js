const { MessageFlags } = require('discord.js')
const Log = require('../../Utils/logger')
const Clock = require('../../Utils/clock')
const { BlockRestricted } = require('../../Functions/Moderation/restrict')
const { IsVi } = require('../../Utils/language')
const { V2 } = require('../../Utils/container')
const { Report, ErrorLine } = require('../../Utils/report')
const { AfterCommand } = require('../../Functions/Fun/stamp-book')

module.exports = async (client, interaction) => {
    //Keeps Seia's clock in line with Discord's (cooldowns use it)
    Clock.Sync(interaction.createdTimestamp)

    if (!interaction.isChatInputCommand() && !interaction.isAutocomplete()) return
    if (!interaction.inCachedGuild()) return

    const command = client.commands.get(interaction.commandName)
    if (!command) return

    if (interaction.isAutocomplete()) {
        if (!command.autocomplete) return
        try {
            await command.autocomplete(interaction)
        } catch (err) {
            Log.Error(`Autocomplete /${interaction.commandName}:`, err)
            await interaction.respond([]).catch(() => {})
        }
        return
    }

    try {
        Log.Debug(`/${interaction.commandName} by ${interaction.user.username} (${interaction.user.id})`)
        //Restricted by a Mod (/restrict): every command except /help and /setup-language
        if (await BlockRestricted(interaction)) return
        await command.execute(interaction)
        //Stamp book: counts the command + new stamps, in the background: a problem there isn't one of the command
        AfterCommand(interaction).catch(err => Log.Error('Stamp book:', err))
    } catch (err) {
        const args = [`Command /${interaction.commandName}:`, err]
        Log.Print(...args)
        const bug = Report(args, { chat: false, context: interaction })

        //Tell the user instead of leaving "Seia is thinking..." forever, with the error in short
        const vi = await IsVi(interaction)
        const content = `${(vi)
            ? '<a:SeiaMuted:1336385867136241705> Sensei... có lỗi gì đó khi chạy lệnh này rồi. Sensei thử lại sau nhé!'
            : '<a:SeiaMuted:1336385867136241705> Sensei... something went wrong while running this command. Please try again later!'}\n${ErrorLine(vi, bug)}`
        //A message that already became a Components V2 box only accepts V2 edits
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply({ content, embeds: [], components: [], files: [] })
                .catch(() => interaction.editReply(V2({ content, files: [], attachments: [] })))
                .catch(() => {})
        }
        else await interaction.reply({ content, flags: MessageFlags.Ephemeral }).catch(() => {})
    }
}
