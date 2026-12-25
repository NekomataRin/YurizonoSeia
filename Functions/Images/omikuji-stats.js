const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const OmikujiConfig = require('../../Assets/Omikuji/config')

/*
The /omikuji-stats picture of a user or a server, in the format of Iochi Mari's /gacha-stats:
header (avatar / server icon, name, 2 small lines, 3 numbers, every draw as one bar split by tier),
one row per tier (draws, real rate / set rate), the luck of the 2 rarest tiers, then the cards with a picture (SS, EX).
/omikuji itself stays a classic embed: only the stats are a picture.
*/
const W = 1486, M = 44, GAP = 18
const TABLE_Y = 232, TABLE_W = 900, HEAD = 34, ROW = 54, ROW_GAP = 8
const TABLE_H = HEAD + 6 * ROW + 5 * ROW_GAP                     // 398
const CARDS_Y = TABLE_Y + TABLE_H + 22, TILE_H = 314, PLATE = 84
const H = CARDS_Y + 52 + TILE_H + 14 + P.FOOTER_H

// A roll is 0.000 -> 100.000 (100,001 values): a tier's set rate = its width in Range
const Tiers = OmikujiConfig.Key.map((key, i) => ({
    key, index: i, color: P.Bright(OmikujiConfig.Color[i]),
    rate: (OmikujiConfig.Range[i] - (OmikujiConfig.Range[i - 1] ?? 0)) / 100.001 * 100
}))
// Set rates: 57.004 -> "57", 1.98998 -> "1.99", 0.006 -> "0.006"
const RateText = (p) => String((p >= 10) ? +p.toFixed(1) : (p >= 1) ? +p.toFixed(2) : +p.toPrecision(2))
// Real rates: 1 decimal, more for a rare tier that was drawn (1 in 10,001 = "0.01", not "0.0")
const RealText = (p) => (p >= 1 || p === 0) ? p.toFixed(1) : String(+p.toPrecision(2))

// counts = Counts of OmikujiUser / OmikujiGuild ('C-Tier', 'SS-Tier_0'...)
function StatsOf(counts = {}) {
    const tiers = Tiers.map(t => ({ ...t, count: counts[t.key] || 0 }))
    const total = tiers.reduce((n, t) => n + t.count, 0)
    return {
        tiers, total,
        best: [...tiers].reverse().find(t => t.count) ?? null,
        most: tiers.reduce((a, b) => (b.count > a.count) ? b : a),
        // S-Tier and better
        lucky: tiers.filter(t => t.index >= OmikujiConfig.Key.indexOf('S-Tier')).reduce((n, t) => n + t.count, 0)
    }
}

// Every card that has a picture (SS: one per card, EX: one), with how many times it was drawn
function CardsOf(counts = {}) {
    return Object.entries(OmikujiConfig.Image).flatMap(([key, images]) => images.map((img, i) => ({
        img, key,
        name: OmikujiConfig.Cards[key]?.[i] ?? key,
        color: P.Bright(OmikujiConfig.Color[OmikujiConfig.Key.indexOf(key)]),
        // One card in the tier: every draw of the tier is that card
        count: (images.length === 1) ? (counts[key] || 0) : (counts[`${key}_${i}`] || 0)
    })))
}

function drawHeader(ctx, { name, notes, avatar, stats, vi }) {
    const s = 124, ax = M, ay = 36, nx = ax + s + 24
    P.drawAvatar(ctx, ax, ay, s, avatar, name, stats.best?.color ?? P.GREY)

    // Three numbers on the right, the name takes the rest
    const blocks = [
        [vi ? 'Lượt rút' : 'Draws', P.Num(stats.total), 170],
        [vi ? 'Từ S trở lên' : 'S or better', P.Num(stats.lucky), 200],
        [vi ? 'Cao nhất' : 'Best', stats.best?.key ?? '--', 240]
    ]
    let bx = W - M - blocks.reduce((n, b) => n + b[2], 0) - 28
    P.text(ctx, name, nx, ay + 46, { size: 42, min: 24, line: 6, maxW: bx - nx - 24 })
    notes.forEach((note, i) => P.text(ctx, note, nx, ay + 84 + i * 31, { size: 21, color: P.GREY, maxW: bx - nx - 24 }))
    for (const [label, value, bw] of blocks) {
        P.panel(ctx, bx, ay + 8, bw, 108)
        P.text(ctx, label, bx + bw / 2, ay + 44, { size: 20, color: P.GREY, align: 'center', maxW: bw - 20 })
        P.number(ctx, value, bx + bw / 2, ay + 91, { size: 36, min: 20, color: (label === blocks[2][0]) ? (stats.best?.color ?? P.GOLD) : P.GOLD, align: 'center', maxW: bw - 28, line: 5 })
        bx += bw + 14
    }

    // Every draw as one bar, from C-Tier to EX-Tier, each in its colour
    const y = ay + s + 22, w = W - M * 2
    ctx.fillStyle = P.PANEL
    ctx.fillRect(M, y, w, 16)
    let x = M
    for (const t of stats.tiers) {
        const part = (stats.total) ? w * t.count / stats.total : 0
        ctx.fillStyle = t.color
        ctx.fillRect(x, y, part, 16)
        x += part
    }
}

// One row per tier, the rarest first: draws (bar = share of every draw), real rate next to the set one
function drawTable(ctx, stats, vi) {
    const x = M, bx = x + 176, bw = 330, right = x + TABLE_W - 18
    P.text(ctx, vi ? 'Số lần rút' : 'Draws', bx, TABLE_Y + 20, { size: 18, color: P.GREY, line: 3 })
    P.text(ctx, vi ? 'Thực tế / tỉ lệ gốc' : 'Real rate / set rate', right, TABLE_Y + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    ;[...stats.tiers].reverse().forEach((t, i) => {
        const y = TABLE_Y + HEAD + i * (ROW + ROW_GAP), mid = y + ROW / 2, base = mid + 8
        P.panel(ctx, x, y, TABLE_W, ROW, null, 12)
        ctx.fillStyle = t.color
        ctx.fillRect(x, y, 5, ROW - 12)
        P.text(ctx, t.key, x + 20, base, { size: 23, color: t.color, maxW: 140 })
        P.bar(ctx, bx, mid - 8, bw, 16, (stats.total) ? t.count / stats.total : 0, t.color)
        P.number(ctx, P.Num(t.count), bx + bw + 16, base, { size: 23, maxW: 120 })
        P.number(ctx, `/ ${RateText(t.rate)}%`, right, base, { size: 20, color: P.GREY, align: 'right' })
        P.number(ctx, `${RealText(stats.total ? t.count / stats.total * 100 : 0)}%`, right - 112, base, { size: 23, color: t.color, align: 'right' })
    })
}

// "How many draws for one" of the 2 rarest tiers: the real average, and a bar filled up to it
// (the white mark = the expected average: a bar that stops before it is a lucky one; full = twice the expected or more)
function drawLuck(ctx, stats, vi) {
    const x = M + TABLE_W + 22, w = W - M - x, gap = 18, h = (TABLE_H - gap) / 2
    ;[...stats.tiers].reverse().slice(0, 2).forEach((t, i) => {
        const y = TABLE_Y + i * (h + gap), expected = 100 / t.rate
        const average = (t.count) ? stats.total / t.count : null
        P.panel(ctx, x, y, w, h, t.color, 22)
        P.text(ctx, t.key, x + 20, y + 40, { size: 26, color: t.color })
        P.text(ctx, vi ? 'Trung bình' : 'Average', x + w - 26, y + 40, { size: 20, color: P.GREY, align: 'right' })
        const value = (average === null) ? '--' : (average < 100) ? average.toFixed(1) : P.Num(average)
        const vw = P.number(ctx, value, x + 20, y + 100, { size: 54, min: 30, color: t.color, line: 6, maxW: 210 })
        P.text(ctx, vi ? `lượt cho một ${t.key}` : `draws for one ${t.key}`, x + 20 + vw + 14, y + 98, { size: 22, maxW: w - vw - 54 })

        const mx = x + 20, mw = w - 40, my = y + 118
        ctx.fillStyle = P.TRACK
        ctx.fillRect(mx, my, mw, 10)
        const drawMark = () => {
            ctx.fillStyle = '#ffffff'
            ctx.fillRect(mx + mw / 2 - 1.5, my - 4, 3, 18)
        }
        if (average === null) drawMark()
        else {
            const px = mx + mw * Math.min(average / expected / 2, 1)
            ctx.fillStyle = t.color
            ctx.fillRect(mx, my, px - mx, 10)
            drawMark()
            ctx.fillStyle = t.color
            P.polygon(ctx, [[px, my - 7], [px + 12, my + 5], [px, my + 17], [px - 12, my + 5]])
            ctx.fill()
            ctx.strokeStyle = '#0b0c10'
            ctx.lineWidth = 3
            ctx.stroke()
        }
        P.text(ctx, `${vi ? 'Kỳ vọng' : 'Expected'} ${P.Num(expected)}`, x + 20, y + 168, { size: 18, color: P.GREY, line: 3 })
        const drawn = (t.count)
            ? (vi ? `Đã rút được ${P.Num(t.count)} lần` : `Drawn ${P.Num(t.count)} time${(t.count === 1) ? '' : 's'}`)
            : (vi ? `Chưa có sau ${P.Num(stats.total)} lượt` : `None yet after ${P.Num(stats.total)}`)
        P.text(ctx, drawn, x + w - 20, y + 168, { size: 18, color: P.GREY, align: 'right', line: 3, maxW: w - 190 })
    })
}

// A card with a picture: tier tab on the picture, name + times drawn under it. Never drawn = dark, "Not drawn yet"
function drawTile(ctx, x, y, w, card, picture, vi) {
    const owned = card.count > 0, plate = y + TILE_H - PLATE, cut = 26
    const shape = (i = 0) => P.polygon(ctx, [[x + i, y + i], [x + w - cut - i, y + i], [x + w - i, y + cut + i], [x + w - i, y + TILE_H - i], [x + cut + i, y + TILE_H - i], [x + i, y + TILE_H - cut - i]])
    ctx.save()
    shape()
    ctx.fillStyle = P.DARK
    if (owned) {
        ctx.shadowColor = card.color
        ctx.shadowBlur = 30
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.shadowColor = 'transparent'
    }
    ctx.fill()

    ctx.save()
    shape()
    ctx.clip()
    if (picture) {
        ctx.globalAlpha = (owned) ? 1 : 0.18
        P.cover(ctx, picture, x, y, w, plate - y, 0.3)
        ctx.globalAlpha = 1
    }
    const fade = ctx.createLinearGradient(0, plate - 80, 0, plate)
    fade.addColorStop(0, 'rgba(20, 21, 28, 0)')
    fade.addColorStop(1, 'rgba(20, 21, 28, 0.8)')
    ctx.fillStyle = fade
    ctx.fillRect(x, plate - 80, w, 80)
    ctx.fillStyle = P.DARK
    ctx.fillRect(x, plate, w, PLATE)
    const light = ctx.createLinearGradient(0, plate, 0, y + TILE_H)
    light.addColorStop(0, `${card.color}00`)
    light.addColorStop(1, `${card.color}${(owned) ? '66' : '22'}`)
    ctx.fillStyle = light
    ctx.fillRect(x, plate, w, PLATE)
    // Tier: line + slanted tab on the picture
    ctx.fillStyle = card.color
    ctx.fillRect(x, plate - 3, w, 5)
    ctx.font = `italic 700 22px ${P.FONT}`
    const tab = ctx.measureText(card.key.toUpperCase()).width + 44
    P.polygon(ctx, [[x, plate - 36], [x + tab, plate - 36], [x + tab - 14, plate], [x, plate]])
    ctx.fill()
    ctx.restore()
    ctx.textAlign = 'left'
    P.outlinedText(ctx, card.key.toUpperCase(), x + 16, plate - 10, `italic 700 22px ${P.FONT}`, '#ffffff', 5)
    if (!owned) P.text(ctx, vi ? 'CHƯA RÚT ĐƯỢC' : 'NOT DRAWN YET', x + w / 2, y + (plate - y) / 2 + 8, { size: 26, color: 'rgba(255, 255, 255, 0.6)', align: 'center', weight: 'italic 700' })

    P.text(ctx, card.name, x + 18, plate + 50, { size: 27, min: 18, color: (owned) ? '#ffffff' : P.GREY, maxW: w - 130 })
    P.number(ctx, (owned) ? `×${P.Num(card.count)}` : '×0', x + w - 18, plate + 52, { size: 30, color: (owned) ? card.color : P.GREY, align: 'right' })

    // Frame in the tier colour (grey when never drawn), with the cut corner set apart
    shape(1.5)
    ctx.lineJoin = 'miter'
    ctx.strokeStyle = (owned) ? card.color : '#4a4d5e'
    ctx.lineWidth = 3
    ctx.stroke()
    P.polygon(ctx, [[x + w - cut + 9, y], [x + w, y], [x + w, y + cut - 9]])
    ctx.fillStyle = (owned) ? card.color : '#4a4d5e'
    ctx.fill()
    ctx.restore()
}

// Pure renderer (no Discord, no database). counts = Counts of the user / server, notes = the 2 small lines under the name
async function RenderOmikujiStats({ counts, name, notes, avatar = null, vi = false }) {
    const stats = StatsOf(counts), cards = CardsOf(counts)
    const { canvas, ctx } = await P.NewPicture(W, H)
    drawHeader(ctx, { name: P.PlainName(name), notes, avatar, stats, vi })
    drawTable(ctx, stats, vi)
    drawLuck(ctx, stats, vi)

    P.drawSection(ctx, CARDS_Y, vi ? 'THẺ ĐẶC BIỆT' : 'SPECIAL CARDS', P.GOLD, W - M, M)
    const tw = (W - M * 2 - (cards.length - 1) * GAP) / cards.length
    // Big pictures (1280 x 992): loaded for this picture only, not kept in memory (phone)
    const pictures = await Promise.all(cards.map(c => P.LoadImage(c.img)))
    // The glowing (drawn) cards first, so their light stays behind the cards next to them
    cards.map((c, i) => i).sort((a, b) => (cards[b].count > 0) - (cards[a].count > 0))
        .forEach(i => drawTile(ctx, M + i * (tw + GAP), CARDS_Y + 52, tw, cards[i], pictures[i], vi))

    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Omikuji' : 'Omikuji Stats', vi, M)
    return P.Encode(canvas)
}

// -> [attachment, image reference]. players = number of players (server stats only)
async function OmikujiStatsImage({ counts, name, avatarUrl, guildName = null, players = null, vi = false }) {
    const stats = StatsOf(counts)
    const share = (stats.total) ? (stats.most.count / stats.total * 100).toFixed(1) : '0.0'
    const notes = [
        (players === null) ? `Server: ${guildName}` : `${vi ? 'Người chơi' : 'Players'}: ${P.Num(players)}`,
        `${vi ? 'Rút nhiều nhất' : 'Most drawn'}: ${stats.most.key} (${share}%)`
    ]
    const buffer = await RenderOmikujiStats({ counts, name, notes, avatar: await P.LoadImage(avatarUrl), vi })
    return [new AttachmentBuilder(buffer, { name: 'omikuji-stats.jpg' }), 'attachment://omikuji-stats.jpg']
}

module.exports = { OmikujiStatsImage, RenderOmikujiStats, StatsOf, CardsOf }
