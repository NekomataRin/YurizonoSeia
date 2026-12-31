const P = require('./panels')
const { GetCanvas } = require('../getFont')
const { TileOf } = require('../../Assets/Game-2048/colors')
const { Mods } = require('../Fun/Game-2048/2048-Mods')

/*
The cells of /game-2048 (v2.3.0). What a mod does to a tile is a material laid over it, never an icon stuck on it (owner):
- bomb: its frame is a fuse that burns down with the moves / seconds left, the tile cracks and glows hotter and hotter
- frozen: a block of cracked ice around it, stone: a real rock, hidden: an empty cell with a white outline
The materials are made by the code itself (noise + cracks), once, the first time they're needed: no picture files
*/
const S = 146, CUT = 22

// Same numbers every time: the materials look the same after every start
const Random = (seed) => () => (seed = seed * 16807 % 2147483647) / 2147483647
function Noise(seed) {
    const next = Random(seed), grid = Array.from({ length: 4096 }, next), At = (x, y) => grid[((y & 63) << 6) | (x & 63)]
    const Smooth = (t) => t * t * (3 - 2 * t), One = (x, y) => {
        const ix = Math.floor(x), iy = Math.floor(y), fx = Smooth(x - ix), fy = Smooth(y - iy)
        return (At(ix, iy) * (1 - fx) + At(ix + 1, iy) * fx) * (1 - fy) + (At(ix, iy + 1) * (1 - fx) + At(ix + 1, iy + 1) * fx) * fy
    }
    return (x, y) => One(x, y) * 0.53 + One(x * 2.1, y * 2.1) * 0.27 + One(x * 4.3, y * 4.3) * 0.13 + One(x * 9, y * 9) * 0.07
}
// Cracks: cells around random points. -> { edge: distance to the nearest crack, id: which piece }
function Cracks(seed, n) {
    const next = Random(seed), points = Array.from({ length: n }, () => [next() * S, next() * S])
    return (x, y) => {
        let a = Infinity, b = Infinity, id = 0
        points.forEach(([px, py], i) => {
            const d = Math.hypot(px - x, py - y)
            if (d < a) { b = a; a = d; id = i } else if (d < b) b = d
        })
        return { edge: b - a, id }
    }
}
// Distance to the border of a cell (its cut corners too)
const Inside = (x, y) => Math.min(x, y, S - x, S - y, (S - x + y - CUT) * Math.SQRT1_2, (x + S - y - CUT) * Math.SQRT1_2)
const Clamp = (v) => Math.min(Math.max(v, 0), 1)

// Crisper + 25% more contrast (owner's wish): every pixel is pushed away from the average of the ones around it
function Sharpen(data) {
    const old = data.slice(), At = (x, y, c) => old[(Math.min(Math.max(y, 0), S - 1) * S + Math.min(Math.max(x, 0), S - 1)) * 4 + c]
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let c = 0; c < 4; c++) {
        const v = At(x, y, c), around = (At(x - 1, y, c) + At(x + 1, y, c) + At(x, y - 1, c) + At(x, y + 1, c)) / 4, sharp = v + (v - around) * 0.9
        data[(y * S + x) * 4 + c] = Math.round(Math.min(Math.max((c < 3) ? (sharp - 128) * 1.25 + 128 : sharp, 0), 255))
    }
}

// A material: Pixel(x, y) -> [r, g, b, alpha 0 - 1]
const Made = new Map()
function Material(name, Make) {
    if (!Made.has(name)) {
        const canvas = GetCanvas().createCanvas(S, S), ctx = canvas.getContext('2d'), img = ctx.createImageData(S, S), Pixel = Make()
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
            const [r, g, b, a = 1] = Pixel(x, y), i = (y * S + x) * 4
            img.data.set([r, g, b, a * 255].map(v => Math.round(Math.min(Math.max(v, 0), 255))), i)
        }
        Sharpen(img.data)
        ctx.putImageData(img, 0, 0)
        Made.set(name, canvas)
    }
    return Made.get(name)
}

// Light from the top left
const Rock = () => Material('rock', () => {
    const noise = Noise(7), cracks = Cracks(23, 9), Bend = (x, y) => [x + (noise(x / 17, y / 17) - 0.5) * 34, y + (noise(x / 17 + 9, y / 17 + 5) - 0.5) * 34]
    const Height = (x, y) => noise(x / 30, y / 30) * 1.1 + noise(x / 7 + 20, y / 7) * 0.32 + Clamp(cracks(...Bend(x, y)).edge / 7) * 0.5 + Clamp(Inside(x, y) / 11) * 1.5
    return (x, y) => {
        const dx = Height(x + 1, y) - Height(x - 1, y), dy = Height(x, y + 1) - Height(x, y - 1), light = Clamp(0.42 + dx * 1.7 + dy * 2), tone = 0.82 + noise(x / 46 + 3, y / 46) * 0.36
        return [40 + 140 * light, 43 + 142 * light, 52 + 150 * light].map(v => v * tone)
    }
})
const Ice = () => Material('ice', () => {
    const noise = Noise(31), cracks = Cracks(5, 13), small = Cracks(77, 34), shade = Array.from({ length: 13 }, Random(99))
    return (x, y) => {
        const { edge, id } = cracks(x, y), fine = small(x + noise(x / 20, y / 20) * 12, y).edge, frost = Clamp(1 - (Inside(x, y) + 2 + (noise(x / 11, y / 11) - 0.5) * 30) / 24)
        //Clear blue in the middle, frost only along the border, thin cracks: the tile under it still has to be read
        const line = Clamp(1 - edge / 1.9) * 0.8, vein = Clamp(1 - fine / 1.2) * 0.22, white = Clamp(shade[id] * 0.16 + frost * 0.62 + line + vein)
        return [62 + 185 * white, 158 + 92 * white, 226 + 29 * white, Clamp(0.4 + shade[id] * 0.22 + frost * 0.45 + line * 0.4 + vein)]
    }
})
const Embers = () => Material('embers', () => {
    const noise = Noise(12), cracks = Cracks(41, 11)
    return (x, y) => {
        const { edge } = cracks(x + (noise(x / 15, y / 15) - 0.5) * 30, y + (noise(x / 15 + 7, y / 15 + 3) - 0.5) * 30), hot = Clamp(1 - edge / 2.2), glow = Math.exp(-edge / 6.5)
        return [255, 70 + 170 * hot + 40 * glow, 20 + 130 * hot, Clamp(hot * 0.95 + glow * 0.5) * Clamp(0.35 + noise(x / 26, y / 26) * 1.1)]
    }
})
// Fine grain + brushed lines of every tile, so a flat colour looks like a surface
const Grain = () => Material('grain', () => {
    const noise = Noise(3)
    return (x, y) => { const v = noise((x + y) / 90, (x - y) / 2.4) * 0.6 + noise(x / 2.2, y / 2.2) * 0.4; return (v > 0.5) ? [255, 255, 255, (v - 0.5) * 0.34] : [0, 0, 0, (0.5 - v) * 0.5] }
})

// '#rrggbb' over the dark tile ground
function Tint(hex, fill) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), Mix = (v, dark) => Math.round(dark + (v - dark) * fill)
    return `rgb(${Mix(r, 14)}, ${Mix(g, 15)}, ${Mix(b, 20)})`
}
// Outline of a cell with its top right + bottom left corners cut, i = how far inside
const Outline = (i) => [[i, i], [S - CUT - i * 0.4, i], [S - i, CUT + i * 0.4], [S - i, S - i], [CUT + i * 0.4, S - i], [i, S - CUT - i * 0.4]]
const Shape = (ctx, i) => P.polygon(ctx, Outline(i))
function Fill(ctx, i, color) {
    Shape(ctx, i)
    ctx.fillStyle = color
    ctx.fill()
}
function Inlay(ctx, i, Draw) {
    ctx.save()
    Shape(ctx, i)
    ctx.clip()
    Draw()
    ctx.restore()
}
function Shadow(ctx, from, to, ...colors) {
    const fade = ctx.createLinearGradient(0, from, 0, to)
    colors.forEach((c, i) => fade.addColorStop(i / (colors.length - 1), c))
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, S, S)
}

// The frame of a bomb: a fuse around the tile, `burnt` (0 - 1) of it is ash, a spark where it burns
function drawFuse(ctx, burnt) {
    const ring = Outline(5), sides = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]).map(([a, b]) => ({ a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) })), all = sides.reduce((n, s) => n + s.l, 0)
    const At = (d) => { for (const { a, b, l } of sides) { if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l } return ring[0] }
    const Part = (from, to, width, color, dash = []) => {
        ctx.beginPath()
        for (let d = from; d < to; d += 3) ctx.lineTo(...At(d))
        ctx.lineTo(...At(to))
        ctx.setLineDash(dash)
        ctx.lineWidth = width
        ctx.strokeStyle = color
        ctx.stroke()
    }
    const now = all * Clamp(burnt)
    ctx.save()
    ctx.lineJoin = 'round'
    if (now > 1) {
        Part(0, now, 9, '#1c1413')
        Part(0, now, 4, 'rgba(255, 96, 32, 0.55)', [3, 9])
    }
    Part(now, all, 11, '#4a3120')
    Part(now, all, 8, '#c99a5e')
    Part(now, all, 8, '#80552f', [4, 6])
    const [x, y] = At(now), glow = ctx.createRadialGradient(x, y, 0, x, y, 30)
    glow.addColorStop(0, 'rgba(255, 255, 235, 1)')
    glow.addColorStop(0.22, 'rgba(255, 214, 92, 0.95)')
    glow.addColorStop(0.5, 'rgba(255, 110, 30, 0.45)')
    glow.addColorStop(1, 'rgba(255, 70, 10, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 30, y - 30, 60, 60)
    ctx.setLineDash([])
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(255, 240, 180, 0.95)'
    ctx.lineWidth = 2.4
    for (let k = 0; k < 8; k++) {
        const t = k * Math.PI / 4 + 0.3, long = (k % 2) ? 13 : 20
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(t) * 6, y + Math.sin(t) * 6)
        ctx.lineTo(x + Math.cos(t) * long, y + Math.sin(t) * long)
        ctx.stroke()
    }
    ctx.restore()
}

/*
Moves left on a tile, never a loose number next to its value (owner: a 5 next to a 16 is read as a tile):
- ice: one bar per move (5 at most), a melted one is dark
- bomb: a dark tag in the corner with a small number of another font, red for the last 3 moves
*/
function drawIceBars(ctx, left, all) {
    const w = 17, gap = 5, x = (S - all * w - (all - 1) * gap) / 2
    for (let i = 0; i < all; i++) {
        P.polygon(ctx, [[x + i * (w + gap) + 3, S - 27], [x + i * (w + gap) + w + 3, S - 27], [x + i * (w + gap) + w - 3, S - 14], [x + i * (w + gap) - 3, S - 14]])
        ctx.fillStyle = (i < left) ? '#ffffff' : 'rgba(6, 22, 38, 0.55)'
        ctx.fill()
        ctx.lineWidth = 2.5
        ctx.strokeStyle = '#0a1a28'
        ctx.stroke()
    }
}
function drawTag(ctx, left) {
    const hot = left <= 3, w = (left > 9) ? 48 : 36, h = 40, r = S - 10
    P.polygon(ctx, [[r - w - 12, r], [r - w, r - h], [r, r - h], [r, r]])
    ctx.fillStyle = (hot) ? '#e3261b' : '#0b0b10'
    ctx.fill()
    ctx.lineWidth = 2.5
    ctx.strokeStyle = (hot) ? '#ffffff' : '#ff9d4a'
    ctx.stroke()
    P.text(ctx, left, r - w / 2 - 2, r - 9, { size: 31, color: (hot) ? '#ffffff' : '#ffb366', align: 'center', line: 0.01 })
}

/*
One cell at x, y. cell = a cell of Game2048.View(): value null = hidden (swapped = only where it happened), bomb = moves left of `of` (0 = a real clock: `burnt` says how far)
*/
const Dashes = (ctx) => {
    ctx.save()
    Shape(ctx, 14)
    ctx.setLineDash([12, 9])
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.restore()
}
function drawCell(ctx, x, y, { value, stone, added, merged, swapped, frozen, bomb, of }, burnt = 0) {
    ctx.save()
    ctx.translate(x, y)
    const Done = () => ctx.restore()
    if (stone) {
        Inlay(ctx, 0, () => ctx.drawImage(Rock(), 0, 0))
        return Done()
    }
    if (value === 0 || value === null) {
        Fill(ctx, 0, '#101118')
        Inlay(ctx, 0, () => Shadow(ctx, 0, S, 'rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0)', 'rgba(255, 255, 255, 0.025)'))
        if (value === null) {
            Shape(ctx, 3)
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'
            ctx.lineWidth = 3
            ctx.stroke()
            if (swapped) Dashes(ctx)
        }
        return Done()
    }

    const tile = TileOf(value), armed = bomb !== undefined, heat = (armed) ? ((of) ? 1 - bomb / of : burnt) : 0
    if (!armed) Fill(ctx, 0, tile.Color)
    if (merged && !armed) Fill(ctx, 6, '#ffffff')
    Fill(ctx, (armed) ? 4 : (merged) ? 10 : 6, Tint(tile.Color, tile.Fill))
    Inlay(ctx, (merged || armed) ? 10 : 6, () => {
        Shadow(ctx, 0, S, 'rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.02)', 'rgba(0, 0, 0, 0.3)')
        ctx.drawImage(Grain(), 0, 0)
        if (armed) {
            const red = ctx.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S * 0.75)
            red.addColorStop(0, `rgba(255, 60, 10, ${0.05 + heat * 0.25})`)
            red.addColorStop(1, `rgba(255, 48, 8, ${0.35 + heat * 0.5})`)
            ctx.fillStyle = red
            ctx.fillRect(0, 0, S, S)
            ctx.globalCompositeOperation = 'lighter'
            ctx.globalAlpha = 0.35 + heat * 0.65
            ctx.drawImage(Embers(), 0, 0)
        }
    })
    if (swapped) Dashes(ctx)
    if (added && !swapped) {
        ctx.fillStyle = '#ffffff'
        for (const [cx, cy, d] of [[15, 15, 1], [S - 15, S - 15, -1]]) {
            //The moves of a bomb / the ice stand at the bottom
            if (d < 0 && (armed || frozen)) continue
            P.polygon(ctx, [[cx, cy], [cx + 24 * d, cy], [cx, cy + 24 * d]])
            ctx.fill()
        }
    }
    if (frozen) {
        Inlay(ctx, 0, () => ctx.drawImage(Ice(), 0, 0))
        Shape(ctx, 2)
        ctx.strokeStyle = '#d8f4ff'
        ctx.lineWidth = 4
        ctx.stroke()
    }
    const size = [0, 84, 78, 62, 50, 41, 35][String(value).length] ?? 30
    P.number(ctx, value, S / 2, S / 2 + size * 0.36 - ((armed || frozen) ? 11 : 0), { size, color: P.Bright(tile.Color, 0.4), align: 'center', line: 9 })
    if (armed) drawFuse(ctx, heat)
    if (frozen) drawIceBars(ctx, frozen, Math.max(Mods.frozen.For, frozen))
    if (bomb) drawTag(ctx, bomb)
    Done()
}

module.exports = { drawCell, CELL: S }
