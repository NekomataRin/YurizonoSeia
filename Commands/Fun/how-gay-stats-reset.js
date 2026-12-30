const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { HowgayUser, HowgayGuild } = require('../../Database/Fun/howgay')
const { ResetStats } = require('../../Functions/Fun/stats-reset')
const { Restoring } = require('../../Functions/Fun/howgay-history')
const { SeiaEmbed } = require('../../Utils/embed')

module.exports = {
    data: new SlashCommandBuilder()
        .setName('how-gay-stats-reset')
        .setDescription('-Mod/Owner Only- Delete the howgay stats of this server or of one user (backup saved first)')
        .setDescriptionLocalizations({ vi: '-Mod/Owner Only- Xoá thống kê howgay của server hoặc của một người (có lưu backup trước)' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Only the stats of checks on this user (the server total is kept) - Default: the whole server')
                .setDescriptionLocalizations({ vi: 'Chỉ xoá thống kê của người này (giữ tổng của server) - Mặc định: cả server' })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        //The old results are still being counted: what is deleted now would come back with them
        if (Restoring()) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Yellow').setTitle('**Howgay Stats - Reset**').setDescription((LangKey === 'vi')
                    ? '<:SeiaSip:1244890166116618340> Em vẫn đang đếm lại thống kê `/how-gay` ngày xưa, xoá bây giờ thì lát nữa số cũ lại hiện ra. Sensei đợi em đếm xong (khoảng một tiếng sau khi khởi động) nhé!'
                    : '<:SeiaSip:1244890166116618340> I\'m still counting the old `/how-gay` stats, anything deleted now would come back with them. Please wait until I\'m done (about an hour after I started), Sensei!')]
            })
        }
        await ResetStats(interaction, LangKey, { Name: 'how-gay', Title: 'Howgay Stats', UserModel: HowgayUser, GuildModel: HowgayGuild })
    }
}
