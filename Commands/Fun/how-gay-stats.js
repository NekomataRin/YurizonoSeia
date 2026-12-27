const { SlashCommandBuilder, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const path = require('path')

const { SeiaEmbed, AvatarOf } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { SendPages, SendRenderedPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const HowgayConfig = require('../../Assets/Howgay/config')
const SpecialCases = require('../../Assets/Howgay/special-cases')
const Rejected = require('../../Assets/Howgay/rejected')
const { SpecialDbKey } = require('../../Functions/Fun/howgay')
const { HowgayUser, HowgayGuild } = require('../../Database/Fun/howgay')
const { HowgayStatsImage, HowgayDetailsImages } = require('../../Functions/Images/howgay-stats')
const { PickStatsUser } = require('../../Functions/Fun/stats-menu')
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

        //Whose stats? Only people with stats are in the menu (no bots), Skip = the server
        const Users = await HowgayUser.find({ GuildID: interaction.guild.id, Total: { $gt: 0 } }).select('-_id UserID Total').lean()
        const Picked = await PickStatsUser(interaction, LangKey, {
            Title: UserTitle,
            Users: Users.map(u => ({ UserID: u.UserID, Count: u.Total })),
            Unit: (n) => vi ? `${n} lần kiểm tra` : `${n} check${(n === 1) ? '' : 's'}`,
            Exempt: { Ids: Object.keys(Rejected), Text: vi ? 'được miễn kiểm tra' : 'exempt from checks' }
        })
        if (!Picked) return

        // The stats picture under a short line, with a button for the details of a user (4 charts + special cases, 2 pictures) and back.
        // false when it can't be drawn (the caller shows the old text then)
        const Button = (i) => new ActionRowBuilder().addComponents(new ButtonBuilder()
            .setCustomId((i) ? 'prev' : 'next').setStyle(ButtonStyle.Secondary).setEmoji((i) ? '1086297531379613767' : '1244890461592621147')
            .setLabel((i) ? (vi ? '| Quay lại' : '| Back') : (vi ? '| Chi tiết' : '| Details')))
        const Picture = async (Title, Head, Args, Details = false) => {
            const Render = async (i) => {
                try {
                    const Pictures = (i) ? await HowgayDetailsImages({ vi, ...Args }) : [await HowgayStatsImage({ vi, ...Args })]
                    return { embeds: [SeiaEmbed(interaction).setTitle(Title).setDescription(Head)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }
                } catch (err) {
                    if (i) Log.Error('/how-gay-stats: details picture failed:', err)
                    throw err
                }
            }
            try {
                await SendRenderedPages(interaction, (Details) ? 2 : 1, Render, undefined, undefined, Button)
                return true
            } catch (err) {
                Log.Error('/how-gay-stats: picture failed, text instead:', err)
                return false
            }
        }

        //User stats
        if (Picked.UserID) {
            const { UserID: targetid, user, member } = Picked

            //People /how-gay refuses to check: their own line and picture instead of stats (even with old stats from before)
            if (Rejected[targetid]) {
                const file = HowgayConfig.Images.Rejected(Rejected[targetid].img)
                return interaction.editReply(V2({
                    embeds: [SeiaEmbed(interaction, HowgayConfig.Colors.Rejected)
                        .setTitle(UserTitle)
                        .setThumbnail(AvatarOf(member ?? user))
                        .setDescription(vi
                            ? `### Người Dùng: <@${targetid}>\n▸ **Tổng Số Lần Kiểm Tra:** \`Miễn kiểm tra\`\n▸ **Chỉ Số Gay:** \`??.????%\`\n\n${Rejected[targetid].desc.vi}`
                            : `### User: <@${targetid}>\n▸ **Total Checking Usage:** \`Exempt from checks\`\n▸ **Gayness:** \`??.????%\`\n\n${Rejected[targetid].desc['en-US']}`)
                        .setImage(`attachment://${path.basename(file)}`)],
                    files: [new AttachmentBuilder(file)]
                }))
            }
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
            const Head = vi ? `### Người Dùng: <@${targetid}>` : `### User: <@${targetid}>`
            const Shown = await Picture(UserTitle, Head, {
                data: UserObj,
                name: NameOf(member, user, targetid),
                avatarUrl: (member ?? user)?.displayAvatarURL(AvatarSize),
                guildName: interaction.guild.name
            }, true)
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
            NormalDesc += `▸ ${Case.Emoji} \`${Case.Name ?? `Type-${i}`}\` **(${min.toFixed(1)}% - ${max.toFixed(1)}%)**: **\`[${Normal[i] || 0}]\`**\n`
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
