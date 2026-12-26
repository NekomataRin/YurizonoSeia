const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const wait = require('node:timers/promises').setTimeout

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const Log = require('../../Utils/logger')
const Level = require('../../Database/Ranking/Leveling')
const GlobalExp = require('../../Database/Ranking/global-exp')
const { ResetGlobalExp } = require('../../Functions/Ranking/global-exp')
const { Confirm } = require('../../Functions/Server/confirm')
const { RequireMod, RequireOwner } = require('../../Functions/Moderation/mod')
const { ClearLevelRoles } = require('../../Functions/Ranking/rank-roles')
const { V2 } = require('../../Utils/container')

// scope:Global = the global EXP of everyone, on every server: bot owners only, a backup is saved first. Server EXP isn't touched
async function ResetGlobal(interaction, LangKey) {
    const vi = (LangKey === 'vi')
    if (!await RequireOwner(interaction, LangKey, vi
        ? 'EXP toàn cầu là của mọi server, nên chỉ chủ bot mới được reset thôi. Sensei vẫn reset được EXP của server này nha!'
        : 'The global EXP belongs to every server, so only the bot owners can reset it. You can still reset this server\'s EXP!')) return
    const Embed = (color, desc) => SeiaEmbed(interaction, color).setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Reset EXP Toàn Cầu' : 'Global EXP Reset'}`).setDescription(`<:SeiaSip:1244890166116618340> • ${desc}`)

    const Users = await GlobalExp.countDocuments({})
    if (!Users) return interaction.editReply({ embeds: [Embed('Grey', vi ? 'Chưa ai có EXP toàn cầu cả, không có gì để xoá đâu Sensei.' : 'Nobody has any global EXP yet, there is nothing to delete, Sensei.')] })

    const choice = await Confirm(interaction, LangKey,
        Embed('White', vi
            ? `Sensei có chắc muốn reset **EXP toàn cầu của mọi người, ở MỌI server** không?\n1. EXP toàn cầu của \`${Users}\` người sẽ về 0\n2. EXP, level và role của từng server vẫn giữ nguyên\n3. Em sẽ lưu một bản backup trước khi xoá\n\n<:MikaTired:1416618244281991258> **Đồng ý** || <:murasmile:1519644173118996550> **Giữ lại**`
            : `Are you sure you want to reset the **global EXP of everyone, on EVERY server**?\n1. The global EXP of \`${Users}\` users goes back to 0\n2. The EXP, levels and roles of each server stay as they are\n3. A backup is saved first\n\n<:MikaTired:1416618244281991258> **Agree** || <:murasmile:1519644173118996550> **Keep**`),
        Embed('Green', vi ? 'EXP toàn cầu vẫn y như cũ nhé...' : 'The global EXP is still the same as before...'))
    if (!choice) return

    //The confirm message is a Components V2 box: its next edits are V2 too
    await choice.update(V2({ embeds: [Embed('Yellow', vi ? 'Đang lưu backup rồi reset EXP toàn cầu... Xin chờ một chút...' : 'Saving a backup, then resetting the global EXP... Please wait...')] }))
    try {
        const { file, deletedCount } = await ResetGlobalExp(interaction.user.id)
        Log.Warn(`Global EXP reset by ${interaction.user.username} (${interaction.user.id}): ${deletedCount} user(s), backup ${file}`)
        await interaction.editReply(V2({ embeds: [Embed('Red', vi ? `Đã reset EXP toàn cầu của \`${deletedCount}\` người rồi nhé!\n> Backup: \`backups/${file}\`` : `The global EXP of \`${deletedCount}\` users was reset!\n> Backup: \`backups/${file}\``)] }))
    } catch (err) {
        Log.Error('/leaderboard-reset scope:Global failed:', err)
        await interaction.editReply(V2({ embeds: [Embed('Red', vi ? `Em chưa reset được EXP toàn cầu, Sensei thử lại sau nhé.\n\`${err.message}\`` : `I couldn't reset the global EXP, please try again later, Sensei.\n\`${err.message}\``)] }))
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard-reset')
        .setDescription('-Mod/Owner Only- Reset the EXP of everyone on this server (cannot be undone)')
        .setDescriptionLocalizations({ vi: '-Mod/Owner Only- Reset EXP của mọi người trong server này (không hoàn tác được)' })
        .addStringOption(option =>
            option.setName('scope')
                .setDescription('This server, or the global EXP of every server (bot owners only) - Default: Server')
                .setDescriptionLocalizations({ vi: 'EXP của server này, hoặc EXP toàn cầu (chỉ chủ bot) - Mặc định: Server' })
                .addChoices(
                    { name: '[Server]', value: 'server', name_localizations: { vi: '[Server] Server này' } },
                    { name: '[Global]', value: 'global', name_localizations: { vi: '[Global] Toàn cầu' } })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        if (interaction.options.getString('scope') === 'global') return ResetGlobal(interaction, LangKey)

        //Mod roles of this server (Utils/config.js Roles) or a bot owner
        if (!await RequireMod(interaction, LangKey, true)) return

        const ChoicesButton = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('yes')
                    .setLabel(vi ? '| Có' : '| Yes')
                    .setEmoji('1384989806593048727')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('no')
                    .setLabel(vi ? '| Không' : '| No')
                    .setEmoji('1230898036205682778')
                    .setStyle(ButtonStyle.Secondary)
            )

        //Components V2 box: the Yes / No buttons sit inside it, every later edit of this message is V2 too
        const message = await interaction.editReply(V2({
            embeds: [SeiaEmbed(interaction)
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Reset Bảng Xếp Hạng - Lưu ý' : 'Leaderboard Reset - Notice'}`)
                .setDescription(vi
                    ? '<:SeiaSip:1244890166116618340> • Sensei có chắc muốn reset toàn bộ dữ liệu ranking của mọi thành viên trong server này không? Trước khi làm, có vài điều cần biết:\n1. Toàn bộ EXP sẽ bị xoá\n2. Đã làm rồi thì không thể hoàn tác được nữa\n3. Rank card đã mở khoá và background đang dùng vẫn được giữ\n4. EXP toàn cầu (`/leaderboard scope:[Global]`) không bị ảnh hưởng'
                    : '<:SeiaSip:1244890166116618340> • Are you sure you want to reset all ranking data from all members of this server? Before you do, here are some things before you proceed:\n1. This will delete all EXP data\n2. Once this process has been done, it cannot be reverted back\n3. Unlocked rank cards and equipped backgrounds are kept\n4. Global EXP (`/leaderboard scope:[Global]`) isn\'t affected')],
            components: [ChoicesButton]
        }))

        //1 minute to answer, then the buttons go away
        const choice = await message.awaitMessageComponent({ filter: a => a.user.id === interaction.user.id, time: 60000 }).catch(() => null)
        if (!choice || choice.customId === 'no') {
            const ResetReject = SeiaEmbed(interaction, 'Green')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Reset Bảng Xếp Hạng - Đã huỷ' : 'Leaderboard Reset - Aborted'}`)
                .setDescription(vi ? '<:SeiaSip:1244890166116618340> • Bảng xếp hạng EXP của server vẫn y như cũ nhé...' : '<:SeiaSip:1244890166116618340> • Well, the server\'s exp leaderboard is still the same as before...')
            return (choice) ? choice.update(V2({ embeds: [ResetReject] })) : interaction.editReply(V2({ embeds: [ResetReject] }))
        }

        await choice.update(V2({
            embeds: [SeiaEmbed(interaction, 'Yellow')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Reset Bảng Xếp Hạng - Đang tiến hành' : 'Leaderboard Reset - Proceeding'}`)
                .setDescription(vi ? '<:SeiaSip:1244890166116618340> • Đang reset hệ thống EXP của server... Xin chờ một chút...' : '<:SeiaSip:1244890166116618340> • Resetting the server\'s exp system... Please wait...')]
        }))
        await wait(3000)

        //EXP goes back to 0 (this server's only: the global EXP is saved apart). Users with a background or a restriction keep their document so those aren't lost
        const GuildID = interaction.guild.id
        await Level.updateMany({ GuildID }, { $set: { exp: 0, level: 0, total: 0 }, $unset: { ReachedAt: '' } })
        await Level.deleteMany({ GuildID, background: { $in: ['none', null] }, restrict: { $in: ['Code-0', null] } })

        //Level roles go too (servers with RankRoles in Utils/Ranking/guilds.js). TotalExp roles are permanent and stay
        const Cleared = await ClearLevelRoles(interaction.guild)

        await interaction.editReply(V2({
            embeds: [SeiaEmbed(interaction, 'Red')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Reset Bảng Xếp Hạng - Xong!' : 'Leaderboard Reset - Done!'}`)
                .setDescription(vi
                    ? `<:seiaheh:1244128244664504392> • Dữ liệu ranking của các thành viên đã bị xoá, mong là Sensei không hối hận nha, hihi${(Cleared) ? `\n> Đã gỡ role ranking của \`${Cleared}\` thành viên` : ''}`
                    : `<:seiaheh:1244128244664504392> • The server members' ranking data has been deleted, hope you won't regret it, heehee${(Cleared) ? `\n> Removed the ranking roles from \`${Cleared}\` members` : ''}`)]
        }))
    }
}
