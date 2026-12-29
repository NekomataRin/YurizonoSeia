const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { OmikujiUser, OmikujiGuild } = require('../../Database/Fun/omikuji')
const { ResetStats } = require('../../Functions/Fun/stats-reset')

module.exports = {
    MainOnly: true,      // LazyTale's world: only Lazy Gang has it (Handlers/commandHandler.js)
    data: new SlashCommandBuilder()
        .setName('omikuji-stats-reset')
        .setDescription('-Mod/Owner Only- Delete the omikuji stats of this server or of one user (backup saved first)')
        .setDescriptionLocalizations({ vi: '-Mod/Owner Only- Xoá thống kê omikuji của server hoặc của một người (có lưu backup trước)' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Only this user\'s stats (the server total is kept) - Default: the whole server')
                .setDescriptionLocalizations({ vi: 'Chỉ xoá thống kê của người này (giữ tổng của server) - Mặc định: cả server' })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        await ResetStats(interaction, LangKey, { Name: 'omikuji', Title: 'Omikuji Stats', UserModel: OmikujiUser, GuildModel: OmikujiGuild })
    }
}
