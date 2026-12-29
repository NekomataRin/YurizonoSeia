const { BRUSH, GetCanvas } = require('../getFont')

/*
The name plate that hangs in the top left corner of every /omikuji card (owner's rule: the same frame, place and width on all of them,
letters from top to bottom, never in the middle of the picture). Only its material belongs to the place:
sand = sandstone, mist = silk scroll, board = old wood + gold, bamboo, curtain = indigo cloth, tanzaku = paper strip, stone = cracked, embers
under it, snow = midnight lacquer (Yukizora Rin). Also the red seal of the fortune: its shape goes with the same material.
■ in a name is drawn as a solid block (a hidden character).
*/
const SIZE = 60, CENTER = 104, TOP = 58      // size of a letter, middle and top of the plate in the picture (1152 x 896)

// Always the same "random" marks for the same card
const Random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

function BoxOf(name) {
    const w = SIZE * 1.72, h = SIZE * 1.08 * [...name].length + SIZE * 0.7
    return { x: CENTER - w / 2, y: TOP, w, h }
}

const Shadow = (ctx, color, blur, x = 0, y = 0) => Object.assign(ctx, { shadowColor: color, shadowBlur: blur, shadowOffsetX: x, shadowOffsetY: y })
const NoShadow = (ctx) => Shadow(ctx, 'transparent', 0)

function Line(ctx, color, width, ...points) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.stroke()
}

// The 2 cords the plate hangs on
function Cords(ctx, b, dark, light) {
    for (const x of [b.x + 18, b.x + b.w - 18]) {
        Line(ctx, dark, 7, [x, 0], [x, b.y + 5])
        Line(ctx, light, 3.4, [x, 0], [x, b.y + 5])
    }
}

// Ground of the plate: one colour, or a gradient from the first to the last one
function Ground(ctx, b, colors, shadow = 'rgba(8, 4, 14, 0.7)') {
    const fade = ctx.createLinearGradient(0, b.y, 0, b.y + b.h)
    colors.forEach((c, i) => fade.addColorStop((colors.length > 1) ? i / (colors.length - 1) : 0, c))
    Shadow(ctx, shadow, 15, 4, 7)
    ctx.fillStyle = fade
    ctx.fillRect(b.x, b.y, b.w, b.h)
    NoShadow(ctx)
}

// Marks of the material, kept inside of the plate
function Inside(ctx, b, draw) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(b.x, b.y, b.w, b.h)
    ctx.clip()
    draw()
    ctx.restore()
}

// Light rim (so that the plate never sinks into the picture), dark edge, inner frame
function Frame(ctx, b, edge, inner, width = 5) {
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.78)'
    ctx.lineWidth = 2.2
    ctx.strokeRect(b.x - 3.6, b.y - 3.6, b.w + 7.2, b.h + 7.2)
    ctx.strokeStyle = edge
    ctx.lineWidth = width
    ctx.strokeRect(b.x, b.y, b.w, b.h)
    ctx.strokeStyle = inner
    ctx.lineWidth = 3
    ctx.strokeRect(b.x + 9, b.y + 9, b.w - 18, b.h - 18)
}

// Wooden rod across the plate
function Rod(ctx, b, y, color, edge) {
    ctx.fillStyle = color
    ctx.strokeStyle = edge
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(b.x - 11, y, b.w + 22, 13, 6)
    ctx.fill()
    ctx.stroke()
}

function Letters(ctx, name, color, before = null) {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${SIZE}px ${BRUSH}`
    ;[...name].forEach((letter, i) => {
        const y = TOP + SIZE * 0.35 + (i + 0.5) * SIZE * 1.08
        if (letter === '■') {
            ctx.save()
            ctx.globalAlpha = 0.62
            ctx.fillStyle = color
            ctx.fillRect(CENTER - SIZE * 0.4, y - SIZE * 0.4, SIZE * 0.8, SIZE * 0.8)
            ctx.restore()
            return
        }
        if (before) before(letter, y)
        ctx.fillStyle = color
        ctx.fillText(letter, CENTER, y)
    })
}

const Plates = {
    sand(ctx, name, b) {
        const random = Random(5)
        Cords(ctx, b, '#3a2212', '#d8ae6a')
        Ground(ctx, b, ['#f0cd8c', '#d9a45c'])
        Inside(ctx, b, () => {
            for (let i = 0; i < 150; i++) {
                ctx.fillStyle = (i % 2) ? 'rgba(140, 86, 38, 0.35)' : 'rgba(255, 240, 200, 0.5)'
                ctx.fillRect(b.x + random() * b.w, b.y + random() * b.h, 1 + random() * 2.4, 1 + random() * 2.4)
            }
            const left = b.y + b.h * 0.72, right = b.y + b.h * 0.2, edge = b.x + b.w
            Line(ctx, 'rgba(120, 70, 30, 0.5)', 2, [b.x, left], [b.x + 16, left - 8], [b.x + 24, left + 4], [b.x + 38, left - 2])
            Line(ctx, 'rgba(120, 70, 30, 0.5)', 2, [edge, right], [edge - 14, right + 9], [edge - 18, right + 22])
        })
        Frame(ctx, b, '#4a2812', '#8a5526')
        // Letters cut into the stone: a light edge below them
        Letters(ctx, name, '#4e2810', (letter, y) => {
            ctx.fillStyle = 'rgba(255, 240, 205, 0.85)'
            ctx.fillText(letter, CENTER + 2, y + 2.4)
        })
    },

    mist(ctx, name, b) {
        Cords(ctx, b, '#1c3a3a', '#cfe6df')
        Ground(ctx, b, ['#f6fbf6', '#dcece6'])
        Inside(ctx, b, () => {
            for (const [height, alpha] of [[0.16, 0.5], [0.42, 0.42], [0.7, 0.55], [0.92, 0.6]]) {
                ctx.fillStyle = `rgba(150, 196, 190, ${alpha})`
                for (const [x, r] of [[-30, 26], [4, 20], [32, 24]]) {
                    ctx.beginPath()
                    ctx.ellipse(CENTER + x, b.y + b.h * height, r * 1.5, r * 0.42, 0, 0, Math.PI * 2)
                    ctx.fill()
                }
            }
        })
        Frame(ctx, b, '#173434', '#4f918a')
        for (const y of [b.y - 7, b.y + b.h - 6]) Rod(ctx, b, y, '#5b3a26', '#1c100c')
        Letters(ctx, name, '#174b48')
    },

    board(ctx, name, b) {
        const random = Random(9)
        Cords(ctx, b, '#2a1712', '#b98a55')
        Ground(ctx, b, ['#46261e', '#321915'])
        Inside(ctx, b, () => {
            ctx.strokeStyle = 'rgba(130, 78, 54, 0.55)'
            ctx.lineWidth = 2
            for (let i = 0; i < 9; i++) {
                const x = b.x + 8 + random() * (b.w - 16)
                ctx.beginPath()
                ctx.moveTo(x, b.y)
                ctx.quadraticCurveTo(x + (random() - 0.5) * 14, b.y + b.h / 2, x + (random() - 0.5) * 8, b.y + b.h)
                ctx.stroke()
            }
        })
        Frame(ctx, b, '#170a0a', '#d6a24a')
        Shadow(ctx, 'rgba(0, 0, 0, 0.8)', 4, 2, 3)
        Letters(ctx, name, '#ffd983')
        NoShadow(ctx)
    },

    bamboo(ctx, name, b) {
        const stems = 4, w = b.w / stems
        Cords(ctx, b, '#3a0c12', '#d8323e')
        Ground(ctx, b, ['#c98a42'], 'rgba(0, 8, 12, 0.75)')
        for (let i = 0; i < stems; i++) {
            const x = b.x + i * w, knot = b.y + b.h * (0.28 + (i % 2) * 0.36), round = ctx.createLinearGradient(x, 0, x + w, 0)
            round.addColorStop(0, '#b9762f')
            round.addColorStop(0.4, '#f2cd90')
            round.addColorStop(1, '#c4853f')
            ctx.fillStyle = round
            ctx.fillRect(x, b.y, w, b.h)
            ctx.strokeStyle = 'rgba(92, 48, 18, 0.8)'
            ctx.lineWidth = 2
            ctx.strokeRect(x, b.y, w, b.h)
            Line(ctx, 'rgba(92, 48, 18, 0.8)', 2, [x, knot], [x + w, knot])
        }
        Frame(ctx, b, '#2c1510', '#7a3f1a')
        for (const y of [b.y + 5, b.y + b.h - 5]) {
            Line(ctx, '#3a0c12', 8, [b.x - 3, y], [b.x + b.w + 3, y])
            Line(ctx, '#d8323e', 4.4, [b.x - 3, y], [b.x + b.w + 3, y])
        }
        Letters(ctx, name, '#31130c')
    },

    curtain(ctx, name, b) {
        Cords(ctx, b, '#20120d', '#c9a06a')
        Ground(ctx, b, ['#234a90', '#183468'])
        Inside(ctx, b, () => {
            // Two rows of waves at the hem, a fold on the right
            ctx.strokeStyle = 'rgba(214, 234, 255, 0.4)'
            ctx.lineWidth = 2
            for (let row = 0; row < 2; row++) for (let i = -1; i < 5; i++) for (const r of [18, 11, 5]) {
                ctx.beginPath()
                ctx.arc(b.x + i * 36 + row * 18, b.y + b.h + 5 - row * 10, r, Math.PI, 0)
                ctx.stroke()
            }
            ctx.fillStyle = 'rgba(8, 20, 50, 0.22)'
            ctx.fillRect(b.x + b.w * 0.78, b.y, b.w * 0.22, b.h)
        })
        Frame(ctx, b, '#0b1836', '#a9cdf5')
        Rod(ctx, b, b.y - 7, '#6b4026', '#20120d')
        Letters(ctx, name, '#f7fbff')
    },

    tanzaku(ctx, name, b) {
        const random = Random(4)
        Cords(ctx, b, '#5a1020', '#e0506a')
        Ground(ctx, b, ['#fdf3e6'])
        Inside(ctx, b, () => {
            // Pink and golden clouds in the corners
            ctx.globalAlpha = 0.72
            for (const [u, v, r, color] of [[0, 0.03, 40, '#f6bcd0'], [1, 0.98, 48, '#f6bcd0'], [1, 0.12, 28, '#e9c87a'], [0, 0.88, 32, '#e9c87a']]) {
                ctx.fillStyle = color
                ctx.beginPath()
                for (const [dx, dy, k] of [[0, 0, 1], [0.9, 0.2, 0.6], [-0.9, 0.2, 0.6]]) {
                    const x = b.x + b.w * u + dx * r, y = b.y + b.h * v + dy * r
                    ctx.moveTo(x + r * k, y)
                    ctx.arc(x, y, r * k, 0, Math.PI * 2)
                }
                ctx.fill()
            }
        })
        Frame(ctx, b, '#5a3a2a', '#c9963c', 4)
        Letters(ctx, name, '#1d1220')
        // A few petals on and around it
        for (let i = 0; i < 7; i++) {
            ctx.save()
            ctx.translate(CENTER + (random() - 0.5) * b.w * 1.5, b.y + random() * b.h * 1.08)
            ctx.rotate(random() * 6)
            ctx.fillStyle = (i % 2) ? '#f8a9c6' : '#ffd3e2'
            ctx.beginPath()
            ctx.moveTo(0, 8)
            ctx.bezierCurveTo(-10, 0, -6, -10, 0, -5)
            ctx.bezierCurveTo(6, -10, 10, 0, 0, 8)
            ctx.fill()
            ctx.restore()
        }
    },

    stone(ctx, name, b) {
        const dust = Random(13)
        Cords(ctx, b, '#120e16', '#6f6a7c')
        Ground(ctx, b, ['#5d5969', '#393544'], 'rgba(255, 70, 30, 0.55)')
        Inside(ctx, b, () => {
            // The same cracks twice: a wide glow, then the ember in it
            for (const [width, color] of [[8, 'rgba(255, 66, 28, 0.5)'], [2.6, '#ffb870']]) {
                const random = Random(13)
                for (let i = 0; i < 6; i++) {
                    const way = (i % 2) ? -1 : 1, points = [[b.x + ((i % 2) ? b.w : 0), b.y + random() * b.h]]
                    for (let k = 0; k < 4; k++) points.push([points[k][0] + way * (5 + random() * 13), points[k][1] + (random() - 0.4) * 30])
                    Line(ctx, color, width, ...points)
                }
            }
            ctx.fillStyle = 'rgba(20, 16, 26, 0.4)'
            for (let i = 0; i < 40; i++) ctx.fillRect(b.x + dust() * b.w, b.y + dust() * b.h, 2 + dust() * 3, 1.6)
        })
        Frame(ctx, b, '#17131c', '#b0673f')
        Shadow(ctx, 'rgba(255, 80, 30, 0.95)', 14)
        Letters(ctx, name, '#ffd7a8')
        NoShadow(ctx)
    },

    snow(ctx, name, b) {
        const random = Random(21)
        Cords(ctx, b, '#0a1430', '#cfe8ff')
        Ground(ctx, b, ['#1b3a78', '#0d1c44'], 'rgba(90, 180, 255, 0.75)')
        Inside(ctx, b, () => {
            for (let i = 0; i < 44; i++) {
                ctx.fillStyle = `rgba(230, 246, 255, ${0.2 + random() * 0.6})`
                ctx.beginPath()
                ctx.arc(b.x + random() * b.w, b.y + random() * b.h, 0.8 + random() * 2, 0, Math.PI * 2)
                ctx.fill()
            }
        })
        Frame(ctx, b, '#0a1026', '#dff1ff')
        // A snowflake in every corner
        for (const x of [b.x + 9, b.x + b.w - 9]) for (const y of [b.y + 9, b.y + b.h - 9]) for (let k = 0; k < 3; k++) {
            const dx = 8 * Math.cos(k * Math.PI / 3), dy = 8 * Math.sin(k * Math.PI / 3)
            Line(ctx, '#ffffff', 2, [x - dx, y - dy], [x + dx, y + dy])
        }
        Shadow(ctx, 'rgba(120, 205, 255, 0.95)', 16)
        for (let i = 0; i < 2; i++) Letters(ctx, name, '#f4fbff')
        NoShadow(ctx)
    }
}

// name = kanji, plate = key of Plates
function drawPlate(ctx, name, plate) {
    ctx.save()
    ctx.lineJoin = ctx.lineCap = 'round'
    Plates[plate](ctx, name, BoxOf(name))
    ctx.restore()
}

// Seal shapes in a box of 100 x 100
const Seals = {
    sand: 'M 50 0 L 100 50 L 50 100 L 0 50 Z',
    mist: 'M 50 0 A 50 50 0 1 1 49.9 0 Z',
    board: 'M 4 0 L 96 0 L 100 4 L 100 96 L 96 100 L 4 100 L 0 96 L 0 4 Z',
    bamboo: 'M 26 0 L 74 0 Q 86 0 86 12 L 86 88 Q 86 100 74 100 L 26 100 Q 14 100 14 88 L 14 12 Q 14 0 26 0 Z',
    curtain: 'M 30 0 L 70 0 L 100 30 L 100 70 L 70 100 L 30 100 L 0 70 L 0 30 Z',
    tanzaku: 'M 50 12 C 58 -8 88 0 84 28 C 106 30 108 62 84 68 C 86 96 58 104 50 86 C 42 104 14 96 16 68 C -8 62 -6 30 16 28 C 12 0 42 -8 50 12 Z',
    stone: 'M 0 6 L 38 0 L 52 10 L 60 0 L 100 4 L 96 44 L 100 60 L 92 100 L 56 96 L 44 100 L 4 94 L 8 58 L 0 40 Z',
    snow: 'M 50 0 L 93 25 L 93 75 L 50 100 L 7 75 L 7 25 Z'
}

// Red seal with the fortune (1 - 3 kanji from top to bottom) in a box of `size`
function drawSeal(ctx, x, y, size, fortune, plate) {
    const { Path2D } = GetCanvas(), shape = new Path2D(Seals[plate]), kanji = [...fortune]
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 100, size / 100)
    ctx.fillStyle = '#c62f38'
    ctx.fill(shape)
    ctx.save()
    ctx.translate(6, 6)
    ctx.scale(0.88, 0.88)
    ctx.strokeStyle = '#ffe9dc'
    ctx.lineWidth = 2.6
    ctx.stroke(shape)
    ctx.restore()
    // The diamond is narrow at the top and bottom: smaller letters
    const font = [54, (plate === 'sand') ? 30 : 37, 27][kanji.length - 1]
    ctx.fillStyle = '#fff6ee'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${font}px ${BRUSH}`
    kanji.forEach((k, i) => ctx.fillText(k, 50, 51 + (i - (kanji.length - 1) / 2) * font * 1.02))
    ctx.restore()
}

module.exports = { drawPlate, drawSeal }
