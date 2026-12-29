const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { ThumbOf } = require('./omikuji-card')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { Cards } = require('../../Assets/Omikuji/cards')

/*
The 2 pictures of /omikuji-stats of a user or a server (v2.0.0), both of the same size (owner's rule), one under the other in one box.
Shape + text sizes of P.SCREEN_W x SCREEN_H (v2.1.0): they can be read on PC and phone without opening them.
1. header (avatar / server icon, name, 3 numbers, every draw as one bar split by fortune), one row per fortune (draws, real rate / set
   rate), the 6 character cards: one that was never drawn only shows a "?" (owner: no spoiler).
2. the collection: all 52 normal cards, 4 per place in the order of the trip. A card never drawn is dark.
Pictures of the cards = Assets/Omikuji/Thumbs (small: 58 full scenes would need 240 MB of memory on the phone).
*/
const W = P.SCREEN_W, H = P.SCREEN_H, M = 44, RIGHT = W - M, BOTTOM = H - P.FOOTER_H
const Fortunes = Object.entries(OmikujiConfig.Fortunes).map(([key, f]) => ({
    key, ...f, color: P.Bright(f.Color, 0.4),
    rate: Cards.filter(c => c.Fortune === key).reduce((n, c) => n + c.Chance, 0)
}))
const Normal = Cards.filter(c => !c.Character), Characters = Cards.filter(c => c.Character)
// In the order of the trip: taken from the cards, Object.keys(Places) would put '1', '2'... before '1b'
const Places = [...new Set(Normal.map(c => c.Place))]

// Picture 1: the fortunes in 2 columns, the characters below
const BAR_Y = P.HEADER_END + 12, TABLE_Y = BAR_Y + 30, HEAD = 36, ROW = 50, ROW_GAP = 6, COL_GAP = 22, COL_W = (W - M * 2 - COL_GAP) / 2
const ROWS = Math.ceil(Fortunes.length / 2), COUNT_X = COL_W - 250      // right end of the number of draws
const TILES_Y = TABLE_Y + HEAD + ROWS * (ROW + ROW_GAP) + 12, TILE_GAP = 16, TILE_W = (W - M * 2 - TILE_GAP * (Characters.length - 1)) / Characters.length
const TILE_ART = BOTTOM - TILES_Y - 44      // what is left above the names

// Picture 2: 13 places, 3 per row
const GRID_Y = 142, GRID_GAP = 24, BLOCK_W = (W - M * 2 - GRID_GAP * 2) / 3, THUMB_GAP = 6, THUMB_W = (BLOCK_W - THUMB_GAP * 3) / 4, THUMB_H = THUMB_W * 7 / 9
const BLOCK_STEP = (BOTTOM + 8 - GRID_Y) / Math.ceil(Places.length / 3), NAME_H = 36

// 14.508 -> "14.5", 0.0664 -> "0.066" (a rare card that was drawn is never "0.0")
const Percent = (p) => (p >= 1 || p === 0) ? p.toFixed(1) : String(+p.toPrecision(2))

// counts = Cards of OmikujiUser / OmikujiGuild (Key of a card -> times drawn)
function StatsOf(counts = {}) {
    const Of = (card) => counts[card.Key] || 0
    const fortunes = Fortunes.map(f => ({ ...f, count: Cards.filter(c => c.Fortune === f.key).reduce((n, c) => n + Of(c), 0) }))
    return {
        fortunes,
        total: fortunes.reduce((n, f) => n + f.count, 0),
        best: fortunes.find(f => f.count) ?? null,
        kinds: Cards.filter(Of).length,
        normal: Normal.filter(Of).length,
        most: Cards.reduce((a, b) => (Of(b) > Of(a)) ? b : a),
        places: Places.filter(p => Normal.every(c => c.Place !== p || Of(c))).length
    }
}
// Draws of last season (`Counts`, tiers of before v2.0.0)
const LastSeason = (counts = {}) => OmikujiConfig.Key.reduce((n, tier) => n + (counts?.[tier] || 0), 0)

const NameOfCard = (card, vi) => (card.Character) ? card.Short : `${card.No}. ${OmikujiConfig.Places[card.Place][(vi) ? 'vi' : 'en']}`

function drawHeader(ctx, { name, notes, avatar, stats, vi }) {
    const color = stats.best?.color ?? P.GREY
    P.drawHeader(ctx, {
        w: W, margin: M, name, notes, avatar, color, blocks: [
            [vi ? 'Lượt rút' : 'Draws', P.Num(stats.total), 180, P.GOLD],
            [vi ? 'Thẻ đã gặp' : 'Cards met', `${stats.kinds} / ${Cards.length}`, 205, P.GOLD],
            [vi ? 'Vận cao nhất' : 'Best fortune', stats.best?.[(vi) ? 'vi' : 'en'] ?? '--', 265, color, true]
        ]
    })

    // Every draw as one bar, from the best to the worst fortune
    const y = BAR_Y, w = W - M * 2
    ctx.fillStyle = P.PANEL
    ctx.fillRect(M, y, w, 18)
    let x = M
    for (const f of stats.fortunes) {
        const part = (stats.total) ? w * f.count / stats.total : 0
        ctx.fillStyle = f.color
        ctx.fillRect(x, y, part, 18)
        x += part
    }
}

function drawTable(ctx, stats, vi) {
    for (const x of [M, M + COL_W + COL_GAP]) {
        P.text(ctx, vi ? 'Số lần rút' : 'Draws', x + COUNT_X, TABLE_Y + 25, { size: 25, color: P.GREY, align: 'right' })
        P.text(ctx, vi ? 'Thực tế / gốc' : 'Real / set rate', x + COL_W - 16, TABLE_Y + 25, { size: 25, color: P.GREY, align: 'right' })
    }
    stats.fortunes.forEach((f, i) => {
        const x = M + ((i < ROWS) ? 0 : COL_W + COL_GAP), y = TABLE_Y + HEAD + (i % ROWS) * (ROW + ROW_GAP), base = y + ROW / 2 + 8, right = x + COL_W - 16
        P.panel(ctx, x, y, COL_W, ROW, null, 12)
        // Its share of all draws = a line under the row
        P.bar(ctx, x + 12, y + ROW - 5, COL_W - 12, 5, (stats.total) ? f.count / stats.total : 0, f.color)
        ctx.fillStyle = f.color
        ctx.fillRect(x, y, 6, ROW - 12)
        const cw = P.number(ctx, P.Num(f.count), x + COUNT_X, base, { size: 30, min: 20, align: 'right', maxW: 150 })
        P.text(ctx, `${f.key}  ${f[(vi) ? 'vi' : 'en']}`, x + 20, base, { size: 28, min: 18, color: f.color, maxW: COUNT_X - 36 - cw })
        P.number(ctx, `/ ${Percent(f.rate)}%`, right, base, { size: 26, color: P.GREY, align: 'right' })
        P.number(ctx, `${Percent((stats.total) ? f.count / stats.total * 100 : 0)}%`, right - 116, base, { size: 30, min: 22, color: f.color, align: 'right', maxW: 98 })
    })
}

// Small picture of a card: dark when it was never drawn, else a frame in its colour and ×n
function drawThumb(ctx, x, y, w, h, picture, count, color, { cut = 12, badge = true } = {}) {
    const shape = (i = 0) => P.polygon(ctx, [[x + i, y + i], [x + w - cut - i, y + i], [x + w - i, y + cut + i], [x + w - i, y + h - i], [x + cut + i, y + h - i], [x + i, y + h - cut - i]])
    ctx.save()
    shape()
    ctx.fillStyle = P.DARK
    ctx.fill()
    ctx.save()
    ctx.clip()
    if (picture) {
        ctx.globalAlpha = (count) ? 1 : 0.16
        P.cover(ctx, picture, x, y, w, h)
        ctx.globalAlpha = 1
    }
    ctx.restore()
    shape(1.2)
    ctx.strokeStyle = (count) ? color : '#3b3e4d'
    ctx.lineWidth = (count) ? 2.6 : 2
    ctx.stroke()
    ctx.restore()
    if (count && badge) P.number(ctx, `×${P.Num(count)}`, x + w - 6, y + h - 8, { size: 30, align: 'right', line: 8, maxW: w - 12 })
}

// The character cards. Never drawn = a "?", its picture isn't shown (not even dark)
async function drawCharacters(ctx, counts) {
    const pictures = await Promise.all(Characters.map(c => (counts[c.Key]) ? P.LoadImage(ThumbOf(c)) : null))
    Characters.forEach((card, i) => {
        const x = M + i * (TILE_W + TILE_GAP), y = TILES_Y, count = counts[card.Key] || 0, color = P.Bright(OmikujiConfig.Fortunes[card.Fortune].Color)
        drawThumb(ctx, x, y, TILE_W, TILE_ART, pictures[i], count, color, { cut: 20, badge: false })
        if (!count) P.text(ctx, '?', x + TILE_W / 2, y + TILE_ART / 2 + 27, { size: 76, color: '#6b6f83', align: 'center', line: 0.01 })
        const cw = P.number(ctx, `×${P.Num(count)}`, x + TILE_W - 4, y + TILE_ART + 34, { size: 30, min: 18, color: (count) ? color : P.GREY, align: 'right', maxW: 100 })
        P.text(ctx, card.Short, x + 4, y + TILE_ART + 34, { size: 29, min: 15, color: (count) ? '#ffffff' : P.GREY, maxW: TILE_W - cw - 18 })
    })
}

// Pure renderers (no Discord, no database). counts = Cards of the user / server, notes = the 2 small lines under the name
async function RenderOmikujiStats({ counts = {}, name, notes, avatar = null, vi = false }) {
    const stats = StatsOf(counts), { canvas, ctx } = await P.NewPicture(W, H)
    drawHeader(ctx, { name: P.PlainName(name), notes, avatar, stats, vi })
    drawTable(ctx, stats, vi)
    await drawCharacters(ctx, counts)
    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Omikuji' : 'Omikuji Stats', vi, M)
    return P.Encode(canvas)
}

async function RenderOmikujiCollection({ counts = {}, last = 0, vi = false }) {
    const stats = StatsOf(counts), lang = (vi) ? 'vi' : 'en', { canvas, ctx } = await P.NewPicture(W, H)
    const pictures = await Promise.all(Normal.map(c => P.LoadImage(ThumbOf(c))))

    // How much of the trip is done
    P.panel(ctx, M, 26, W - M * 2, 96, P.GOLD, 22)
    const tw = P.text(ctx, vi ? 'Bộ sưu tập' : 'Collection', M + 28, 91, { size: 50, line: 6 })
    const nw = P.number(ctx, `${stats.normal} / ${Normal.length}`, RIGHT - 28, 93, { size: 56, color: P.GOLD, align: 'right', line: 6 })
    P.bar(ctx, M + 28 + tw + 34, 62, RIGHT - M - 56 - tw - nw - 68, 24, stats.normal / Normal.length, P.GOLD)

    Places.forEach((key, i) => {
        const place = OmikujiConfig.Places[key], x = M + (i % 3) * (BLOCK_W + GRID_GAP), y = GRID_Y + Math.floor(i / 3) * BLOCK_STEP
        const cards = Normal.filter(c => c.Place === key), done = cards.every(c => counts[c.Key])
        P.text(ctx, `${place.Kanji}  ${place[lang]}`, x + 2, y + 27, { size: 28, min: 20, color: (done) ? P.GOLD : '#ffffff', maxW: BLOCK_W - 4 })
        cards.forEach((card, k) => drawThumb(ctx, x + k * (THUMB_W + THUMB_GAP), y + NAME_H, THUMB_W, THUMB_H, pictures[card.No - 1], counts[card.Key] || 0, P.Bright(OmikujiConfig.Fortunes[card.Fortune].Color)))
    })

    // Next to the last place: a few words about the whole trip
    const x = M + BLOCK_W + GRID_GAP, y = GRID_Y + 4 * BLOCK_STEP, most = counts[stats.most.Key] || 0
    const lines = [
        [vi ? 'Nơi đã đủ 4 thẻ' : 'Places with all 4 cards', `${stats.places} / ${Places.length}`],
        [vi ? 'Gặp nhiều nhất' : 'Met most often', (most) ? `${NameOfCard(stats.most, vi)}  ×${P.Num(most)}` : '--'],
        ...(last) ? [[vi ? 'Mùa trước (bộ thẻ cũ)' : 'Last season (old cards)', `${P.Num(last)} ${vi ? 'lượt' : `draw${(last === 1) ? '' : 's'}`}`]] : []
    ]
    const h = NAME_H - 4 + THUMB_H
    P.panel(ctx, x, y + 4, RIGHT - x, h, null, 16)
    lines.forEach(([label, value], i) => {
        const base = y + 4 + h * (i + 1) / (lines.length + 1) + 10 + (i - (lines.length - 1) / 2) * 6
        const lw = P.text(ctx, label, x + 24, base, { size: 27, color: P.GREY })
        P.text(ctx, value, RIGHT - 24, base, { size: 28, min: 20, align: 'right', maxW: RIGHT - x - lw - 76 })
    })

    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Omikuji' : 'Omikuji Stats', vi, M)
    return P.Encode(canvas)
}

// -> [[attachment, image reference] x 2]. players = number of players (server stats only), last = draws of last season
async function OmikujiStatsImages({ counts = {}, last = 0, name, avatarUrl, guildName = null, players = null, vi = false }) {
    const stats = StatsOf(counts), notes = [
        (players === null) ? `Server: ${guildName}` : `${vi ? 'Người chơi' : 'Players'}: ${P.Num(players)}`,
        `${vi ? 'Thẻ thường' : 'Normal cards'}: ${stats.normal} / ${Normal.length}  ·  ${vi ? 'Nhân vật' : 'Characters'}: ${stats.kinds - stats.normal} / ${Characters.length}`
    ]
    const Pictures = [
        await RenderOmikujiStats({ counts, name, notes, avatar: await P.LoadImage(avatarUrl), vi }),
        await RenderOmikujiCollection({ counts, last, vi })
    ]
    return Pictures.map((buffer, i) => {
        const file = `omikuji-stats-${i + 1}.jpg`
        return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
    })
}

module.exports = { OmikujiStatsImages, RenderOmikujiStats, RenderOmikujiCollection, StatsOf, LastSeason }
