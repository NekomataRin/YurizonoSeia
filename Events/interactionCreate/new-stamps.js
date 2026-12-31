const { MessageFlags } = require('discord.js')
const Log = require('../../Utils/logger')
const { NotYours } = require('../../Utils/buttons')
const { IsVi } = require('../../Utils/language')
const { TellWaiting } = require('../../Functions/Fun/stamp-book')
const { BUTTON, Used } = require('../../Functions/Fun/mari-signals')

// The button under "you have new stamps" (Functions/Fun/mari-signals.js): shows them in private and takes the line away. Nothing waits for it in
// memory, so it still works after a restart (old-buttons.js leaves it alone)
module.exports = async (client, interaction) => {
    if (!interaction.isButton() || !interaction.customId.startsWith(BUTTON) || !interaction.inCachedGuild()) return
    if (interaction.user.id !== interaction.customId.slice(BUTTON.length)) return void NotYours(interaction)
    if (!await interaction.deferUpdate().then(() => true, () => false)) return
    const Say = async (vi, en) => interaction.followUp({ content: (await IsVi(interaction)) ? vi : en, flags: MessageFlags.Ephemeral }).catch(() => {})
    try {
        if (!await TellWaiting(interaction)) await Say('<:seiaheh:1244128244664504392> Mấy ấn này Sensei xem rồi mà~ Mở `/stamp-book` để ngắm lại nhé!', '<:seiaheh:1244128244664504392> You have seen these already, Sensei~ Open `/stamp-book` to look at them again!')
    } catch (err) {
        Log.Error('New stamps not shown:', err)
        return void Say('<:seiaehem:1244128370669650060> Em chưa mở được cuốn sổ, Sensei bấm lại sau chút nhé...', '<:seiaehem:1244128370669650060> I can\'t open the book right now. Please press again in a moment, Sensei...')
    }
    Used(interaction.channelId, interaction.user.id)
    await interaction.deleteReply().catch(() => {})
}
