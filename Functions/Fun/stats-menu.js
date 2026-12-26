const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { PageButtons, PageAfter } = require('../../Utils/pages')
const { V2 } = require('../../Utils/container')

const PER_PAGE = 25         // options of a select menu
const SKIP = '1356028568961941636'

// Members of the server among `ids` (100 per request, Discord's limit); the ones that can't be read are simply missing
async function MembersOf(guild, ids) {
    const Parts = Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, (i + 1) * 100))
    const Found = await Promise.all(Parts.map(user => guild.members.fetch({ user, time: 10000 }).catch(() => null)))
    return new Map(Found.flatMap(found => (found) ? [...found.entries()] : []))
}

/*
Menu of /how-gay-stats and /omikuji-stats: whose stats? Discord's own user menu can't be filtered (bots, people without any stats),
so this one lists only the people who have stats here: the user first, then the most used, 25 per page. [Skip] = the whole server.
Users: [{ UserID, Count }], Unit(n) = text after the username ("12 checks"), Title = title of the box
Exempt (optional): { Ids, Text } = people without stats on purpose (/how-gay's rejected.js), at the end of the list with that text, only
the ones who are on this server; the caller has its own answer for them
-> { UserID, user, member } | { Skip: true } (also when nobody has stats) | null (time is up, already answered)
*/
async function PickStatsUser(interaction, LangKey, { Title, Users, Unit, Exempt = { Ids: [], Text: '' } }) {
    const vi = (LangKey === 'vi'), Mine = interaction.user.id
    const Free = new Set(Exempt.Ids)
    const Members = await MembersOf(interaction.guild, [...new Set([...Users.map(u => u.UserID), ...Free])])
    const UserOf = (id) => Members.get(id)?.user ?? interaction.client.users.cache.get(id)
    const List = [...Users.filter(u => !Free.has(u.UserID)), ...[...Free].filter(id => Members.has(id)).map(UserID => ({ UserID, Count: 0 }))]
        .filter(u => !UserOf(u.UserID)?.bot)
        .sort((a, b) => (b.UserID === Mine) - (a.UserID === Mine) || b.Count - a.Count)
    const FreeCount = List.filter(u => Free.has(u.UserID)).length
    if (!List.length) return { Skip: true }

    const Count = Math.ceil(List.length / PER_PAGE), Known = new Map()
    const Page = async (i) => {
        const Options = await Promise.all(List.slice(i * PER_PAGE, (i + 1) * PER_PAGE).map(async (u) => {
            //People who left the server keep their username
            const member = Members.get(u.UserID) ?? null, user = UserOf(u.UserID) ?? await interaction.client.users.fetch(u.UserID).catch(() => null)
            if (user?.bot) return null
            Known.set(u.UserID, { UserID: u.UserID, user, member })
            const name = member?.displayName ?? user?.globalName ?? user?.username ?? u.UserID
            return { label: Cut(`${name}${(u.UserID === Mine) ? (vi ? ' (Sensei)' : ' (you)') : ''}`, 100), description: Cut(`${(user) ? `@${user.username} · ` : ''}${(Free.has(u.UserID)) ? Exempt.Text : Unit(u.Count)}`, 100), value: u.UserID }
        }))
        const Shown = Options.filter(Boolean), rows = []
        if (Shown.length) rows.push(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
            .setCustomId('stats-user')
            .setPlaceholder(vi ? 'Hãy Chọn Người Dùng' : 'Please Choose A User')
            .addOptions(Shown)))
        if (Count > 1) rows.push(PageButtons(i, Count, (n, all) => `| ${vi ? 'Trang' : 'Page'} ${n + 1}/${all} |`))
        rows.push(new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('skip').setLabel('[Skip]').setEmoji(SKIP).setStyle(ButtonStyle.Secondary)))
        return V2({
            embeds: [SeiaEmbed(interaction).setTitle(Title).setDescription(vi
                ? `Hãy chọn người dùng để xem thống kê, hoặc bấm nút [<:HikariREE:${SKIP}> Skip] để xem thống kê của server\n-# Danh sách chỉ có những người đã có thống kê ở server này: \`${List.length - FreeCount}\` người${(FreeCount) ? `, và \`${FreeCount}\` người ${Exempt.Text}` : ''}`
                : `Please choose the user you want to check the stats, or press [<:HikariREE:${SKIP}> Skip] for the server's stats\n-# Only people with stats on this server are listed: \`${List.length - FreeCount}\`${(FreeCount) ? `, and \`${FreeCount}\` ${Exempt.Text}` : ''}`)],
            components: rows
        })
    }

    //Components V2 box: the menu and the buttons sit inside it, every later edit of this message is V2 too
    const message = await interaction.editReply(await Page(0))
    return new Promise((resolve) => {
        let page = 0
        const collector = message.createMessageComponentCollector({ filter: i => i.user.id === Mine, time: 5 * 60 * 1000, idle: 60 * 1000 })
        const Pick = (value) => {
            resolve(value)
            collector.stop('picked')
        }
        collector.on('collect', async (press) => {
            await press.deferUpdate().catch(() => {})
            if (press.customId === 'stats-user') return Pick(Known.get(press.values[0]))
            if (press.customId === 'skip') return Pick({ Skip: true })
            const shown = page = PageAfter(press.customId, page, Count)
            const payload = await Page(shown).catch(() => null)
            //Pressed again meanwhile, or somebody was picked: this page isn't wanted anymore
            if (payload && shown === page && !collector.ended) await interaction.editReply(payload).catch(() => {})
        })
        collector.on('end', async (_, reason) => {
            if (reason === 'picked') return
            await interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction, 'Red').setTitle('Err - Timed Out')
                    .setDescription(vi ? 'Sensei chưa chọn gì cả, chọn lại giúp em nhé!' : 'Sensei, you didn\'t pick anything, please try again!')]
            })).catch(() => {})
            resolve(null)
        })
    })
}

module.exports = { PickStatsUser }
