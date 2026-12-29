const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { ThumbOf } = require('./omikuji-card')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { Cards } = require('../../Assets/Omikuji/cards')

/*
The 2 pictures of /omikuji-stats of a user or a server (v2.0.0), both of the same size (owner's rule), one under the other in one box:
1. header (avatar / server icon, name, 3 numbers, every draw as one bar split by fortune), one row per fortune (draws, real rate / set
   rate), the 6 character cards.
2. the collection: all 52 normal cards, 4 per place in the order of the trip. A card never drawn is dark.
Pictures of the cards = Assets/Omikuji/Thumbs (small: 58 full scenes would need 240 MB of memory on the phone).
*/
const W = 1486, M = 44, RIGHT = W - M
const Fortunes = Object.entries(OmikujiConfig.Fortunes).map(([key, f]) => ({
    key, ...f, color: P.Bright(f.Color, 0.4),
    rate: Cards.filter(c => c.Fortune === key).reduce((n, c) => n + c.Chance, 0)
}))
const Normal = Cards.filter(c => !c.Character), Characters = Cards.filter(c => c.Character)
// In the order of the trip: taken from the cards, Object.keys(Places) would put '1', '2'... before '1b'
const Places = [...new Set(Normal.map(c => c.Place))]

// Picture 1: the fortunes in 2 columns, the characters below
const TABLE_Y = 232, HEAD = 34, ROW = 46, ROW_GAP = 8, COL_GAP = 22, COL_W = (W - M * 2 - COL_GAP) / 2
const ROWS = Math.ceil(Fortunes.length / 2)
const TILES_Y = TABLE_Y + HEAD + ROWS * (ROW + ROW_GAP) + 14, TILE_GAP = 16, TILE_W = (W - M * 2 - TILE_GAP * (Characters.length - 1)) / Characters.length
const TILE_ART = Math.round(TILE_W * 7 / 9), TILE_H = TILE_ART + 58
const H = Math.ceil(TILES_Y + 52 + TILE_H + 14 + P.FOOTER_H)

// Picture 2: 13 places, 3 per row
const GRID_Y = 184, GRID_GAP = 24, BLOCK_W = (W - M * 2 - GRID_GAP * 2) / 3, THUMB_GAP = 6, THUMB_W = (BLOCK_W - THUMB_GAP * 3) / 4, THUMB_H = THUMB_W * 7 / 9
const BLOCK_STEP = (H - P.FOOTER_H - GRID_Y) / Math.ceil(Places.length / 3)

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
    const s = 124, ax = M, ay = 36, nx = ax + s + 24, color = stats.best?.color ?? P.GREY
    P.drawAvatar(ctx, ax, ay, s, avatar, name, color)
    const blocks = [
        [vi ? 'Lượt rút' : 'Draws', P.Num(stats.total), 170, P.GOLD],
        [vi ? 'Thẻ đã gặp' : 'Cards met', `${stats.kinds} / ${Cards.length}`, 200, P.GOLD],
        [vi ? 'Vận cao nhất' : 'Best fortune', stats.best?.[(vi) ? 'vi' : 'en'] ?? '--', 260, color]
    ]
    let bx = RIGHT - blocks.reduce((n, b) => n + b[2], 0) - 28
    P.text(ctx, name, nx, ay + 46, { size: 42, min: 24, line: 6, maxW: bx - nx - 24 })
    notes.forEach((note, i) => P.text(ctx, note, nx, ay + 84 + i * 31, { size: 21, color: P.GREY, maxW: bx - nx - 24 }))
    blocks.forEach(([label, value, bw, c], i) => {
        P.panel(ctx, bx, ay + 8, bw, 108)
        P.text(ctx, label, bx + bw / 2, ay + 44, { size: 20, color: P.GREY, align: 'center', maxW: bw - 20 })
        const write = (i < 2) ? P.number : P.text
        write(ctx, value, bx + bw / 2, ay + 91, { size: (i < 2) ? 36 : 32, min: 16, color: c, align: 'center', maxW: bw - 28, line: 5 })
        bx += bw + 14
    })

    // Every draw as one bar, from the best to the worst fortune
    const y = ay + s + 22, w = W - M * 2
    ctx.fillStyle = P.PANEL
    ctx.fillRect(M, y, w, 16)
    let x = M
    for (const f of stats.fortunes) {
        const part = (stats.total) ? w * f.count / stats.total : 0
        ctx.fillStyle = f.color
        ctx.fillRect(x, y, part, 16)
        x += part
    }
}

function drawTable(ctx, stats, vi) {
    for (const x of [M, M + COL_W + COL_GAP]) {
        P.text(ctx, vi ? 'Số lần rút' : 'Draws', x + 262, TABLE_Y + 20, { size: 18, color: P.GREY, line: 3 })
        P.text(ctx, vi ? 'Thực tế / tỉ lệ gốc' : 'Real rate / set rate', x + COL_W - 18, TABLE_Y + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    }
    stats.fortunes.forEach((f, i) => {
        const x = M + ((i < ROWS) ? 0 : COL_W + COL_GAP), y = TABLE_Y + HEAD + (i % ROWS) * (ROW + ROW_GAP), base = y + ROW / 2 + 8, right = x + COL_W - 18
        P.panel(ctx, x, y, COL_W, ROW, null, 12)
        ctx.fillStyle = f.color
        ctx.fillRect(x, y, 5, ROW - 12)
        P.text(ctx, `${f.key}  ${f[(vi) ? 'vi' : 'en']}`, x + 20, base, { size: 21, color: f.color, maxW: 228 })
        P.bar(ctx, x + 262, y + ROW / 2 - 7, 150, 14, (stats.total) ? f.count / stats.total : 0, f.color)
        P.number(ctx, P.Num(f.count), x + 424, base, { size: 22, maxW: 80 })
        P.number(ctx, `/ ${Percent(f.rate)}%`, right, base, { size: 18, color: P.GREY, align: 'right' })
        P.number(ctx, `${Percent((stats.total) ? f.count / stats.total * 100 : 0)}%`, right - 90, base, { size: 22, color: f.color, align: 'right' })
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
    if (count && badge) P.number(ctx, `×${P.Num(count)}`, x + w - 7, y + h - 8, { size: 21, align: 'right', line: 6, maxW: w - 14 })
}

async function drawCharacters(ctx, counts, vi) {
    P.drawSection(ctx, TILES_Y, vi ? 'THẺ NHÂN VẬT' : 'CHARACTER CARDS', P.GOLD, RIGHT, M)
    const pictures = await Promise.all(Characters.map(c => P.LoadImage(ThumbOf(c))))
    Characters.forEach((card, i) => {
        const x = M + i * (TILE_W + TILE_GAP), y = TILES_Y + 52, count = counts[card.Key] || 0, color = P.Bright(OmikujiConfig.Fortunes[card.Fortune].Color)
        drawThumb(ctx, x, y, TILE_W, TILE_ART, pictures[i], count, color, { cut: 20, badge: false })
        if (!count) P.text(ctx, vi ? 'CHƯA GẶP' : 'NOT MET YET', x + TILE_W / 2, y + TILE_ART / 2 + 7, { size: 21, color: 'rgba(255, 255, 255, 0.55)', align: 'center', weight: 'italic 700' })
        P.text(ctx, card.Short, x + 4, y + TILE_ART + 38, { size: 24, min: 16, color: (count) ? '#ffffff' : P.GREY, maxW: TILE_W - 78 })
        P.number(ctx, `×${P.Num(count)}`, x + TILE_W - 4, y + TILE_ART + 38, { size: 26, color: (count) ? color : P.GREY, align: 'right', maxW: 66 })
    })
}

// Pure renderers (no Discord, no database). counts = Cards of the user / server, notes = the 2 small lines under the name
async function RenderOmikujiStats({ counts = {}, name, notes, avatar = null, vi = false }) {
    const stats = StatsOf(counts), { canvas, ctx } = await P.NewPicture(W, H)
    drawHeader(ctx, { name: P.PlainName(name), notes, avatar, stats, vi })
    drawTable(ctx, stats, vi)
    await drawCharacters(ctx, counts, vi)
    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Omikuji' : 'Omikuji Stats', vi, M)
    return P.Encode(canvas)
}

async function RenderOmikujiCollection({ counts = {}, last = 0, vi = false }) {
    const stats = StatsOf(counts), lang = (vi) ? 'vi' : 'en', { canvas, ctx } = await P.NewPicture(W, H)
    const pictures = await Promise.all(Normal.map(c => P.LoadImage(ThumbOf(c))))

    // How much of the trip is done
    P.panel(ctx, M, 36, W - M * 2, 116, P.GOLD, 22)
    P.text(ctx, vi ? 'Bộ sưu tập' : 'Collection', M + 28, 84, { size: 36, line: 6 })
    P.text(ctx, vi ? 'Mỗi nơi có 4 thẻ, theo thứ tự chuyến đi' : 'Every place has 4 cards, in the order of the trip', M + 28, 122, { size: 20, color: P.GREY, maxW: 480 })
    P.bar(ctx, M + 540, 86, 600, 20, stats.normal / Normal.length, P.GOLD)
    P.number(ctx, `${stats.normal} / ${Normal.length}`, RIGHT - 28, 110, { size: 46, color: P.GOLD, align: 'right', line: 6 })

    Places.forEach((key, i) => {
        const place = OmikujiConfig.Places[key], x = M + (i % 3) * (BLOCK_W + GRID_GAP), y = GRID_Y + Math.floor(i / 3) * BLOCK_STEP
        const cards = Normal.filter(c => c.Place === key), done = cards.every(c => counts[c.Key])
        P.text(ctx, `${place.Kanji}  ${place[lang]}`, x + 2, y + 20, { size: 20, color: (done) ? P.GOLD : '#ffffff', maxW: BLOCK_W - 4 })
        cards.forEach((card, k) => drawThumb(ctx, x + k * (THUMB_W + THUMB_GAP), y + 32, THUMB_W, THUMB_H, pictures[card.No - 1], counts[card.Key] || 0, P.Bright(OmikujiConfig.Fortunes[card.Fortune].Color)))
    })

    // Next to the last place: a few words about the whole trip
    const x = M + BLOCK_W + GRID_GAP, y = GRID_Y + 4 * BLOCK_STEP, most = counts[stats.most.Key] || 0
    const lines = [
        [vi ? 'Nơi đã đủ 4 thẻ' : 'Places with all 4 cards', `${stats.places} / ${Places.length}`],
        [vi ? 'Gặp nhiều nhất' : 'Met most often', (most) ? `${NameOfCard(stats.most, vi)}  ×${P.Num(most)}` : '--'],
        ...(last) ? [[vi ? 'Mùa trước (bộ thẻ cũ)' : 'Last season (old cards)', `${P.Num(last)} ${vi ? 'lượt' : `draw${(last === 1) ? '' : 's'}`}`]] : []
    ]
    P.panel(ctx, x, y + 2, RIGHT - x, 30 + THUMB_H, null, 16)
    lines.forEach(([label, value], i) => {
        const base = y + 2 + (30 + THUMB_H) * (i + 1) / (lines.length + 1) + 8
        P.text(ctx, label, x + 24, base, { size: 21, color: P.GREY })
        P.text(ctx, value, RIGHT - 24, base, { size: 22, align: 'right', maxW: 560 })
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
