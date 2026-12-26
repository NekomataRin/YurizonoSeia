const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const Level = require('../../Database/Ranking/Leveling')
const { FindCard, RankCards } = require('../../Assets/RankCards')
const { Top3 } = require('../../Assets/RankCards/tiers')

/*
Ranking picture in the format of Iochi Mari's /song-guess ranking (up to 10 rows), used by /leaderboard (one picture per page)
and the /quick-math multiplayer ranking: the top 3 ranks are taller rows with a gradient frame (Top3 in tiers.js), the others have
a coloured strip on the left. Only /leaderboard rows have a `card`: the player's rank card background (equipped on this
server) is shown behind their row; the other rankings are plain panels.
rows: [{ rank, rankColors?, name, sub?, subColor?, stat: { label, value, ratio }, score, avatar, background, color? }]
  sub = small line under the name, stat = block in the middle (label + value over a bar filled to `ratio`),
  score = big number on the right (text), avatar / background = loaded images or null, color = strip colour of ranks 4+,
  rankColors = [top, bottom] colours of the "#rank" of ranks 4+ (none = grey). No sub = the name in the middle of the row
*/
const W = 1200, M = 44, GAP = 12
const OTHER = '#6f7391'
const IsBig = (row) => row.rank <= 3
const HeightOf = (row) => IsBig(row) ? 112 : 80
const AvatarSize = { extension: 'png', forceStatic: true, size: 128 }

// The score column fits the longest score of the picture (7 digits at full size, longer ones shrink):
// the middle block and the names move / shrink to make room, the same for every row
const SCORE_W = 170, SCORE_MAX = 236
const ScoreSize = (row) => IsBig(row) ? 48 : 33
function ScoreWidth(ctx, rows) {
    const widths = rows.map(row => {
        ctx.font = `800 ${ScoreSize(row)}px ${P.NUM_FONT}`
        return ctx.measureText(row.score).width
    })
    return Math.min(Math.max(Math.ceil(Math.max(...widths)), SCORE_W), SCORE_MAX)
}

// Middle block: value on the right first, the label takes the rest, a bar under them
function drawStat(ctx, bx, mid, stat, big, color) {
    const bw = 240, ty = mid - (big ? 12 : 8)
    const vw = P.number(ctx, stat.value, bx + bw, ty, { size: big ? 22 : 19, min: 14, color: big ? color : '#ffffff', align: 'right', maxW: bw * 0.62 })
    P.text(ctx, stat.label, bx, ty, { size: big ? 20 : 17, min: 13, color: P.GREY, maxW: bw - vw - 14 })
    P.bar(ctx, bx, mid + 6, bw, 12, stat.ratio, color)
}

// Big number on the right, in the rank's colours for the top 3. Its size first, so the baseline keeps a shrunk one in the middle of the row
function drawScore(ctx, mid, score, size, scoreW, colors = null) {
    ctx.font = `800 ${size}px ${P.NUM_FONT}`
    while (size > 20 && ctx.measureText(score).width > scoreW) ctx.font = `800 ${--size}px ${P.NUM_FONT}`
    const base = mid + Math.round(size / 3), color = (colors) ? P.Fade(ctx, base - size * 0.7, base, colors) : '#ffffff'
    P.number(ctx, score, W - M - 28, base, { size, min: 20, color, align: 'right', maxW: scoreW, line: 6 })
}

function drawRow(ctx, y, row, scoreW = SCORE_W) {
    const h = HeightOf(row), big = IsBig(row), top = Top3[row.rank - 1], color = top?.[1] ?? P.Bright(row.color ?? OTHER), shift = scoreW - SCORE_W
    const x = M, w = W - M * 2, mid = y + h / 2
    // One gradient over the whole row for the frame of the panel and the avatar's
    const frame = (big) ? P.Fade(ctx, y, y + h, top) : color
    P.panel(ctx, x, y, w, h, big ? frame : null, big ? 22 : 16, row.background)
    if (!big) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, 5, h - 16)
    }
    const half = (big) ? 14 : 10, rankColors = top ?? row.rankColors, rankColor = (rankColors) ? P.Fade(ctx, mid - half, mid + half, rankColors) : P.GREY
    P.number(ctx, `#${row.rank}`, x + 62, mid + half, { size: big ? 40 : 28, color: rankColor, align: 'center', maxW: 92 })

    const s = h - 24, ax = x + 122, nx = ax + s + 22, nameW = x + 630 - shift - nx
    P.drawAvatar(ctx, ax, y + 12, s, row.avatar, row.name, frame)
    P.text(ctx, P.PlainName(row.name), nx, (row.sub) ? mid - (big ? 6 : 3) : mid + (big ? 11 : 9), { size: big ? 32 : 25, min: 17, line: 5, maxW: nameW })
    if (row.sub) P.text(ctx, row.sub, nx, mid + (big ? 30 : 24), { size: big ? 21 : 18, color: row.subColor ?? P.GREY, maxW: nameW })

    drawStat(ctx, x + 650 - shift, mid, row.stat, big, color)
    drawScore(ctx, mid, row.score, ScoreSize(row), scoreW, top)
}

// Pure renderer (no Discord, no database): rows already loaded. more = players not shown, title = footer title
async function RenderRanking({ rows, title, vi, more = 0 }) {
    const H = M + rows.reduce((n, row) => n + HeightOf(row) + GAP, 0) + (more ? 36 : 0) + 4 + P.FOOTER_H
    const { canvas, ctx } = await P.NewPicture(W, H)
    const scoreW = ScoreWidth(ctx, rows)
    let y = M
    for (const row of rows) {
        drawRow(ctx, y, row, scoreW)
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
Players who left the server keep their username; docs = their ranking documents when the caller already has them.
Account = true: username + the account's own avatar, nothing of the server (global board, its docs bring their own `card`)
*/
async function PlayersOf(guild, ids, docs = null, Account = false) {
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
            name: (Account) ? user?.username ?? id : P.NameOf(member, user, id),
            avatarUrl: ((Account) ? user : member ?? user)?.displayAvatarURL(AvatarSize) ?? null,
            card: DocOf.get(id)?.card ?? CardOf(DocOf.get(id)),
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

module.exports = { RankingImage, RenderRanking, PlayersOf, CardOf }
