const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed, AvatarOf } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendRenderedPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const { Groups } = require('../../Assets/Achievements/stamps')
const { Guilds, Exp } = require('../../Utils/Ranking/guilds')
const { GiveStamps, TellLater, BookOf, VeilBook, OwnersOf, StampLine } = require('../../Functions/Fun/stamp-book')
const { StampBookImages, StampDetailsImages, BookPages, StampPages, Closed } = require('../../Functions/Images/stamp-book')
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
        //the book is for everybody). Somebody else's is only read, and stays silent about what the one who looks hasn't found (VeilBook)
        const GuildID = interaction.guild.id, own = (user.id === interaction.user.id)
        if (own) {
            const { New } = await GiveStamps(GuildID, user.id, Groups.map(g => g.Key), { Who: { guild: interaction.guild, user, member: interaction.member, channel: interaction.channel }, Elsewhere: false })
            if (New.length) await TellLater(GuildID, user.id, New)
        }
        const [Book, Mine] = await Promise.all([BookOf(GuildID, user.id), (own) ? null : BookOf(GuildID, interaction.user.id)])
        const stamps = (own) ? Book : VeilBook(Book, Mine), can = stamps.filter(s => !s.Why), owned = can.filter(s => s.At)
        const member = await interaction.guild.members.fetch(user.id).catch(() => null)

        const Title = `<a:LYG_Star:1084085189174632538> ${vi ? 'Sổ Ấn' : 'Stamp Book'}`
        const Veiled = (stamps.some(s => s.Veil)) ? (vi ? '\n-# Ấn nào Sensei chưa mở thì em che lại, để dành cho Sensei tự khám phá.' : '\n-# I cover the stamps you haven\'t found yourself, so there\'s something left to discover.') : ''
        const Gives = (Guilds[GuildID]) ? `\n-# ${vi ? 'EXP của mỗi ấn' : 'EXP per stamp'}: ${Exp.Stamps.map((exp, i) => `${i + 1}★ ${exp}`).join(' • ')} ${vi ? '(ấn theo level thì không)' : '(none for the stamps of a level)'}` : ''
        const Head = `### ${vi ? 'Người Dùng' : 'User'}: ${user}${Gives}${Veiled}`
        const Free = stamps.filter(s => ['exempt', 'away'].includes(s.Why)).length, Count = (list) => `${list.filter(s => s.At).length} / ${list.filter(s => !s.Why).length}`
        const Who = { stamps, vi, name: NameOf(member, user, user.id), avatarUrl: (member ?? user).displayAvatarURL(AvatarSize) }
        const Sections = Groups.filter(g => stamps.some(s => s.Group === g.Key)), Lang = (vi) ? 'vi' : 'en'
        const Embed = (desc) => SeiaEmbed(interaction).setTitle(Title).setDescription(desc)
        const Text = (desc) => ({ embeds: [Embed(desc).setThumbnail(AvatarOf(member ?? user))], files: [] })

        // First the whole book: one picture per page (owner's wish, v2.5.0). Then the details of each section, 10 stamps on 2 pictures per page.
        // Can't be drawn = as text
        const Books = BookPages(stamps).length, Pages = Sections.flatMap(g => {
            return StampPages(stamps.filter(s => s.Group === g.Key)).map((list, page) => ({ g, list, page }))
        })
        const Overview = async (page) => {
            try {
                const Pictures = await StampBookImages({
                    ...Who, page, notes: [`Server: ${interaction.guild.name}`, ...(Free) ? [vi ? `Không tính ${Free} ấn` : `${Free} stamps not counted`] : []]
                })
                return { embeds: [Embed(Head)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }
            } catch (err) {
                Log.Error('/stamp-book: pictures failed, text instead:', err)
                const Lines = Sections.map(g => {
                    const list = stamps.filter(s => s.Group === g.Key), have = list.filter(s => s.At)
                    return `▸ **${g[Lang]}** ${(Closed(list)) ? (vi ? '(không tính)' : '(not counted)') : `\`${Count(list)}\`${(have.length) ? `: ${have.map(s => s[Lang][0]).join(', ')}` : ''}`}`
                })
                return Text(`${Head}\n**${owned.length} / ${can.length}**\n${Lines.join('\n')}`)
            }
        }
        const Details = async ({ g, list, page }) => {
            const Line = `### ${g.Emote} ${g[Lang]} · ${user}${(g.Note) ? `\n-# ${g.Note[Lang]}` : ''}${(list.some(s => s.Veil)) ? Veiled : ''}`
            try {
                const Pictures = await StampDetailsImages({ ...Who, group: g.Key, page, owners: await OwnersOf(GuildID, user.id) })
                return { embeds: [Embed(Line)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }
            } catch (err) {
                Log.Error('/stamp-book: details picture failed, text instead:', err)
                return Text(`${Line}\n${list.map(s => (s.At) ? `${StampLine(s, vi, true)}\n-# ${s.Note[Lang]}` : (s.Secret) ? `▸ ${(s.Chained) ? (vi ? 'Đang khoá' : 'Locked') : '???'}\n-# ${s.Hint[Lang]}` : StampLine(s, vi, true)).join('\n')}`)
            }
        }

        // The menu picks the whole book or a section, the arrows turn the pages of that section
        const Menu = [
            { first: 0, count: Books, option: { label: vi ? '| Cả cuốn sổ' : '| The whole book', description: vi ? `${owned.length} / ${can.length} ấn` : `${owned.length} / ${can.length} stamps`, emoji: '<a:LYG_Star:1084085189174632538>' } },
            ...Sections.map(g => {
                const mine = Pages.filter(p => p.g === g), list = stamps.filter(s => s.Group === g.Key)
                return {
                    first: Books + Pages.indexOf(mine[0]), count: mine.length,
                    option: {
                        label: `| ${g[Lang]}`, emoji: g.Emote,
                        description: (Closed(list) === 'exempt') ? (vi ? 'Được miễn' : 'Exempt') : (Closed(list) === 'away') ? (vi ? 'Server này không có Iochi Mari' : 'Iochi Mari isn\'t on this server') : `${Count(list)} ${vi ? 'ấn' : 'stamps'} · ${(g.Shared) ? (vi ? 'tính chung mọi server' : 'counted over every server') : (vi ? 'riêng server này' : 'this server only')}`
                    }
                }
            })
        ]
        await SendRenderedPages(interaction, Books + Pages.length, (i) => (i < Books) ? Overview(i) : Details(Pages[i - Books]), vi ? (i, n) => `| Trang ${i + 1}/${n} |` : undefined, 5 * 60 * 1000, undefined, Menu)
    }
}
