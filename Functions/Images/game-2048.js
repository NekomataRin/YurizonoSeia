const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { TileOf } = require('../../Assets/Game-2048/colors')
const Modes = require('../Fun/Game-2048/2048-Modes')

/*
The picture of /game-2048 (v2.2.0), drawn again after every move: the board on the left, the numbers on the right.
- same shape as P.SCREEN_W x SCREEN_H but smaller (PC shows it at 50%, a phone at about 1 pixel per pixel): quick to draw + send
- newest tile = white corners, merged tiles = white frame, swapped tiles = dashed frame: a picture has no animation
- hidden board: every cell that isn't shown looks the same, with or without a tile (Game2048.View decides what is shown)
*/
const W = 1100, H = 700, M = 28, BOARD = H - M * 2, GAP = 12, CELL = (BOARD - GAP * 5) / 4
const RX = M + BOARD + 26, RW = W - M - RX

// '#rrggbb' over the dark tile ground
function Tint(hex, fill) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), Mix = (v, dark) => Math.round(dark + (v - dark) * fill)
    return `rgb(${Mix(r, 14)}, ${Mix(g, 15)}, ${Mix(b, 20)})`
}
// A cell with its top right + bottom left corners cut, i = how far inside
const Shape = (ctx, x, y, i, s = CELL, cut = 22) => P.polygon(ctx, [[x + i, y + i], [x + s - cut - i * 0.4, y + i], [x + s - i, y + cut + i * 0.4], [x + s - i, y + s - i], [x + cut + i * 0.4, y + s - i], [x + i, y + s - cut - i * 0.4]])

function drawCell(ctx, x, y, { value, added, merged, swapped }) {
    const s = CELL, Fill = (i, color) => { Shape(ctx, x, y, i); ctx.fillStyle = color; ctx.fill() }
    if (value === 0) return Fill(0, '#12131a')
    if (value === null) {
        Fill(0, '#232634')
        return P.text(ctx, '?', x + s / 2, y + s / 2 + 22, { size: 62, color: '#3f4358', align: 'center', line: 0.01 })
    }
    const tile = TileOf(value)
    Fill(0, tile.Color)
    if (merged) Fill(6, '#ffffff')
    Fill((merged) ? 10 : 6, Tint(tile.Color, tile.Fill))
    if (swapped) {
        ctx.save()
        Shape(ctx, x, y, 14)
        ctx.setLineDash([12, 9])
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.restore()
    }
    if (added && !swapped) {
        ctx.fillStyle = '#ffffff'
        for (const [cx, cy, d] of [[x + 14, y + 14, 1], [x + s - 14, y + s - 14, -1]]) {
            P.polygon(ctx, [[cx, cy], [cx + 26 * d, cy], [cx, cy + 26 * d]])
            ctx.fill()
        }
    }
    const size = [0, 84, 78, 62, 50, 41, 35][String(value).length] ?? 30
    P.number(ctx, value, x + s / 2, y + s / 2 + size * 0.36, { size, color: P.Bright(tile.Color, 0.4), align: 'center', line: 8 })
}

// Panel with a small label on top and a number under it, note = small green number on the right
function drawNumber(ctx, x, y, w, h, label, value, { color = '#ffffff', size = 50, frame = null, note = '' } = {}) {
    P.panel(ctx, x, y, w, h, frame, 16)
    P.text(ctx, label, x + 20, y + 35, { size: 24, color: P.GREY, maxW: w - 40 })
    const nw = (note) ? P.number(ctx, note, x + w - 18, y + h - 20, { size: 32, min: 20, color: '#5fe08a', align: 'right', maxW: w * 0.4 }) + 14 : 0
    P.number(ctx, value, x + 20, y + h - 18, { size, min: 20, color, maxW: w - 38 - nw, line: 6 })
}

// The last panel: how the game stopped, else the countdowns of the mode, else the undo
const Ends = {
    saved: { vi: ['ĐÃ LƯU', 'Chơi tiếp lúc nào cũng được'], en: ['SAVED', 'Go on whenever you like'], Color: '#4a9df2' },
    lost: { vi: ['HẾT NƯỚC ĐI', 'Ván này đã xong'], en: ['NO MOVES LEFT', 'This game is over'], Color: '#ff5a4d' },
    ended: { vi: ['ĐÃ KẾT THÚC', 'Sensei dừng ván này'], en: ['GAME ENDED', 'You ended this game'], Color: '#ff5a4d' }
}
function StatusLines({ turnsIn, swapIn, visible, undo, moves }, vi) {
    const Moves = (n) => vi ? `${n} nước` : `${n} move${(n === 1) ? '' : 's'}`, lines = []
    if (turnsIn) lines.push((visible) ? [vi ? 'Bàn cờ ẩn sau' : 'Board hides in', Moves(turnsIn), P.GREY] : [vi ? 'Hiện lại sau' : 'Board is back in', Moves(turnsIn), P.GOLD])
    if (swapIn) lines.push([vi ? 'Đổi chỗ sau' : 'Tiles swap in', Moves(swapIn), (swapIn === 1) ? '#ff8a5c' : P.GREY])
    if (!lines.length) lines.push(['Undo', (undo) ? (vi ? 'còn 1 lần' : 'ready') : (moves) ? (vi ? 'đã dùng' : 'used') : (vi ? 'chưa có' : 'not yet'), (undo) ? '#5fe08a' : P.GREY])
    return lines
}

// Pure renderer. view = Game2048.View(), best = best score of the player in this mode, end = null / 'saved' / 'lost' / 'ended'
async function RenderGame2048({ view, best = 0, end = null, vi = false }) {
    const { canvas, ctx } = await P.NewPicture(W, H), mode = Modes[view.mode], End = Ends[end], record = view.score > best && view.score > 0, right = RX + RW

    P.panel(ctx, M, M, BOARD, BOARD, End?.Color ?? null, 26)
    view.cells.forEach((row, r) => row.forEach((cell, c) => drawCell(ctx, M + GAP + c * (CELL + GAP), M + GAP + r * (CELL + GAP), cell)))

    const tw = P.number(ctx, '2048', RX, 92, { size: 78, color: P.GOLD, line: 8 })
    P.text(ctx, mode.name, right, (vi) ? 62 : 80, { size: 34, align: 'right', maxW: RW - tw - 16 })
    if (vi) P.text(ctx, mode.nameVi, right, 94, { size: 23, color: P.GREY, align: 'right', maxW: RW - tw - 16 })

    drawNumber(ctx, RX, 118, RW, 136, vi ? 'Điểm' : 'Score', P.Num(view.score), { size: 66, note: (view.gained) ? `+${P.Num(view.gained)}` : '' })
    drawNumber(ctx, RX, 266, RW, 112, (record) ? (vi ? 'Kỷ lục mới!' : 'New best!') : (vi ? 'Kỷ lục' : 'Best'), P.Num(Math.max(best, view.score)), { color: P.GOLD, size: 48, frame: (record) ? P.GOLD : null })
    const half = (RW - 12) / 2
    drawNumber(ctx, RX, 390, half, 112, vi ? 'Số nước' : 'Moves', P.Num(view.moves), { size: 44 })
    drawNumber(ctx, RX + half + 12, 390, half, 112, vi ? 'Ô lớn nhất' : 'Best tile', view.tile ?? '?', { size: 44, color: (view.tile) ? P.Bright(TileOf(view.tile).Color, 0.4) : P.GREY })

    P.panel(ctx, RX, 514, RW, 112, End?.Color ?? null, 16)
    if (End) {
        const [title, line] = End[(vi) ? 'vi' : 'en']
        P.text(ctx, title, RX + RW / 2, 566, { size: 38, color: P.Bright(End.Color, 0.45), align: 'center', maxW: RW - 36, line: 5 })
        P.text(ctx, line, RX + RW / 2, 602, { size: 24, color: P.GREY, align: 'center', maxW: RW - 36 })
    } else StatusLines(view, vi).forEach(([label, value, color], i, { length }) => {
        const y = 580 + (i - (length - 1) / 2) * 42, vw = P.text(ctx, value, right - 20, y, { size: 29, color, align: 'right' })
        P.text(ctx, label, RX + 20, y, { size: 27, color: P.GREY, maxW: RW - 56 - vw })
    })
    P.text(ctx, 'Game 2048  ·  Yurizono Seia', right, 662, { size: 22, color: '#fb8bff', align: 'right' })
    return canvas.encode('webp', 92)
}

// -> [attachment, image reference]
async function Game2048Image(state) {
    const file = 'game-2048.webp'
    return [new AttachmentBuilder(await RenderGame2048(state), { name: file }), `attachment://${file}`]
}

module.exports = { Game2048Image, RenderGame2048 }
