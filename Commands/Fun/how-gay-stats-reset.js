const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { HowgayUser, HowgayGuild } = require('../../Database/Fun/howgay')
const { ResetStats } = require('../../Functions/Fun/stats-reset')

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
        await ResetStats(interaction, LangKey, { Name: 'how-gay', Title: 'Howgay Stats', UserModel: HowgayUser, GuildModel: HowgayGuild })
    }
}
