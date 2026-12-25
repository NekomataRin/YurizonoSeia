const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const Level = require('../../Database/Ranking/Leveling')
const { FindCard, RankCards } = require('../../Assets/RankCards')

/*
Ranking picture in the format of Iochi Mari's /song-guess ranking (up to 10 rows), used by /leaderboard (one picture per page)
and the /quick-math multiplayer ranking: the top 3 ranks are taller rows with a gold / silver / bronze frame, the others have
a coloured strip on the left. Only /leaderboard rows have a `card`: the player's rank card background (equipped on this
server) is shown behind their row; the other rankings are plain panels.
rows: [{ rank, name, sub, subColor?, stat: { label, value, ratio }, score, avatar, background, color? }]
  sub = small line under the name, stat = block in the middle (label + value over a bar filled to `ratio`),
  score = big number on the right (text), avatar / background = loaded images or null, color = strip colour of ranks 4+
*/
const W = 1200, M = 44, GAP = 12
const Medals = ['#ffd84a', '#d5dce8', '#e0935a'], OTHER = '#6f7391'
const IsBig = (row) => row.rank <= 3
const HeightOf = (row) => IsBig(row) ? 112 : 80
const AvatarSize = { extension: 'png', forceStatic: true, size: 128 }

function drawRow(ctx, y, row) {
    const h = HeightOf(row), big = IsBig(row), color = Medals[row.rank - 1] ?? P.Bright(row.color ?? OTHER)
    const x = M, w = W - M * 2, mid = y + h / 2
    P.panel(ctx, x, y, w, h, big ? color : null, big ? 22 : 16, row.background)
    if (!big) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, 5, h - 16)
    }
    P.number(ctx, `#${row.rank}`, x + 62, mid + (big ? 14 : 10), { size: big ? 40 : 28, color: big ? color : P.GREY, align: 'center', maxW: 92 })

    const s = h - 24, ax = x + 122, nx = ax + s + 22, nameW = x + 630 - nx
    P.drawAvatar(ctx, ax, y + 12, s, row.avatar, row.name, color)
    P.text(ctx, P.PlainName(row.name), nx, mid - (big ? 6 : 3), { size: big ? 32 : 25, min: 17, line: 5, maxW: nameW })
    if (row.sub) P.text(ctx, row.sub, nx, mid + (big ? 30 : 24), { size: big ? 21 : 18, color: row.subColor ?? P.GREY, maxW: nameW })

    // Middle block: value on the right first, the label takes the rest
    const bx = x + 650, bw = 240, ty = mid - (big ? 12 : 8)
    const vw = P.number(ctx, row.stat.value, bx + bw, ty, { size: big ? 22 : 19, min: 14, color: big ? color : '#ffffff', align: 'right', maxW: bw * 0.62 })
    P.text(ctx, row.stat.label, bx, ty, { size: big ? 20 : 17, min: 13, color: P.GREY, maxW: bw - vw - 14 })
    P.bar(ctx, bx, mid + 6, bw, 12, row.stat.ratio, color)

    P.number(ctx, row.score, x + w - 28, mid + (big ? 16 : 11), { size: big ? 48 : 33, min: 20, color: big ? color : '#ffffff', align: 'right', maxW: 170, line: 6 })
}

// Pure renderer (no Discord, no database): rows already loaded. more = players not shown, title = footer title
async function RenderRanking({ rows, title, vi, more = 0 }) {
    const H = M + rows.reduce((n, row) => n + HeightOf(row) + GAP, 0) + (more ? 36 : 0) + 4 + P.FOOTER_H
    const { canvas, ctx } = await P.NewPicture(W, H)
    let y = M
    for (const row of rows) {
        drawRow(ctx, y, row)
        y += HeightOf(row) + GAP
    }
    if (more) {
        const text = (vi) ? `và ${more} người chơi khác` : `and ${more} more player${(more === 1) ? '' : 's'}`
        P.text(ctx, text, W / 2, y + 22, { size: 22, color: P.GREY, align: 'center' })
    }
    P.drawFooter(ctx, W, H, title, vi, M)
    return P.Encode(canvas)
}

// Rank card of a ranking document: Code-1 (/exp-penalty) always shows the default card, like /rank
function CardOf(doc) {
    return (doc?.restrict === 'Code-1') ? RankCards[0] : FindCard(doc?.background)
}

/*
Names, avatars (server avatar first) and rank cards of players of a server -> Map(id -> { name, avatarUrl, card, doc })
Players who left the server keep their username; docs = their ranking documents when the caller already has them
*/
async function PlayersOf(guild, ids, docs = null) {
    ids = [...new Set(ids)]
    const [members, found] = await Promise.all([
        (ids.length) ? guild.members.fetch({ user: ids }).catch(() => null) : null,
        docs ?? Level.find({ GuildID: guild.id, UserID: { $in: ids } }).select('UserID background restrict').lean().catch(() => [])
    ])
    const DocOf = new Map(found.map(d => [d.UserID, d]))
    const out = new Map()
    await Promise.all(ids.map(async (id) => {
        const member = members?.get(id)
        const user = member?.user ?? await guild.client.users.fetch(id).catch(() => null)
        out.set(id, {
            name: member?.displayName ?? user?.globalName ?? user?.username ?? id,
            avatarUrl: (member ?? user)?.displayAvatarURL(AvatarSize) ?? null,
            card: CardOf(DocOf.get(id)),
            doc: DocOf.get(id) ?? null
        })
    }))
    return out
}

// Loads each row's avatar (avatarUrl) and rank card background (card) -> rows ready for RenderRanking
async function LoadRows(rows) {
    return Promise.all(rows.map(async (row) => {
        const [avatar, background] = await Promise.all([P.LoadImage(row.avatarUrl), P.LoadImage(row.card?.Background)])
        return { ...row, avatar, background }
    }))
}

// -> [attachment, image reference]
async function RankingImage({ rows, title, vi, more = 0, file = 'ranking.jpg' }) {
    const buffer = await RenderRanking({ rows: await LoadRows(rows), title, vi, more })
    return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
}

module.exports = { RankingImage, RenderRanking, PlayersOf, CardOf, Medals }
