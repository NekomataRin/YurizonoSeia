const { SlashCommandBuilder, ActionRowBuilder, UserSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed, AvatarOf } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { SendPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const HowgayConfig = require('../../Assets/Howgay/config')
const SpecialCases = require('../../Assets/Howgay/special-cases')
const { SpecialDbKey } = require('../../Functions/Fun/howgay')
const { HowgayUser, HowgayGuild } = require('../../Database/Fun/howgay')
const { HowgayStatsImage } = require('../../Functions/Images/howgay-stats')
const { NameOf } = require('../../Functions/Images/panels')
const { V2 } = require('../../Utils/container')

const AvatarSize = { extension: 'png', forceStatic: true, size: 256 }
const Percent = (list, fn) => (list?.length) ? `${Number(fn(...list)).toFixed(4)}` : '--'

module.exports = {
    data: new SlashCommandBuilder()
        .setName('how-gay-stats')
        .setDescription('See the stats of /how-gay on User or Server')
        .setDescriptionLocalizations({ vi: "Xem thống kê số lần sử dụng lệnh /how-gay lên người dùng hoặc server" }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const UserTitle = vi ? `<:imgay:1356678016348197047> Thống Kê Chỉ Số Gay Của Người Dùng` : `<:imgay:1356678016348197047> Checking Gayness Stats Of A User`
        const ServerTitle = vi ? `<:imgay:1356678016348197047> Thống Kê Chỉ Số Gay Của Cả Server` : `<:imgay:1356678016348197047> Checking Gayness Stats Of Server`

        const UserRow = new ActionRowBuilder().addComponents(
            new UserSelectMenuBuilder()
                .setCustomId('user-selector')
                .setPlaceholder(vi ? 'Hãy Chọn Người Dùng' : 'Please Choose A User')
                .setMinValues(1)
                .setMaxValues(1)
        )
        const SkipRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('skip')
                .setLabel('[Skip]')
                .setEmoji('1356028568961941636')
                .setStyle(ButtonStyle.Secondary)
        )

        //Components V2 box: the user menu + [Skip] sit inside it, every later edit of this message is V2 too
        const InputEmbed = await interaction.editReply(V2({
            embeds: [SeiaEmbed(interaction)
                .setTitle(UserTitle)
                .setDescription(vi ? `Hãy chọn người dùng để xem thông kê, hoặc bấm nút [<:HikariREE:1356028568961941636> Skip] để xem thống kê của server` : `Please choose the user you want to check the stats, or press [<:HikariREE:1356028568961941636> Skip] for the server's stats`)],
            components: [UserRow, SkipRow]
        }))

        const confirm = await InputEmbed.awaitMessageComponent({ filter: i => i.user.id === interaction.user.id, time: 30000 }).catch(() => null)
        if (!confirm) {
            return interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`Err - Timed Out`)
                    .setDescription(vi ? `Sensei chưa chọn gì cả, chọn lại giúp em nhé!` : `Sensei, you didn't pick anything, please try again!`)]
            }))
        }
        await confirm.deferUpdate()

        // The stats picture under a short line; null when it can't be drawn (the caller shows the old text then)
        const Picture = async (Title, Head, Args) => {
            try {
                const [File, Ref] = await HowgayStatsImage({ vi, ...Args })
                return await interaction.editReply(V2({ embeds: [SeiaEmbed(interaction).setTitle(Title).setDescription(Head).setImage(Ref)], files: [File] }))
            } catch (err) {
                Log.Error('/how-gay-stats: picture failed, text instead:', err)
                return null
            }
        }

        //User stats
        if (confirm.customId === 'user-selector') {
            const targetid = confirm.values[0]
            await interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction).setTitle(UserTitle).setDescription(vi ? `Chờ em load thống kê của <@${targetid}> một chút nhé...` : `Please wait for the stats of <@${targetid}>...`)]
            }))

            const UserObj = await HowgayUser.findOne({ GuildID: interaction.guild.id, UserID: targetid }).lean()
            if (!UserObj) {
                return interaction.editReply(V2({
                    embeds: [SeiaEmbed(interaction).setTitle(UserTitle)
                        .setDescription(vi ? `<a:SeiaMuted:1336385867136241705> Chà, người dùng này <@${targetid}> hiện không có thống kê (có lẽ người này nằm trong danh sách miễn hoặc chưa từng bị check, lmao)` : `<a:SeiaMuted:1336385867136241705> Well, <@${targetid}> doesn't have any stats for this (maybe they are in the rejection list or have never tested before, lmao)`)]
                }))
            }

            //Server avatar + nickname first, then the user's own
            const user = confirm.users.get(targetid)
            const member = await interaction.guild.members.fetch(targetid).catch(() => null)
            const Head = vi ? `### Người Dùng: <@${targetid}>` : `### User: <@${targetid}>`
            const Shown = await Picture(UserTitle, Head, {
                data: UserObj,
                name: NameOf(member, user, targetid),
                avatarUrl: (member ?? user)?.displayAvatarURL(AvatarSize),
                guildName: interaction.guild.name
            })
            if (Shown) return

            const Total = UserObj.Total || 0, Special = UserObj.Special || 0
            const Single = UserObj.Single, Average = UserObj.Average
            return interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction)
                    .setTitle(UserTitle)
                    .setThumbnail(AvatarOf(member ?? user))
                    .setDescription(vi
                        ? `${Head}\n▸ **Tổng Số Lần Kiểm Tra:** \`${Total}\`\n• **Bình Thường:** \`${Total - Special}\`\n• **Đặc Biệt:** \`${Special}\`\n\n▸ **Max/Min Trong ${HowgayConfig.KeepRecent} Lệnh:**\n• **Check Đơn:** (Max: \`${Percent(Single, Math.max)}%\` -- Min: \`${Percent(Single, Math.min)}%\`)\n• **Trung Bình:** (Max: \`${Percent(Average, Math.max)}%\` -- Min: \`${Percent(Average, Math.min)}%\`)`
                        : `${Head}\n▸ **Total Checking Usage:** \`${Total}\`\n• **Normal Cases:** \`${Total - Special}\`\n• **Special Cases:** \`${Special}\`\n\n▸ **Max/Min of The ${HowgayConfig.KeepRecent} Recent Usages:**\n• **Non-Average:** (Max: \`${Percent(Single, Math.max)}%\` -- Min: \`${Percent(Single, Math.min)}%\`)\n• **Average:** (Max: \`${Percent(Average, Math.max)}%\` -- Min: \`${Percent(Average, Math.min)}%\`)`)]
            }))
        }

        //Server stats
        const HowgayData = await HowgayGuild.findOne({ GuildID: interaction.guild.id }).lean()
        const Normal = HowgayData?.Normal || {}, Special = HowgayData?.Special || {}
        const STotal = Object.values(Normal).reduce((a, b) => a + b, 0)
        const PageEmbed = (desc) => SeiaEmbed(interaction)
            .setTitle(ServerTitle)
            .setThumbnail(interaction.guild.iconURL({ size: 512 }))
            .setDescription(desc)

        if (STotal === 0) {
            return interaction.editReply(V2({
                embeds: [PageEmbed(vi ? `<a:SeiaMuted:1336385867136241705> Chà, server **${interaction.guild.name}** chưa có dữ liệu thống kê... xin hãy thử lại sau.` : `<a:SeiaMuted:1336385867136241705> Well, server **${interaction.guild.name}** doesn't have actual data for this... please try again later.`)]
            }))
        }

        const Players = await HowgayUser.countDocuments({ GuildID: interaction.guild.id }).catch(() => 0)
        const Shown = await Picture(ServerTitle, `### Server: \`${interaction.guild.name}\``, {
            data: HowgayData,
            name: interaction.guild.name,
            avatarUrl: interaction.guild.iconURL(AvatarSize),
            players: Players
        })
        if (Shown) return

        //No picture: the text pages (1 = normal ranges, 2+ = special cases)
        const Head = `## Server: ${interaction.guild.name}\n`
        let NormalDesc = Head + (vi ? `## **Tổng Số:** \`[${STotal}]\`\n### **Bình Thường:**\n` : `## **Total Usages:** \`[${STotal}]\`\n### **Normal Cases:**\n`)
        HowgayConfig.NormalCases.forEach((Case, i) => {
            const min = (i === 0) ? 0 : HowgayConfig.NormalCases[i - 1].Max
            const max = Math.min(Case.Max - 0.1, HowgayConfig.MaxValue)
            NormalDesc += `▸ ${Case.Emoji} \`Type-${i}\` **(${min.toFixed(1)}% - ${max.toFixed(1)}%)**: **\`[${Normal[i] || 0}]\`**\n`
        })

        //Every special case of special-cases.js (the total only counts those, so it matches the list)
        const SpecialLines = Object.entries(SpecialCases).map(([key, Case]) => {
            const count = Special[SpecialDbKey(key)] || 0
            return { count, line: `▸ ${Case.emoji} \`${Case.name}\` **(${key}%)**: **\`[${count}]\`**\n` }
        })
        const SSpecial = SpecialLines.reduce((a, b) => a + b.count, 0)
        const SpecialHead = Head + (vi ? `### **Đặc Biệt:** \`[${SSpecial}]\`\n` : `### **Special Cases:** \`[${SSpecial}]\`\n`)

        //A very long special list continues on the next page (a Components V2 page holds 4000 characters, title + footer included)
        const SpecialPages = [SpecialHead]
        for (const { line } of SpecialLines) {
            if ((SpecialPages[SpecialPages.length - 1] + line).length > 3400) SpecialPages.push(SpecialHead)
            SpecialPages[SpecialPages.length - 1] += line
        }
        if (SpecialLines.length === 0) SpecialPages[0] += vi ? '-# Chưa có case đặc biệt nào...' : '-# No special cases yet...'

        const Pages = [
            { name: vi ? 'Bình Thường' : 'Normal', desc: NormalDesc },
            ...SpecialPages.map(desc => ({ name: vi ? 'Đặc Biệt' : 'Special', desc }))
        ]
        await SendPages(interaction, Pages.map(p => PageEmbed(p.desc)), (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} • ${Pages[i].name} |`)
    }
}
