const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { Changelogs, Versions } = require('../../Assets/Changelog')
const { version: Version } = require('../../package.json')
const { V2 } = require('../../Utils/container')
const { PageButtons, PageAfter } = require('../../Utils/pages')
const { WorksOn } = require('../../Handlers/commandHandler')
const { Categories, CategoryOf, Mention } = require('../../Utils/commands')

const Sparkle = '<a:LYG_Sparkle:1084084997398470747>'
const Invite = 'https://discord.gg/bQBQYU5vhb'
// A Components V2 message holds 4000 characters of text, title + footer included
const MaxPage = 3500
// Commands on one page at most (v2.4.0, owner's wish: no long pages), the menu picks the category and the arrows turn its pages
const PerPage = 8

// Who can use a command = the label its description starts with. A page is split into these sections, in this order
const Labels = [
    { Text: '-Mod/Owner Only-', Group: 'modowner' },
    { Text: '-Mod Only-', Group: 'mod' },
    { Text: '-Owner Only-', Group: 'owner' }
]
const Groups = [
    { Key: 'all', vi: '<:arona:1245354648651563101> Mọi người', en: '<:arona:1245354648651563101> Everyone' },
    { Key: 'modowner', vi: '<:HinaRose:1392733063762546779> Mod / Owner', en: '<:HinaRose:1392733063762546779> Mod / Owner' },
    { Key: 'mod', vi: '<:ShirokoGun:1243750682759008268> Mod', en: '<:ShirokoGun:1243750682759008268> Mod' },
    { Key: 'owner', vi: '<:typhoYahoo:1568985448762843237> Owner', en: '<:typhoYahoo:1568985448762843237> Owner' }
]

// Section + description (without its label) of a command, from the slash command itself (so /help is never outdated)
function Describe(command, vi) {
    const json = command.data.toJSON()
    const Label = Labels.find(l => json.description.startsWith(l.Text))
    const Raw = (vi && json.description_localizations?.vi) || json.description
    const Opts = (json.options || []).map(o => (o.required) ? `[${o.name}]` : `(${o.name})`).join(' ')
    return {
        Group: Label?.Group || 'all',
        Line: `${Mention(command)}${(Opts) ? ` \`${Opts}\`` : ''}\n└ ${(Label) ? Raw.replace(Label.Text, '').trim() : Raw}`
    }
}

// Without the commands this server doesn't have (MainOnly)
const CommandsOf = ({ client, guild }, Folder) => client.commands.filter(c => c.Category === Folder && WorksOn(c, guild.id)).sort((a, b) => a.data.name.localeCompare(b.data.name))

// Pages of one category, all about as long: "Everyone" commands first, then the staff ones
function CategoryPages(interaction, Folder, vi) {
    const Cat = CategoryOf(Folder)
    const List = CommandsOf(interaction, Folder).map(c => Describe(c, vi))
    const Head = `${Cat.Emoji} **${Cat[vi ? 'vi' : 'en']}** · ${List.length} ${vi ? 'lệnh' : 'commands'}`
    const Texts = [], per = Math.ceil(List.length / Math.ceil(List.length / PerPage))
    let Text = '', on = 0
    for (const G of Groups) {
        const Lines = List.filter(c => c.Group === G.Key).map(c => c.Line)
        if (!Lines.length) continue
        const GroupHead = `\n**${G[vi ? 'vi' : 'en']}**\n`
        Lines.forEach((Line, i) => {
            const full = on === per || Head.length + Text.length + GroupHead.length + Line.length > MaxPage
            if (full) {
                Texts.push(Text)
                Text = ''
                on = 0
            }
            Text += `${(full || !i) ? GroupHead : ''}${Line}\n`
            on++
        })
    }
    Texts.push(Text)

    const Clickable = CommandsOf(interaction, Folder).some(c => c.Id)
    const Foot = `-# \`[ ]\` ${vi ? 'bắt buộc' : 'required'} · \`( )\` ${vi ? 'tuỳ chọn' : 'optional'}${(Clickable) ? ` · ${vi ? 'bấm vào tên lệnh để dùng' : 'click a command to use it'}` : ''}`
    return Texts.map((t, i) => SeiaEmbed(interaction, Cat.Color)
        .setTitle(`${Sparkle} **Yurizono Seia: ${vi ? 'Lệnh' : 'Commands'}** ${Sparkle}`)
        .setDescription(`${Head}\n${t}\n${Foot}`))
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Seia\'s help: commands, changelog, credits and FAQ')
        .setDescriptionLocalizations({ vi: 'Trợ giúp của Seia: danh sách lệnh, changelog, credits và FAQ' }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const { commands } = interaction.client

        //Categories that have commands, + how many of them are for the staff
        const Folders = [...new Set([...Object.keys(Categories), ...commands.map(c => c.Category)])].filter(f => commands.some(c => c.Category === f))
        const Count = (Folder) => {
            const List = CommandsOf(interaction, Folder).map(c => Describe(c, vi))
            const Staff = List.filter(c => c.Group !== 'all').length
            return `${List.length} ${vi ? 'lệnh' : 'commands'}${(Staff) ? ` · ${Staff} ${vi ? 'cho staff' : 'for staff'}` : ''}`
        }

        const Home = SeiaEmbed(interaction)
            .setTitle(`${Sparkle} **Yurizono Seia: ${vi ? 'Trang chủ' : 'Home'}** ${Sparkle}`)
            .setDescription([
                vi ? '<:SeiaSip:1244890166116618340> Chào Sensei! Em là **Yurizono Seia**, cần gì cứ chọn trong menu bên dưới nhé~' : '<:SeiaSip:1244890166116618340> Hello Sensei! I\'m **Yurizono Seia**, pick what you need in the menu below~',
                `<:NoaNoted:1247028261847040050> **${vi ? 'Phiên bản' : 'Version'}:** v${Version} · **${vi ? 'Số lệnh' : 'Commands'}:** ${commands.size}`,
                '',
                `**${vi ? 'Nhóm lệnh' : 'Command groups'}**`,
                ...Folders.map(f => `> ${CategoryOf(f).Emoji} **${CategoryOf(f)[vi ? 'vi' : 'en']}** · ${Count(f)}`),
                '',
                `**${vi ? 'Thông tin khác' : 'More'}**`,
                '> <:KikyouLove:1415972689822093383> Changelog · <a:ShirokoChill:1230150488360615937> Credits · <a:ShirokoWot:1230151146249781298> FAQ',
                '',
                `-# ${vi ? 'Đổi ngôn ngữ trả lời của Seia' : 'Change Seia\'s language'}: ${Mention(commands.get('setup-language'))}`,
                `<a:LYG_Arrow:1093051541667196949> [[Support Server - Lazy Gang]](${Invite})`
            ].join('\n'))

        //The newest version in short: every section with its first lines, then one line for each of the last few versions
        const LogOf = (v) => (Changelogs[v]) ? ((!vi && Changelogs[v].En) ? { ...Changelogs[v], ...Changelogs[v].En } : Changelogs[v]) : null
        const Log = LogOf(Version), Before = Versions.slice(Versions.indexOf(Version) + 1).slice(0, 4)
        const Lines = (value, n = 2) => value.split('\n').filter(line => line.trim()).slice(0, n).join('\n')
        //Without its emoji, hello and version (the line starts with that)
        const OneLine = (text) => text.replace(/^<a?:\w+:\d+>\s*/, '').replace(/^(Chào các Sensei!|Hello,? Sensei!)\s*/, '')
            .replace(/^(Bản( vá nhỏ)?|A small fix,)?\s*\*\*`[\d.]+`\*\*:?\s*/, '').split('\n')[0]
        const Changelog = SeiaEmbed(interaction, '#00FFFF')
            .setTitle(`${Sparkle} **Yurizono Seia: Changelog${(Log) ? ` v${Version}` : ''}** ${Sparkle}`)
            .setDescription((Log)
                ? `${Cut([`${Log.Description}`, ...Log.Sections.map(s => `**${s.Name}**\n${Lines(s.Value)}`), ...(Before.length) ? [`**${vi ? 'Mấy bản trước' : 'Earlier versions'}**\n${Before.map(v => `> \`v${v}\` ${OneLine(LogOf(v).Description)}`).join('\n')}`] : []].join('\n\n'), 3300)}\n\n-# ${vi ? 'Xem đầy đủ bằng' : 'See all of it with'} ${Mention(commands.get('changelog'))}`
                : `<:seiaconcerned:1244128341540208793> ${vi ? `Chưa có changelog cho v${Version}...` : `No changelog for v${Version} yet...`}`)

        const Credits = SeiaEmbed(interaction, '#00FFFF')
            .setTitle(`${Sparkle} **Yurizono Seia: Credits** ${Sparkle}`)
            .setDescription(`**\`\`\`\n${vi ? 'CẢM ƠN RẤT NHIỀU VÌ SỰ ĐÓNG GÓP CỦA NHỮNG NGƯỜI DƯỚI ĐÂY!!!' : 'THANK YOU SO MUCH FOR THE CONTRIBUTIONS OF THESE PEOPLE!!!'}\`\`\`**\n> <a:ShirokoChill:1230150488360615937> **• Contributor**\n- <@751225225047179324>\n- <@892054339072438303>\n\n> <:NoaNoted:1247028261847040050> **• Lore LazyTale**\n- <@892054339072438303> · ${vi ? 'tác giả' : 'author of'} Kinomiya Youko\n- <@1185196954561560616> · ${vi ? 'tác giả' : 'author of'} Nakao Mitsuo\n- <@980548454231203975> · ${vi ? 'tác giả' : 'author of'} Hoshizaki Akira\n- <@912514337602666526> · ${vi ? 'tác giả' : 'author of'} Kiri Hikaru\n- <a:LYG_LoadSlot:1087377575107645569>\n\n> <:SerikaPyrox:1242841235228594338> **• Sponsor**\n- <@888738277044133899>\n- <@912514337602666526>\n- <a:LYG_LoadSlot:1087377575107645569>\n\n> <:KikyouLove:1415972689822093383> **• Special Thanks**\n- <@1176512171014893691>\n- <@790882475173609472>\n- <@912514337602666526> · ${vi ? 'ý tưởng và art style tham khảo (2024)' : 'ideas and art style reference (2024)'}\n- <a:LYG_LoadSlot:1087377575107645569>\n\n-# ${vi ? 'Icon của `/stamp-book`' : 'Icons of `/stamp-book`'}: [game-icons.net](https://game-icons.net) (Lorc, Delapouite & contributors), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)`)

        const Q = '<:LYG_LaylaHmm:1086172125955633192> •'
        const FAQ = SeiaEmbed(interaction, 'Green')
            .setTitle(`${Sparkle} **Yurizono Seia: FAQ** ${Sparkle}`)
            .setDescription(vi
                ? `${Q} Người tạo bot là ai?\n- <@751225225047179324>\n\n${Q} Từ đâu mà lại làm ra con bot này?\n- Ý tưởng dựa trên Pre Release Venti Bot của <@809259609700302935>\n\n${Q} Tại sao phiên bản của Seia bắt đầu từ v1.3.0?\n- Vì Seia là bản kế nhiệm của Miosha (v1.0 → v1.2.x), nhiều lệnh cũ của Miosha đã được hồi sinh ở v1.4.1 đó!\n\n${Q} Đâu là câu lệnh dễ gây nghiện nhất?\n- \`/how-gay\`, ngay cả chủ bot còn bị addicted mà <:LYG_XD:1087375888276000788>\n\n${Q} Có thể cho bot vào server khác không?\n- Đây là private bot nên link mời không khả dụng đâu nhá\n\n${Q} Vậy có thể lấy source code để tham khảo được chứ?\n- Được nhé, nó ở trên GitHub: [[NekomataRin/YurizonoSeia]](https://github.com/NekomataRin/YurizonoSeia) (bản Miosha cũ: [[KitsuneTohru/Miosha]](https://github.com/KitsuneTohru/Miosha))`
                : `${Q} Who made this bot?\n- <@751225225047179324>\n\n${Q} Where did the idea come from?\n- It's based on the Pre Release Venti Bot of <@809259609700302935>\n\n${Q} Why do Seia's versions start at v1.3.0?\n- Seia is the successor of Miosha (v1.0 → v1.2.x), and many of Miosha's old commands came back in v1.4.1!\n\n${Q} What is the most addictive command?\n- \`/how-gay\`, even the owner got addicted <:LYG_XD:1087375888276000788>\n\n${Q} Can I invite the bot to another server?\n- It's a private bot, so there's no invite link, sorry\n\n${Q} Can I see the source code then?\n- Sure, it's on GitHub: [[NekomataRin/YurizonoSeia]](https://github.com/NekomataRin/YurizonoSeia) (old Miosha: [[KitsuneTohru/Miosha]](https://github.com/KitsuneTohru/Miosha))`)

        //Menu: Home, every category, Changelog, Credits, FAQ
        const Menu = (current) => new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
            .setCustomId('help-menu')
            .setPlaceholder(vi ? 'Chọn phần bạn muốn xem' : 'Pick a section')
            .addOptions(
                { label: vi ? '| Trang chủ' : '| Home', description: vi ? 'Trang chủ của bảng trợ giúp' : 'The start page', emoji: '<a:LYG_404:1086172141998833684>', value: 'home', default: current === 'home' },
                ...Folders.map(f => ({ label: `| ${CategoryOf(f)[vi ? 'vi' : 'en']}`, description: Count(f), emoji: CategoryOf(f).Emoji, value: `cat:${f}`, default: current === `cat:${f}` })),
                { label: '| Changelog', description: vi ? 'Có gì mới ở phiên bản này' : 'What\'s new in this version', emoji: '<:KikyouLove:1415972689822093383>', value: 'clog', default: current === 'clog' },
                { label: '| Credits', description: vi ? 'Những người đã đóng góp cho bot' : 'The people who helped the bot', emoji: '<a:ShirokoChill:1230150488360615937>', value: 'credits', default: current === 'credits' },
                { label: '| FAQ', description: vi ? 'Mọi câu hỏi vui về con bot' : 'Fun questions about the bot', emoji: '<a:ShirokoWot:1230151146249781298>', value: 'faq', default: current === 'faq' }
            ))

        const Sections = { home: Home, clog: Changelog, credits: Credits, faq: FAQ }
        const Pages = {}
        const PagesOf = (section) => (section.startsWith('cat:')) ? (Pages[section] ??= CategoryPages(interaction, section.slice(4), vi)) : [Sections[section]]
        //Components V2: the menu (and the arrows when a category has more pages) sits inside the box
        const Render = (section, page, rows = true) => {
            const List = PagesOf(section)
            const Rows = (!rows) ? [] : [Menu(section), ...(List.length > 1) ? [PageButtons(page, List.length, (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`)] : []]
            return V2({ embeds: [List[page]], components: Rows })
        }

        let section = 'home', page = 0
        const message = await interaction.editReply(Render(section, page))
        const collector = message.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id, time: 5 * 60 * 1000 })
        collector.on('collect', async (i) => {
            if (i.customId === 'help-menu') {
                section = i.values[0]
                page = 0
            } else page = PageAfter(i.customId, page, PagesOf(section).length)
            await i.update(Render(section, page)).catch(() => {})
        })
        collector.on('end', () => interaction.editReply(Render(section, page, false)).catch(() => {}))
    }
}
