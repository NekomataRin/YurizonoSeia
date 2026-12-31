const { MessageFlags } = require('discord.js')
const Clock = require('../../Utils/clock')
const { IsVi } = require('../../Utils/language')
const { BUTTON } = require('../../Functions/Fun/mari-signals')

/*
A button / menu under a message from before Seia's last start: whatever waited for it is gone, and Discord would only say "This interaction
failed". Runs after commandrun.js (name order), which sets the clock right
*/
module.exports = async (client, interaction) => {
    if (!interaction.isMessageComponent()) return
    //Works after a restart too (new-stamps.js)
    if (interaction.customId.startsWith(BUTTON)) return
    if (interaction.message.createdTimestamp >= Clock.Now() - process.uptime() * 1000) return
    //Not the language of /setup-language when the database is slow: Discord only waits 3 seconds
    const vi = await Promise.race([IsVi(interaction), new Promise(resolve => setTimeout(resolve, 1000, interaction.locale === 'vi'))])
    await interaction.reply({
        content: (vi)
            ? '<:seiaehem:1244128370669650060> Em vừa khởi động lại nên mấy nút ở đây không dùng được nữa rồi. Sensei mở lại lệnh giúp em nhé!\n-# Ván `/game-2048` đang chơi dở thì em đã lưu, mở lệnh rồi bấm **Chơi tiếp** là được.'
            : '<:seiaehem:1244128370669650060> I was restarted, so these buttons don\'t work anymore. Please use the command again, Sensei!\n-# A running `/game-2048` is saved: open the command and press **Go on**.',
        flags: MessageFlags.Ephemeral
    }).catch(() => {})
}
