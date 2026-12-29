const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js')

const { SeiaEmbed, AvatarOf } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendRenderedPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const { Groups } = require('../../Assets/Achievements/stamps')
const { GiveStamps, TellLater, BookOf, OwnersOf, StampLine } = require('../../Functions/Fun/stamp-book')
const { StampBookImages, StampDetailsImages, StampPages } = require('../../Functions/Images/stamp-book')
const { NameOf } = require('../../Functions/Images/panels')

const AvatarSize = { extension: 'png', forceStatic: true, size: 256 }

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stamp-book')
        .setDescription('Your stamp book: every achievement, the ones you have and how far the others are')
        .setDescriptionLocalizations({ vi: 'Sổ Ấn của bạn: mọi thành tựu, ấn nào đã có và những ấn khác còn bao xa' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Whose stamp book - Default: yours')
                .setDescriptionLocalizations({ vi: 'Sổ Ấn của ai - Mặc định: của bạn' })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const user = interaction.options.getUser('user') || interaction.user
        if (await PickedBot(interaction, LangKey, user)) return
        if (await OnCooldown(interaction, 'StampBook', LangKey, 10000)) return

        //Your own book: every stamp you reached is put in it first, the new ones are told right after this command (only to you,
        //the book is for everybody). Somebody else's is only read
        const GuildID = interaction.guild.id
        if (user.id === interaction.user.id) {
            const { New } = await GiveStamps(GuildID, user.id, Groups.map(g => g.Key))
            if (New.length) await TellLater(GuildID, user.id, New)
        }
        const stamps = await BookOf(GuildID, user.id), can = stamps.filter(s => !s.Why), owned = can.filter(s => s.At)
        const member = await interaction.guild.members.fetch(user.id).catch(() => null)

        const Title = `<a:LYG_Star:1084085189174632538> ${vi ? 'Sổ Ấn' : 'Stamp Book'}`
        const Head = `### ${vi ? 'Người Dùng' : 'User'}: ${user}`
        const Free = stamps.filter(s => s.Why === 'exempt').length, Count = (list) => `${list.filter(s => s.At).length} / ${list.filter(s => !s.Why).length}`
        const Who = { stamps, vi, name: NameOf(member, user, user.id), avatarUrl: (member ?? user).displayAvatarURL(AvatarSize) }
        const Sections = Groups.filter(g => stamps.some(s => s.Group === g.Key)), Lang = (vi) ? 'vi' : 'en'
        const Embed = (desc) => SeiaEmbed(interaction).setTitle(Title).setDescription(desc)
        const Text = (desc) => ({ embeds: [Embed(desc).setThumbnail(AvatarOf(member ?? user))], files: [] })

        // Page 0 = the whole book, then the details: 1 - 3 pages per section (10 stamps on 2 pictures each). Can't be drawn = as text
        const Pages = Sections.flatMap(g => {
            const all = stamps.filter(s => s.Group === g.Key), No = (stamp) => all.indexOf(stamp) + 1
            return StampPages(all).map((list, page, { length }) => ({ g, list, page, part: (length > 1) ? ` (${No(list[0])}-${No(list.at(-1))})` : '' }))
        })
        const Overview = async () => {
            try {
                const Pictures = await StampBookImages({
                    ...Who, notes: [`Server: ${interaction.guild.name}`, ...(Free) ? [vi ? `Không tính ${Free} ấn` : `${Free} stamps not counted`] : []]
                })
                return { embeds: [Embed(Head)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }
            } catch (err) {
                Log.Error('/stamp-book: pictures failed, text instead:', err)
                const Lines = Sections.map(g => {
                    const list = stamps.filter(s => s.Group === g.Key), have = list.filter(s => s.At)
                    return `▸ **${g[Lang]}** ${(list[0].Why) ? (vi ? '(không tính)' : '(not counted)') : `\`${Count(list)}\`${(have.length) ? `: ${have.map(s => s[Lang][0]).join(', ')}` : ''}`}`
                })
                return Text(`${Head}\n**${owned.length} / ${can.length}**\n${Lines.join('\n')}`)
            }
        }
        const Details = async ({ g, list, page }) => {
            const Line = `### ${g.Emote} ${g[Lang]} · ${user}`
            try {
                const Pictures = await StampDetailsImages({ ...Who, group: g.Key, page, owners: await OwnersOf(GuildID, user.id) })
                return { embeds: [Embed(Line)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }
            } catch (err) {
                Log.Error('/stamp-book: details picture failed, text instead:', err)
                return Text(`${Line}\n${list.map(s => (s.At) ? `${StampLine(s, vi)}\n-# ${s.Note[Lang]}` : (s.Secret) ? `▸ ???\n-# ${s.Hint[Lang]}` : StampLine(s, vi)).join('\n')}`)
            }
        }

        const Menu = (current) => new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
            .setCustomId('stamp-page')
            .setPlaceholder(vi ? 'Xem chi tiết từng nhóm' : 'See the details of a section')
            .addOptions(
                { label: vi ? '| Cả cuốn sổ' : '| The whole book', description: vi ? `${owned.length} / ${can.length} ấn` : `${owned.length} / ${can.length} stamps`, emoji: '<a:LYG_Star:1084085189174632538>', value: '0', default: current === 0 },
                ...Pages.map(({ g, list, part }, i) => ({
                    label: `| ${g[Lang]}${part}`, emoji: g.Emote, value: String(i + 1), default: current === i + 1,
                    description: (list[0].Why === 'exempt') ? (vi ? 'Được miễn' : 'Exempt') : `${Count(list)} ${vi ? 'ấn' : 'stamps'} · ${(g.Shared) ? (vi ? 'tính chung mọi server' : 'counted over every server') : (vi ? 'riêng server này' : 'this server only')}`
                }))
            ))
        await SendRenderedPages(interaction, Pages.length + 1, (i) => (i) ? Details(Pages[i - 1]) : Overview(), undefined, 5 * 60 * 1000, Menu)
    }
}
