const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const { FromTotal, GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')
const Clock = require('../../Utils/clock')
const Level = require('../../Database/Ranking/Leveling')
const BotOwner = require('../../Utils/owners')
const { UpdateRankRoles } = require('../../Functions/Ranking/rank-roles')
const { SetGlobalExp } = require('../../Functions/Ranking/global-exp')

module.exports = {
    data: new SlashCommandBuilder()
        .setName('exp-set')
        .setDescription('-Owner Only- Set the total EXP of a user (or yours)')
        .setDescriptionLocalizations({ vi: '-Owner Only- Đặt tổng EXP cho một người dùng (hoặc cho bạn)' })
        .addIntegerOption(option =>
            option.setName('total-exp')
                .setDescription('Set the total exp of that user')
                .setDescriptionLocalizations({ vi: 'Tổng EXP của người dùng đó' })
                .setMinValue(0)
                .setMaxValue(1e12)     // level 258,182: 6 digits still fit in the hexagon of the /rank card
                .setRequired(true)
        )
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Whose EXP - Default: yours')
                .setDescriptionLocalizations({ vi: 'EXP của ai - Mặc định: của bạn' })
                .setRequired(false))
        .addStringOption(option =>
            option.setName('scope')
                .setDescription('The EXP of this server or the global EXP, one never changes the other - Default: Server')
                .setDescriptionLocalizations({ vi: 'EXP của server này hay EXP toàn cầu, sửa cái này không đổi cái kia - Mặc định: Server' })
                .addChoices(
                    { name: '[Server]', value: 'server', name_localizations: { vi: '[Server] Server này' } },
                    { name: '[Global]', value: 'global', name_localizations: { vi: '[Global] Toàn cầu' } })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        //Only the first 2 owners
        if (!BotOwner.slice(0, 2).includes(interaction.user.id)) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Không đủ quyền' : 'No permissions'}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? 'Sensei không có đủ quyền để dùng lệnh này...' : 'You do not have enough permissions to run this command...'}`)]
            })
        }

        const user = interaction.options.getUser('user') || interaction.user
        if (await PickedBot(interaction, LangKey, user)) return
        const Total_Exp = interaction.options.getInteger('total-exp')

        //Global EXP: its own number, the server's EXP and roles stay as they are
        if (interaction.options.getString('scope') === 'global') {
            const Old = await SetGlobalExp(user.id, interaction.guild.id, Total_Exp)
            const { level, exp } = GlobalFromTotal(Total_Exp)
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Blue')
                    .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Đã sửa EXP toàn cầu' : 'Edited Global EXP'}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? 'Người dùng' : 'User'}: ${user} | ${vi ? 'Tổng EXP toàn cầu' : 'Total global Exp'}: ${Old ?? 0} >> ${Total_Exp} | Level: ${GlobalFromTotal(Old ?? 0).level} >> ${level} | Exp: ${exp}`)]
            })
        }

        const { level, exp } = FromTotal(Total_Exp)

        const before = await Level.findOneAndUpdate(
            { GuildID: interaction.guild.id, UserID: user.id },
            { $set: { total: Total_Exp, ReachedAt: Clock.Now() } },
            { upsert: true }
        ).lean()

        //Ranking roles follow the new level exactly (servers with RankRoles)
        const member = await interaction.guild.members.fetch(user.id).catch(() => null)
        const Granted = await UpdateRankRoles(member, Total_Exp, true)
        const GrantedNotes = Granted.map(id => `\n> Granted ${user} role - <@&${id}>`).join('')
        const Old = FromTotal(before?.total)
        const L = vi ? { User: 'Người dùng', Total: 'Tổng EXP' } : { User: 'User', Total: 'Total Exp' }

        const ResultEmbed = (!before)
            ? SeiaEmbed(interaction, 'Green')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Dữ liệu rank mới' : 'New Rank Data'}`)
                .setDescription(`<:seiaehem:1244128370669650060> • ${L.User}: ${user} | ${L.Total}: ${Total_Exp} | Level: ${level} | Exp: ${exp}${GrantedNotes}`)
            : SeiaEmbed(interaction, 'Blue')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Đã sửa dữ liệu rank' : 'Edited Rank Data'}`)
                .setDescription(`<:seiaehem:1244128370669650060> • ${L.User}: ${user} | ${L.Total}: ${before.total} >> ${Total_Exp} | Level: ${Old.level} >> ${level} | Exp: ${Old.exp} >> ${exp}${GrantedNotes}`)

        await interaction.editReply({ embeds: [ResultEmbed] })
    }
}
