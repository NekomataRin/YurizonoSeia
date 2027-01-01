const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { Mods, Order, Refuse, Times, MAX, MAX_BLITZ } = require('../Fun/Game-2048/2048-Mods')

/*
Mods of /game-2048 as pictures (v2.3.0; the mod select also for /quick-math, v2.8.0: mods-quick-math.js), in the way of osu! (owner's idea): a badge
per mod in the colour of its kind, and the mod select of the setup: slanted panels in 3 columns, bright = picked, faint = doesn't fit with the picked ones. All of it is our own drawing, nothing of
osu! is copied. Owner's wish: sharp (pointed corners, strong flat colours, no gloss, no glow) and minimal glyphs, a few strokes each
*/
const Kinds = [
    { vi: 'Thử thách', en: 'Challenge', Color: '#ff4f8b', Mods: ['rotate', 'hidden', 'blitz', 'controls', 'limit'] },
    { vi: 'Bàn cờ', en: 'Board', Color: '#8b63ff', Mods: ['frozen', 'gravity', 'twins', 'swap', 'stone'] },
    { vi: 'Bom', en: 'Bombs', Color: '#ff8a1f', Mods: ['bomb', 'bomb-random', 'bomb-true'] },
    //Under the columns, 3 side by side
    { vi: 'Dễ hơn', en: 'Easier', Color: '#35d07f', Mods: ['rewind', 'rescue', 'broom'], Band: true }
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
    //Moves crossed off one after the other
    limit: Pen => { for (const x of [16, 38, 60, 82]) Pen.Line([[x, 10], [x, 90]]); Pen.Line([[2, 76], [98, 24]]) },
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
    //Back, back; a cross in a ring; a broom
    rewind: Pen => { Pen.Solid([[50, 10], [50, 90], [4, 50]]); Pen.Solid([[96, 10], [96, 90], [50, 50]]) },
    rescue: Pen => { Pen.Ring(50, 50, 41); Pen.Solid([[41, 24], [59, 24], [59, 41], [76, 41], [76, 59], [59, 59], [59, 76], [41, 76], [41, 59], [24, 59], [24, 41], [41, 41]]) },
    broom: Pen => { Pen.Line([[92, 6], [54, 46]]); Pen.Solid([[40, 36], [66, 62], [44, 96], [4, 58]]); Pen.Cut([[34, 86], [50, 64]]); Pen.Cut([[16, 68], [38, 52]]) },
    //Two answers of four left; an hourglass; a heart with a plus
    less: Pen => { Pen.Solid([[6, 6], [44, 6], [44, 44], [6, 44]]); Pen.Solid([[56, 56], [94, 56], [94, 94], [56, 94]]); Pen.Line([[60, 10], [90, 40]]); Pen.Line([[90, 10], [60, 40]]); Pen.Line([[10, 60], [40, 90]]); Pen.Line([[40, 60], [10, 90]]) },
    slow: Pen => { Pen.Line([[12, 8], [88, 8]]); Pen.Line([[12, 92], [88, 92]]); Pen.Solid([[22, 14], [78, 14], [50, 50]]); Pen.Solid([[50, 50], [78, 86], [22, 86]]) },
    lives: Pen => { Pen.Solid([[50, 94], [6, 48], [6, 24], [24, 8], [50, 28], [76, 8], [94, 24], [94, 48]]); Pen.Cut([[50, 34], [50, 70]]); Pen.Cut([[32, 52], [68, 52]]) },
    //A light bulb
    hint: Pen => { Pen.Dot(50, 38, 32); Pen.Solid([[36, 60], [64, 60], [62, 74], [38, 74]]); Pen.Line([[36, 82], [64, 82]]); Pen.Line([[42, 95], [58, 95]]); Pen.Cut([[38, 40], [50, 30], [62, 40]]) },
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
const Game2048 = { Kinds, Mods, Fits: (mods) => !Refuse(mods), Times, Title: 'Game 2048', Limit: (vi) => (vi) ? `Tối đa ${MAX} mod, có Blitz thì ${MAX_BLITZ}` : `Up to ${MAX} mods, ${MAX_BLITZ} with Blitz`,
    More: (vi) => (vi) ? 'Mỗi ván 1 loại bom, 2 mod Bàn cờ (riêng Băng giá + Trọng lực + Song sinh thì đủ cả 3)' : '1 kind of bomb, 2 Board mods per game (only Frozen + Gravity + Twins go together as 3)' }
const W = 1100, M = 28, GAP = 18, COL = (W - M * 2 - GAP * 2) / 3, SLANT = 16, ROW = 94, TOP = 176
const Slanted = (ctx, x, y, w, h) => P.polygon(ctx, [[x + SLANT, y], [x + w, y], [x + w - SLANT, y + h], [x, y + h]])

// h = height of its panel, 82 when there's room
function drawMod(ctx, Game, mod, x, y, h, state, vi) {
    const { Color } = Game.Kinds.find(k => k.Mods.includes(mod)), k = h / 82, on = state === 'on', info = Game.Mods[mod]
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
    const bw = 94 * Math.min(k * 1.05, 1)
    drawBadge(ctx, mod, x + 24, y + (h - bw * BADGE) / 2, bw, Color)
    const tx = x + 38 + bw, maxW = COL - 38 - bw - SLANT - 12, ink = (on) ? '#0d0a12' : '#ffffff', soft = (on) ? '#0d0a12' : Mix(Color, '#ffffff', 0.45)
    const Write = (value, ty, size, color) => { ctx.textAlign = 'left'; ctx.fillStyle = color; for (let s = size; s >= 14; s--) { ctx.font = `700 ${s}px ${P.FONT}`; if (ctx.measureText(value).width <= maxW) break } ctx.fillText(value, tx, ty) }
    Write((vi) ? info.nameVi : info.name, y + 38 * k, Math.round(29 * Math.min(k * 1.1, 1)), ink)
    Write(Game.Times([mod]), y + 67 * k, Math.round(25 * Math.min(k * 1.1, 1)), soft)
    ctx.restore()
}

// 1,234,567 as it is, from 10 million on short: 34.01M, 1.23B (cut, never rounded up to a score nobody has)
const ShortNum = (n) => (n < 1e7) ? P.Num(n) : (n < 1e9) ? `${(Math.floor(n / 1e4) / 100).toFixed(2)}M` : `${(Math.floor(n / 1e7) / 100).toFixed(2)}B`

// Pure renderer: the mods picked for a new game. As high as its longest column (+ the easy mods under the columns), at most MAX_H: a higher
// picture gets narrower on PC, so the rows are less high instead
const MAX_H = 712, HEAD = 46
async function RenderModSelect({ mods, best = 0, vi = false, Game = Game2048 }) {
    const Columns = Game.Kinds.filter(k => !k.Band), Band = Game.Kinds.find(k => k.Band), rows = Math.max(...Columns.map(k => k.Mods.length)), rest = TOP + 54 + ((Band) ? HEAD : 0), more = (Band) ? Math.ceil(Band.Mods.length / 3) : 0
    const row = Math.min(ROW, Math.floor((MAX_H - rest) / (rows + more))), H = rest + row * (rows + more)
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

    const State = (mod) => (mods.includes(mod)) ? 'on' : (Game.Fits([...mods, mod])) ? 'free' : 'no', Title = (kind, x, y) => P.text(ctx, ((vi) ? kind.vi : kind.en).toUpperCase(), x + 6, y, { size: 27, weight: 'italic 700', color: kind.Color, line: 5 })
    Columns.forEach((kind, c) => {
        const x = M + c * (COL + GAP)
        Title(kind, x, TOP - 14)
        kind.Mods.forEach((mod, r) => drawMod(ctx, Game, mod, x, TOP + r * row, row - 10, State(mod), vi))
    })
    if (Band) {
        const y = TOP + rows * row + HEAD, tw = Title(Band, M, y - 12)
        P.text(ctx, vi ? 'không lên bảng xếp hạng, không tính ấn' : 'no leaderboard, no stamps', M + tw + 24, y - 12, { size: 22, color: P.GREY })
        Band.Mods.forEach((mod, c) => drawMod(ctx, Game, mod, M + c % 3 * (COL + GAP), y + Math.floor(c / 3) * row, row - 10, State(mod), vi))
    }
    P.text(ctx, `${Game.Title}  ·  Yurizono Seia`, W - M, H - 24, { size: 20, color: '#fb8bff', align: 'right' })
    if (Object.keys(Game.Mods).some(mod => !mods.includes(mod) && !Game.Fits([...mods, mod]))) P.text(ctx, vi ? 'Mờ = không ghép được với mod đang chọn' : 'Faint = doesn\'t fit with the picked mods', M + 6, H - 24, { size: 22, color: P.GREY })
    return P.Encode(canvas)
}

/*
The 2 pictures of /minigames (owner, v2.14.0; they took the place of a big table with every pair), one under the other:
1. every mod: badge, name, multiplier, what it does
2. which ones can't be played together: a row per mod that has any, the badges + names of the others behind it, and the ones that go with
   everything in the last row. Read from Game.Fits, so it's always what the game really allows
*/
const MX = 44, RIGHT = P.SCREEN_W - MX
const NameOf = (Game, mod, vi) => (vi) ? Game.Mods[mod].nameVi : Game.Mods[mod].name
function ChartHead(ctx, Game, title, lines) {
    const tw = P.text(ctx, Game.Title, RIGHT, 82, { size: 40, color: P.GOLD, align: 'right', line: 6 })
    P.text(ctx, title, MX, 86, { size: 60, weight: 'italic 700', line: 7, maxW: RIGHT - MX - tw - 40 })
    lines.forEach((text, i) => P.text(ctx, text, MX + 2, 130 + i * 36, { size: 29, color: P.GREY, maxW: RIGHT - MX }))
    P.text(ctx, `${Game.Title}  ·  Yurizono Seia`, RIGHT, P.SCREEN_H - 24, { size: 26, color: '#fb8bff', align: 'right' })
    return 150 + (lines.length - 1) * 36
}
// A text in lines of at most `w`
function Lines(ctx, text, size, w) {
    ctx.font = `700 ${size}px ${P.FONT}`
    return text.split(' ').reduce((lines, word) => {
        const longer = `${lines.at(-1)} ${word}`.trim()
        if (ctx.measureText(longer).width <= w) lines[lines.length - 1] = longer
        else lines.push(word)
        return lines
    }, [''])
}

async function RenderModInfo({ vi = false, Game = Game2048 }) {
    const { canvas, ctx } = await P.NewPicture(P.SCREEN_W, P.SCREEN_H), GAP_X = 20, w = (RIGHT - MX - GAP_X) / 2
    const top = ChartHead(ctx, Game, vi ? 'CÁC MOD' : 'THE MODS', [Game.Limit(vi) + (vi ? '. Ván có mod dễ (hệ số dưới 1) không lên bảng xếp hạng, không tính ấn' : '. Games with an easy mod (below x1): no leaderboard, no stamps')])
    //2 columns, a kind stays together: the next one goes where there's less
    const columns = [[], []]
    for (const kind of Game.Kinds) (columns[0].length <= columns[1].length ? columns[0] : columns[1]).push(...kind.Mods.map(mod => ({ mod, Color: kind.Color })))
    const row = Math.min((P.SCREEN_H - top - 62) / Math.max(...columns.map(c => c.length)), 124), h = row - 8, bw = Math.min((h - 14) / BADGE, 104), size = Math.min(31, Math.round(h * 0.37)), small = Math.min(27, Math.round(h * 0.3))
    columns.forEach((list, c) => list.forEach(({ mod, Color }, r) => {
        const x = MX + c * (w + GAP_X), y = top + r * row, tx = x + bw + 38, info = Game.Mods[mod]
        ctx.fillStyle = '#181a24'
        ctx.fillRect(x, y, w, h)
        ctx.fillStyle = Color
        ctx.fillRect(x, y, 9, h)
        drawBadge(ctx, mod, x + 22, y + (h - bw * BADGE) / 2, bw, Color)
        //One line when it fits a bit smaller, else two
        const Fit = (s) => Lines(ctx, (vi) ? info.infoVi : info.info, s, x + w - 14 - tx)
        let text = small
        while (text > small * 0.84 && Fit(text).length > 1) text--
        if (Fit(text).length > 1) text = small
        const lines = Fit(text), total = size + lines.length * text * 1.14, y0 = y + (h - total) / 2 + size * 0.84
        const nw = P.number(ctx, Game.Times([mod]), x + w - 16, y0, { size, color: (info.Easy) ? '#7fe3ad' : '#ff9dfb', align: 'right' })
        P.text(ctx, NameOf(Game, mod, vi), tx, y0, { size, color: P.Bright(Color, 0.6), maxW: x + w - 30 - nw - tx })
        lines.forEach((line, i) => P.text(ctx, line, tx, y0 + (i + 1) * text * 1.14, { size: text, color: '#d5d8e4', line: 3, maxW: x + w - 14 - tx }))
    }))
    return P.Encode(canvas)
}

async function RenderModChart({ vi = false, Game = Game2048 }) {
    const { canvas, ctx } = await P.NewPicture(P.SCREEN_W, P.SCREEN_H), LABEL = 356, more = Game.More?.(vi)
    const all = Game.Kinds.flatMap(kind => kind.Mods.map(mod => ({ mod, Color: kind.Color }))), list = all.map(a => ({ ...a, not: all.filter(b => b.mod !== a.mod && !Game.Fits([a.mod, b.mod])) }))
    const some = list.filter(a => a.not.length), free = list.filter(a => !a.not.length)
    const top = ChartHead(ctx, Game, vi ? 'KHÔNG ĐI ĐƯỢC VỚI NHAU' : 'NOT COMPATIBLE WITH', (more) ? [more] : [vi ? 'Cặp nào không có ở đây thì ghép được' : 'Any pair that isn\'t listed can be played'])
    const row = Math.min((P.SCREEN_H - top - 62) / (some.length + ((free.length) ? 1 : 0)), 86), bw = Math.min((row - 10) / BADGE, 92), big = Math.min(31, Math.round(row * 0.55))

    //Badge + name, one mod after the other, all of them as big as they fit
    const Chips = (mods, x, mid) => {
        const Width = (s) => { ctx.font = `700 ${s}px ${P.FONT}`; return mods.reduce((n, { mod }) => n + bw * s / big * 0.86 + 10 + ctx.measureText(NameOf(Game, mod, vi)).width + 26, -26) }
        let size = big
        while (size > 18 && Width(size) > RIGHT - x - 14) size--
        const b = bw * size / big * 0.86
        for (const { mod, Color } of mods) {
            drawBadge(ctx, mod, x, mid - b * BADGE / 2, b, Color)
            x += b + 10
            x += P.text(ctx, NameOf(Game, mod, vi), x, mid + size * 0.36, { size, color: P.Bright(Color, 0.6) }) + 26
        }
    }
    const Ground = (r, color) => {
        const y = top + r * row
        ctx.fillStyle = (r % 2) ? '#0e0f15' : '#181a24'
        ctx.fillRect(MX, y, RIGHT - MX, row)
        ctx.fillStyle = color
        ctx.fillRect(MX, y, 9, row)
        return y + row / 2
    }
    some.forEach(({ mod, Color, not }, r) => {
        const mid = Ground(r, Color), cross = big * 0.3, x = MX + LABEL + 6
        drawBadge(ctx, mod, MX + 20, mid - bw * BADGE / 2, bw, Color)
        P.text(ctx, NameOf(Game, mod, vi), MX + bw + 32, mid + big * 0.36, { size: big, color: P.Bright(Color, 0.6), maxW: LABEL - bw - 52 })
        ctx.save()
        ctx.lineWidth = 6
        ctx.strokeStyle = '#ff5a4d'
        ctx.beginPath()
        ctx.moveTo(x - cross, mid - cross)
        ctx.lineTo(x + cross, mid + cross)
        ctx.moveTo(x + cross, mid - cross)
        ctx.lineTo(x - cross, mid + cross)
        ctx.stroke()
        ctx.restore()
        Chips(not, MX + LABEL + 32, mid)
    })
    if (free.length) {
        const mid = Ground(some.length, P.GREY)
        P.text(ctx, vi ? 'Đi được với mọi mod:' : 'Go with every mod:', MX + 22, mid + big * 0.36, { size: big, maxW: LABEL - 24 })
        Chips(free, MX + LABEL + 32, mid)
    }
    return P.Encode(canvas)
}
// Always the same pictures until the next start: drawn once per game + language. -> [[attachment, image reference], ...]
const Charts = new Map()
async function ModChartImages({ vi, Game = Game2048 }) {
    const key = `${Game.Title}-${vi}`
    if (!Charts.has(key)) Charts.set(key, [await RenderModInfo({ vi, Game }), await RenderModChart({ vi, Game })])
    return Charts.get(key).map((buffer, i) => {
        const file = ['mods.jpg', 'mods-not-together.jpg'][i]
        return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
    })
}

async function ModSelectImage(state) {
    const file = 'mods-2048.jpg'
    return [new AttachmentBuilder(await RenderModSelect(state), { name: file }), `attachment://${file}`]
}

module.exports = { drawBadge, BADGE, RenderModSelect, ModSelectImage, RenderModInfo, RenderModChart, ModChartImages }
