const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { Mods, Order, Refuse, Times, MAX, MAX_BLITZ } = require('../Fun/Game-2048/2048-Mods')

/*
Mods of /game-2048 as pictures (v2.3.0; the mod select also for /quick-math, v2.8.0: mods-quick-math.js), in the way of osu! (owner's idea): a badge
per mod in the colour of its kind, and the mod select of the setup: slanted panels in 3 columns, bright = picked, faint = doesn't fit with the picked ones. All of it is our own drawing, nothing of
osu! is copied. Owner's wish: sharp (pointed corners, strong flat colours, no gloss, no glow) and minimal glyphs, a few strokes each
*/
const Kinds = [
    { vi: 'Thử thách', en: 'Challenge', Color: '#ff4f8b', Mods: ['rotate', 'hidden', 'blitz', 'controls'] },
    { vi: 'Bàn cờ', en: 'Board', Color: '#8b63ff', Mods: ['frozen', 'gravity', 'twins', 'swap', 'stone'] },
    { vi: 'Bom', en: 'Bombs', Color: '#ff8a1f', Mods: ['bomb', 'bomb-random', 'bomb-true'] }
]
// A mod without a kind goes to the board ones
for (const m of Order) if (!Kinds.some(k => k.Mods.includes(m))) Kinds[1].Mods.push(m)
const KindOf = (mod) => Kinds.find(k => k.Mods.includes(mod))
const Mix = (hex, to, k) => `#${[1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`

// Flat hexagon, its points left and right. r = how round its corners are, the 2 points twice as much (owner: a bit softer)
function Hexagon(ctx, x, y, w, h, r) {
    const tip = h * 0.42, p = [[x + tip, y], [x + w - tip, y], [x + w, y + h / 2], [x + w - tip, y + h], [x + tip, y + h], [x, y + h / 2]]
    ctx.beginPath()
    p.forEach((_, i) => {
        const [ax, ay] = p[(i + 5) % 6], [bx, by] = p[i], [cx, cy] = p[(i + 1) % 6]
        const soft = (i % 3 === 2) ? r * 2 : r, Near = (px, py) => { const l = Math.hypot(px - bx, py - by); return [bx + (px - bx) * soft / l, by + (py - by) * soft / l] }
        ctx[(i) ? 'lineTo' : 'moveTo'](...Near(ax, ay))
        ctx.quadraticCurveTo(bx, by, ...Near(cx, cy))
    })
    ctx.closePath()
}

/*
Glyphs in a box of 100 x 100: Line(points), Ring(x, y, r, from, to) in turns, Solid(points) = filled, Cut / Hole = cut out again. The 3 bombs share one shape, what's
inside tells them apart
*/
const Round = (Pen, Mark) => { Pen.Dot(42, 60, 37); Pen.Solid([[56, 22], [80, 46], [70, 56], [46, 32]]); Pen.Line([[66, 36], [80, 20], [92, 20]]); Mark() }
const Glyphs = {
    rotate: Pen => { Pen.Ring(50, 55, 34, 0, 0.75); Pen.Solid([[48, -2], [80, 21], [48, 44]]) },
    hidden: Pen => { Pen.Curve([[6, 50], [28, 20, 72, 20, 94, 50], [72, 80, 28, 80, 6, 50]]); Pen.Line([[20, 88], [80, 12]]) },
    blitz: Pen => Pen.Solid([[60, 2], [16, 56], [45, 56], [38, 98], [84, 42], [54, 42]]),
    frozen: Pen => { for (let i = 0; i < 3; i++) Pen.Turn(i / 6, () => { Pen.Line([[50, 4], [50, 96]]); Pen.Line([[36, 12], [50, 27], [64, 12]]); Pen.Line([[36, 88], [50, 73], [64, 88]]) }) },
    //A gamepad's cross, struck through
    controls: Pen => { Pen.Solid([[35, 4], [65, 4], [65, 35], [96, 35], [96, 65], [65, 65], [65, 96], [35, 96], [35, 65], [4, 65], [4, 35], [35, 35]]); Pen.Cut([[14, 86], [86, 14]]) },
    gravity: Pen => { Pen.Line([[50, 4], [50, 60]]); Pen.Solid([[20, 44], [80, 44], [50, 78]]); Pen.Line([[14, 93], [86, 93]]) },
    twins: Pen => { Pen.Line([[68, 24], [68, 8], [8, 8], [8, 68], [24, 68]]); Pen.Solid([[34, 34], [94, 34], [94, 94], [34, 94]]) },
    swap: Pen => { Pen.Line([[6, 31], [70, 31]]); Pen.Solid([[62, 10], [96, 31], [62, 52]]); Pen.Line([[94, 71], [30, 71]]); Pen.Solid([[38, 50], [4, 71], [38, 92]]) },
    stone: Pen => { Pen.Solid([[24, 26], [58, 10], [92, 36], [84, 82], [34, 92], [6, 60]]); Pen.Cut([[24, 26], [50, 46], [92, 36]]); Pen.Cut([[50, 46], [34, 92]]) },
    //Double Trouble: a bomb twice, smaller
    bomb: Pen => {
        for (const [x, y] of [[-1, 42], [45, 2]]) {
            const At = ([a, b]) => [x + a * 0.56, y + b * 0.56]
            Pen.Dot(...At([42, 60]), 21)
            Pen.Solid([[56, 22], [80, 46], [70, 56], [46, 32]].map(At))
            Pen.Line([[66, 36], [80, 20], [92, 20]].map(At))
        }
    },
    'bomb-random': Pen => Round(Pen, () => { for (const [x, y] of [[27, 46], [42, 60], [57, 74]]) Pen.Hole(x, y, 7) }),
    'bomb-true': Pen => Round(Pen, () => Pen.Cut([[42, 37], [42, 61], [60, 70]])),
    // /quick-math: the x of an equation (curved, a straight one reads as "close"), two linked boxes, a target, a card, four answers, a cracked heart
    find: Pen => { Pen.Bow([[8, 30], [16, 6, 38, 4, 50, 50], [62, 96, 84, 94, 92, 70]]); Pen.Bow([[90, 14], [74, 4, 62, 22, 50, 50], [38, 78, 26, 96, 10, 86]]) },
    chain: Pen => { Pen.Line([[34, 28], [8, 28], [8, 72], [34, 72], [34, 22]]); Pen.Line([[34, 50], [60, 50]]); Pen.Solid([[54, 32], [76, 50], [54, 68]]); Pen.Solid([[78, 22], [98, 22], [98, 78], [78, 78]]) },
    close: Pen => { Pen.Ring(50, 50, 38); Pen.Dot(50, 50, 17) },
    //A card with its back up
    down: Pen => { Pen.Line([[22, 6], [78, 6], [78, 94], [22, 94], [22, 0]]); Pen.Bow([[37, 40], [38, 20, 66, 20, 63, 40], [61, 52, 50, 48, 50, 62]]); Pen.Dot(50, 76, 7) },
    //Four answers, only one still to be seen
    fade: Pen => { Pen.Solid([[8, 8], [46, 8], [46, 46], [8, 46]]); for (const [x, y] of [[54, 8], [8, 54], [54, 54]]) Pen.Line([[x + 5, y + 5], [x + 33, y + 5], [x + 33, y + 33], [x + 5, y + 33], [x + 5, y]]) },
    sudden: Pen => { Pen.Solid([[50, 94], [6, 48], [6, 24], [24, 8], [50, 28], [76, 8], [94, 24], [94, 48]]); Pen.Cut([[50, 24], [40, 46], [60, 58], [48, 84]]) }
}
function drawGlyph(ctx, mod, x, y, s, ink, ground) {
    const Trace = (points) => { ctx.beginPath(); points.forEach(([px, py], i) => ctx[(i) ? 'lineTo' : 'moveTo'](px, py)) }, Stroke = (color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke() }
    const Pen = {
        Line: (points) => { Trace(points); Stroke(ink, 12) },
        Cut: (points) => { Trace(points); Stroke(ground, 8) },
        Curve: ([start, ...rest]) => { ctx.beginPath(); ctx.moveTo(...start); rest.forEach(p => ctx.bezierCurveTo(...p)); ctx.closePath(); Stroke(ink, 11) },
        Bow: ([start, ...rest]) => { ctx.beginPath(); ctx.moveTo(...start); rest.forEach(p => ctx.bezierCurveTo(...p)); Stroke(ink, 13) },
        Ring: (cx, cy, r, from = 0, to = 1) => { ctx.beginPath(); ctx.arc(cx, cy, r, from * Math.PI * 2, to * Math.PI * 2); Stroke(ink, 11) },
        Dot: (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill() },
        Hole: (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = ground; ctx.fill() },
        Solid: (points) => { Trace(points); ctx.closePath(); ctx.fillStyle = ink; ctx.fill() },
        Turn: (turns, Draw) => { ctx.save(); ctx.translate(50, 50); ctx.rotate(turns * Math.PI * 2); ctx.translate(-50, -50); Draw(); ctx.restore() }
    }
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s / 100, s / 100)
    ctx.lineJoin = 'miter'
    ctx.lineCap = 'butt'
    //A new mod without a glyph: a plain square
    ;(Glyphs[mod] ?? (P2 => P2.Solid([[14, 14], [86, 14], [86, 86], [14, 86]])))(Pen)
    ctx.restore()
}

// The badge of a mod: flat (owner: not squarish), w wide and 0.6 w high
const BADGE = 0.6
function drawBadge(ctx, mod, x, y, w, Color = KindOf(mod).Color) {
    const h = w * BADGE, s = h * 0.7, ink = Mix(Color, '#07050c', 0.92)
    ctx.save()
    ctx.lineJoin = 'miter'
    Hexagon(ctx, x, y, w, h, h * 0.12)
    ctx.fillStyle = Color
    ctx.fill()
    //Flat, only the upper half is a shade lighter: one clean edge instead of a gloss
    ctx.save()
    ctx.clip()
    ctx.fillStyle = Mix(Color, '#ffffff', 0.2)
    ctx.fillRect(x, y, w, h / 2)
    ctx.restore()
    Hexagon(ctx, x, y, w, h, h * 0.12)
    ctx.lineWidth = Math.max(2, w * 0.034)
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()
    ctx.restore()
    drawGlyph(ctx, mod, x + (w - s) / 2, y + (h - s) / 2, s, ink, Mix(Color, '#ffffff', 0.1))
}

/* ---- Mod select ---- */

// Everything the select has to know about a game. Fits(mods) = can they be played together?
const Game2048 = { Kinds, Mods, Fits: (mods) => !Refuse(mods), Times, Title: 'Game 2048', Limit: (vi) => (vi) ? `Tối đa ${MAX} mod, có Blitz thì ${MAX_BLITZ}` : `Up to ${MAX} mods, ${MAX_BLITZ} with Blitz` }
const W = 1100, M = 28, GAP = 18, COL = (W - M * 2 - GAP * 2) / 3, SLANT = 16, ROW = 94, TOP = 176
const Slanted = (ctx, x, y, w, h) => P.polygon(ctx, [[x + SLANT, y], [x + w, y], [x + w - SLANT, y + h], [x, y + h]])

function drawMod(ctx, Game, mod, x, y, state, vi) {
    const { Color } = Game.Kinds.find(k => k.Mods.includes(mod)), h = ROW - 12, on = state === 'on', info = Game.Mods[mod]
    ctx.save()
    if (state === 'no') ctx.globalAlpha = 0.3
    ctx.lineJoin = 'miter'
    Slanted(ctx, x, y, COL, h)
    ctx.fillStyle = (on) ? Color : '#181a24'
    ctx.fill()
    ctx.lineWidth = (on) ? 5 : 2.5
    ctx.strokeStyle = (on) ? '#ffffff' : Mix(Color, '#14151d', 0.3)
    ctx.stroke()
    //A bar in the colour of its kind at the left edge
    if (!on) {
        P.polygon(ctx, [[x + SLANT, y], [x + SLANT + 9, y], [x + 9, y + h], [x, y + h]])
        ctx.fillStyle = Color
        ctx.fill()
    }
    drawBadge(ctx, mod, x + 24, y + (h - 94 * BADGE) / 2, 94, Color)
    const tx = x + 132, maxW = COL - 132 - SLANT - 12, ink = (on) ? '#0d0a12' : '#ffffff', soft = (on) ? '#0d0a12' : Mix(Color, '#ffffff', 0.45)
    const Write = (value, ty, size, color) => { ctx.textAlign = 'left'; ctx.fillStyle = color; for (let s = size; s >= 14; s--) { ctx.font = `700 ${s}px ${P.FONT}`; if (ctx.measureText(value).width <= maxW) break } ctx.fillText(value, tx, ty) }
    Write((vi) ? info.nameVi : info.name, y + 38, 29, ink)
    Write(`x${info.Multi}`, y + 67, 25, soft)
    ctx.restore()
}

// 1,234,567 as it is, from 10 million on short: 34.01M, 1.23B (cut, never rounded up to a score nobody has)
const ShortNum = (n) => (n < 1e7) ? P.Num(n) : (n < 1e9) ? `${(Math.floor(n / 1e4) / 100).toFixed(2)}M` : `${(Math.floor(n / 1e7) / 100).toFixed(2)}B`

// Pure renderer: the mods picked for a new game. As high as its longest column
async function RenderModSelect({ mods, best = 0, vi = false, Game = Game2048 }) {
    const H = TOP + Math.max(...Game.Kinds.map(k => k.Mods.length)) * ROW + 54
    const { canvas, ctx } = await P.NewPicture(W, H)
    P.text(ctx, vi ? 'CHỌN MOD' : 'MOD SELECT', M + 4, 76, { size: 58, weight: 'italic 700', line: 7 })
    P.text(ctx, Game.Limit(vi), M + 6, 116, { size: 25, color: P.GREY })
    //Multiplier + best score of this set. Each has its own room: a long multiplier shrinks, it doesn't take the place of the score
    const bw = 400, room = 150, bx = W - M - bw
    Slanted(ctx, bx, 26, bw, 96)
    ctx.fillStyle = '#1b1d27'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = (mods.length) ? '#ff9dfb' : '#3d4150'
    ctx.stroke()
    P.number(ctx, Game.Times(mods), bx + 34, 96, { size: 62, min: 30, maxW: room, color: (mods.length) ? '#ff9dfb' : '#ffffff', line: 7 })
    P.text(ctx, vi ? 'Kỷ lục' : 'Best', bx + bw - 34, 62, { size: 23, color: P.GREY, align: 'right' })
    P.number(ctx, (best) ? ShortNum(best) : '--', bx + bw - 34, 98, { size: 34, min: 20, color: P.GOLD, align: 'right', maxW: bw - room - 84 })

    Game.Kinds.forEach((kind, c) => {
        const x = M + c * (COL + GAP)
        P.text(ctx, ((vi) ? kind.vi : kind.en).toUpperCase(), x + 6, TOP - 14, { size: 27, weight: 'italic 700', color: kind.Color, line: 5 })
        kind.Mods.forEach((mod, r) => drawMod(ctx, Game, mod, x, TOP + r * ROW, (mods.includes(mod)) ? 'on' : (Game.Fits([...mods, mod])) ? 'free' : 'no', vi))
    })
    P.text(ctx, `${Game.Title}  ·  Yurizono Seia`, W - M, H - 24, { size: 20, color: '#fb8bff', align: 'right' })
    if (Object.keys(Game.Mods).some(mod => !mods.includes(mod) && !Game.Fits([...mods, mod]))) P.text(ctx, vi ? 'Mờ = không ghép được với mod đang chọn' : 'Faint = doesn\'t fit with the picked mods', M + 6, H - 24, { size: 22, color: P.GREY })
    return P.Encode(canvas)
}
async function ModSelectImage(state) {
    const file = 'mods-2048.jpg'
    return [new AttachmentBuilder(await RenderModSelect(state), { name: file }), `attachment://${file}`]
}

module.exports = { drawBadge, BADGE, RenderModSelect, ModSelectImage }
