const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { LevelTier, RankColors } = require('../../Assets/RankCards/tiers')

/*
The /rank card (3rd layout). The owner's own design from the v2 card is kept: slanted side with the avatar,
name box with the card's icon, EXP bar starting at the level hexagon. Drawn with the pieces of the other pictures
(cut corners, outlined text, Oxanium numbers, footer) on a panel of exactly the shape of a rank card, so the whole art shows.
The hexagon's border and the rank have the colours of their osu! tier (Assets/RankCards/tiers.js).
Server card: the server's icon in the corner of the avatar. Global card: none, and no title without a rank card.
*/
const W = 1200, M = 44, CW = W - M * 2, CH = Math.round(CW * 282 / 934)       // 1112 x 336, a rank card is 934 x 282
const H = M + CH + 16 + P.FOOTER_H
const GLASS = 'rgba(11, 11, 16, 0.66)'

// See-through dark shade of a colour (`part` of it, the rest is the black of the glass)
function Shade(hex, part, alpha) {
    const [r, g, b] = [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * part + 11 * (1 - part)))
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// Dark see-through box with the corners cut like a panel, the art stays visible behind it
function glass(ctx, x, y, w, h, cut, color) {
    P.polygon(ctx, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h], [x + cut, y + h], [x, y + h - cut]])
    ctx.fillStyle = GLASS
    ctx.fill()
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()
}

function hexagon(ctx, cx, cy, r) {
    P.polygon(ctx, Array.from({ length: 6 }, (_, i) => [cx + r * Math.sin(i * Math.PI / 3), cy - r * Math.cos(i * Math.PI / 3)]))
}

// osu!-like level badge: dark hexagon, thick border in the colours of the tier, a thin line inside it
function drawLevel(ctx, cx, cy, r, level, global) {
    const tier = LevelTier(level, global), [top, bottom] = tier.Colors
    const border = ctx.createLinearGradient(0, cy - r, 0, cy + r)
    border.addColorStop(0, top)
    border.addColorStop(1, bottom)
    ctx.save()
    ctx.lineJoin = 'round'
    hexagon(ctx, cx, cy, r + 5)
    if (tier.Glow) {
        ctx.shadowColor = bottom
        ctx.shadowBlur = 26
    }
    ctx.fillStyle = '#0b0b10'
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'
    // A breath of the tier's colour inside
    hexagon(ctx, cx, cy, r)
    ctx.globalAlpha = 0.2
    ctx.fillStyle = border
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = border
    ctx.lineWidth = 9
    ctx.stroke()
    hexagon(ctx, cx, cy, r - 12)
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
    // More digits shrink so they never touch the thin line (6 digits = the most /exp-set can give), always in the middle
    const digits = String(level), maxW = (r - 12) * 1.44
    let size = 46
    for (; ; size--) {
        ctx.font = `800 ${size}px ${P.NUM_FONT}`
        if (ctx.measureText(digits).width <= maxW || size <= 14) break
    }
    P.number(ctx, digits, cx, cy + ctx.measureText('0').actualBoundingBoxAscent / 2, { size, align: 'center', line: (size > 30) ? 6 : 4 })
    return tier
}

/*
Rank in the top left corner of the card: small grey "#" + big digits (colours from top to bottom) on a ribbon of the last two that fades out to the right.
The ribbon has no border on purpose: it gets longer with more digits and would cross the other lines. Past `maxW` the digits shrink
*/
const RANK_H = 68
function drawRank(ctx, rank, x, y, maxW, colors) {
    const digits = P.Num(rank), Font = (size) => `800 ${size}px ${P.NUM_FONT}`, pad = 28
    let size = 54, hash, gap, width
    for (; ; size--) {
        ctx.font = Font(Math.round(size * 0.6))
        hash = ctx.measureText('#').width
        gap = size * 0.07
        ctx.font = Font(size)
        width = hash + gap + ctx.measureText(digits).width
        if (width <= maxW - pad || size <= 24) break
    }
    const cap = ctx.measureText('0').actualBoundingBoxAscent, base = y + (RANK_H + cap) / 2, w = Math.min(pad + width + 90, maxW + 40)
    const ribbon = ctx.createLinearGradient(x, 0, x + w, 0), [from, to] = colors.slice(-2)
    ribbon.addColorStop(0, Shade(from, 0.62, 0.95))
    ribbon.addColorStop(0.45, Shade(to, 0.42, 0.7))
    ribbon.addColorStop(1, Shade(to, 0.3, 0))
    ctx.fillStyle = ribbon
    ctx.fillRect(x, y, w, RANK_H)
    P.number(ctx, '#', x + pad, base, { size: Math.round(size * 0.6), color: '#d3d5e6', line: 5 })
    P.number(ctx, digits, x + pad + hash + gap, base, { size, color: P.Fade(ctx, base - cap, base, colors), line: 6 })
}

// The server's icon, flat in the bottom right corner of the avatar (right, bottom = its outer corner): it shares the avatar's
// frame (5 px, see drawAvatar), so there is one line around both and nothing sticks out. Its top left corner is cut like the other frames. No icon = first letter of the name
function drawServer(ctx, right, bottom, { name, icon }, color) {
    const s = 68, cut = 20, x = right - s, y = bottom - s
    const Shape = (i) => P.polygon(ctx, [[x + cut + i * 0.4, y + i], [right - i, y + i], [right - i, bottom - i], [x + i, bottom - i], [x + i, y + cut + i * 0.4]])
    ctx.save()
    Shape(2)
    ctx.clip()
    ctx.fillStyle = P.DARK
    ctx.fillRect(x, y, s, s)
    if (icon) P.cover(ctx, icon, x + 2, y + 2, s - 4, s - 4)
    else P.text(ctx, (P.PlainName(name).match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase(), x + s / 2, y + s / 2 + 12, { size: 34, align: 'center' })
    ctx.restore()
    Shape(2.5)
    ctx.strokeStyle = color
    ctx.lineWidth = 5
    ctx.stroke()
}

/*
Renderer without Discord.
- Card: { Background (path), Color, Title ('' = none) } of the equipped card, icon / avatar: loaded images or null
- server: { name, icon (loaded image or null) } of a server card, null = global card; title: name of the picture in the footer
- Data: { level, exp, total }, ReqExp: EXP needed for the next level, RankingColor: colour of the "#rank" number with an EXP penalty (none = RankColors: the top 3's own, else its osu! tier)
*/
async function RenderRankCard({ name, avatar = null, icon = null, server = null, title, Card, Data, Rank, ReqExp, RankingColor, vi = false }) {
    const { canvas, ctx } = await P.NewPicture(W, H)
    //Frames in the card's colour, texts in a lighter one when it's dark (Kayoko, EXP penalties): they sit on the art
    const color = P.Bright(Card.Color), tint = P.Bright(Card.Color, 0.55), x = M, y = M, cut = 30
    const Shape = () => P.polygon(ctx, [[x, y], [x + CW - cut, y], [x + CW, y + cut], [x + CW, y + CH], [x + cut, y + CH], [x, y + CH - cut]])

    // The whole art of the card
    const art = await P.LoadImage(Card.Background)
    ctx.save()
    Shape()
    ctx.clip()
    ctx.fillStyle = P.PANEL
    ctx.fillRect(x, y, CW, CH)
    if (art) P.cover(ctx, art, x, y, CW, CH)
    // Left side: one block with a single slanted line on its right (`lean` px to the left at the bottom), in a dark shade of
    // the card's colour. Nothing else on it has a line touching this one
    const side = 420, lean = 132, Edge = (dy) => side - lean * dy / CH
    P.polygon(ctx, [[x, y], [x + side, y], [x + Edge(CH), y + CH], [x, y + CH]])
    const ground = ctx.createLinearGradient(0, y, 0, y + CH)
    ground.addColorStop(0, Shade(color, 0.16, 0.76))
    ground.addColorStop(0.5, Shade(color, 0.26, 0.76))
    ground.addColorStop(1, Shade(color, 0.42, 0.84))
    ctx.fillStyle = ground
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(x + side, y)
    ctx.lineTo(x + Edge(CH), y + CH)
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()
    const penalty = (RankingColor) ? P.Bright(RankingColor, 0.6) : null
    drawRank(ctx, Rank, x, y, 340, (penalty) ? [penalty, penalty] : RankColors(Rank))
    ctx.restore()
    Shape()
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()

    // Avatar in the middle of the block, total EXP right under it
    const s = 176, ay = RANK_H + 16, middle = Math.round(x + Edge(ay + s / 2) / 2)
    P.drawAvatar(ctx, middle - s / 2, y + ay, s, avatar, name, color)
    if (server) drawServer(ctx, middle + s / 2, y + ay + s, server, color)
    P.number(ctx, `${P.Num(Data.total)} PP`, middle, y + 307, { size: 27, min: 16, color: '#ffffff', align: 'center', maxW: 220, line: 5 })

    // Name box: username, card title, the card's icon on the right
    const right = x + CW - 34, nx = x + 452, nw = right - nx, ny = y + 28, nh = 112
    glass(ctx, nx, ny, nw, nh, 20, color)
    const room = (icon) ? 92 : 0
    P.text(ctx, name, nx + 28, ny + (Card.Title ? 54 : 71), { size: 42, min: 24, maxW: nw - 56 - room, line: 6 })
    if (Card.Title) P.text(ctx, Card.Title, nx + 28, ny + 90, { size: 23, min: 16, color: tint, maxW: nw - 56 - room })
    if (icon) ctx.drawImage(icon, right - 28 - 64, ny + (nh - 64) / 2, 64, 64)

    // EXP box: it starts at the level hexagon
    const ex = x + 404, ew = right - ex, ey = y + 164, eh = 144, hx = ex + 88, hy = ey + eh / 2
    glass(ctx, ex, ey, ew, eh, 20, color)
    const bx = hx + 84, bw = right - 28 - bx, by = ey + 60, bh = 26, ratio = Math.min(Math.max(Data.exp / ReqExp, 0), 1)
    P.number(ctx, `${P.Num(Data.exp)} / ${P.Num(ReqExp)}`, bx, by - 16, { size: 27, min: 18, maxW: bw - 130, line: 5 })
    P.number(ctx, `${(ratio * 100).toFixed(2)}%`, bx + bw, by - 16, { size: 27, color: tint, align: 'right', line: 5 })
    const Bar = (w) => P.polygon(ctx, [[bx, by], [bx + w, by], [bx + w, by + bh - 9], [bx + w - 9, by + bh], [bx, by + bh]])
    ctx.save()
    Bar(bw)
    ctx.fillStyle = 'rgba(11, 11, 16, 0.85)'
    ctx.fill()
    ctx.clip()
    ctx.fillStyle = color
    ctx.fillRect(bx, by, bw * ratio, bh)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
    ctx.fillRect(bx, by, bw * ratio, bh / 2)
    ctx.restore()
    Bar(bw)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = 2
    ctx.stroke()
    const tier = drawLevel(ctx, hx, hy, 60, Data.level, !server)
    P.text(ctx, tier.Name.toUpperCase(), bx, by + bh + 34, { size: 21, color: P.Bright(tier.Colors[0]), weight: 'italic 700' })
    const next = P.Num(Math.max(ReqExp - Data.exp, 0))
    P.text(ctx, vi ? `Còn ${next} EXP nữa lên level ${Data.level + 1}` : `${next} EXP to level ${Data.level + 1}`, bx + bw, by + bh + 34, { size: 20, min: 14, color: '#d3d5e6', align: 'right', maxW: bw - 140 })

    P.drawFooter(ctx, W, H, title, vi, M)
    return P.Encode(canvas)
}

// guild = the server of a server card, null = global card -> [attachment, image reference]
async function RankCard({ user, avatarURL, guild = null, Card, ...rest }) {
    const [avatar, icon, serverIcon] = await Promise.all([
        P.LoadImage(avatarURL),
        P.LoadCached(Card.ImgLink),
        P.LoadImage(guild?.iconURL({ extension: 'png', forceStatic: true, size: 128 }))
    ])
    const server = (guild) ? { name: guild.name, icon: serverIcon } : null
    const buffer = await RenderRankCard({ name: P.PlainName(user.username), avatar, icon, server, Card, ...rest })
    return [new AttachmentBuilder(buffer, { name: 'rank.jpg' }), 'attachment://rank.jpg']
}

module.exports = { RankCard, RenderRankCard }
