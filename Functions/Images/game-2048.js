const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { TileOf } = require('../../Assets/Game-2048/colors')
const { Mods, Points, Times } = require('../Fun/Game-2048/2048-Mods')
const { drawCell, CELL } = require('./tiles-2048')
const { drawBadge } = require('./mods-2048')

/*
The picture of /game-2048 (v2.2.0), drawn again after every move: the board on the left, the numbers on the right.
- same shape as P.SCREEN_W x SCREEN_H but smaller (PC shows it at 50%, a phone at about 1 pixel per pixel): quick to draw + send
- newest tile = white corners, merged tiles = white frame, swapped tiles = dashed frame: a picture has no animation. The materials of the
  mods (bomb, ice, stone, hidden) are in tiles-2048.js, the badges of the mods in mods-2048.js
- hidden board: every cell that isn't shown looks the same, with or without a tile (Game2048.View decides what is shown)
*/
const W = 1100, H = 700, M = 28, BOARD = H - M * 2, GAP = 12
const RX = M + BOARD + 26, RW = W - M - RX
const BOMB = '#ff5a36', ICE = '#9fe6ff'

// Panel with a small label on top and a number under it, note = small green number on the right
function drawNumber(ctx, x, y, w, h, label, value, { color = '#ffffff', size = 50, frame = null, note = '' } = {}) {
    P.panel(ctx, x, y, w, h, frame, 16)
    P.text(ctx, label, x + 20, y + 32, { size: 24, color: P.GREY, maxW: w - 40 })
    const nw = (note) ? P.number(ctx, note, x + w - 18, y + h - 18, { size: 32, min: 20, color: '#5fe08a', align: 'right', maxW: w * 0.4 }) + 14 : 0
    P.number(ctx, value, x + 20, y + h - 15, { size, min: 20, color, maxW: w - 38 - nw, line: 6 })
}

// The last panel: how the game stopped, else the countdowns of the mods, else the undo
const Ends = {
    saved: { vi: ['ĐÃ LƯU', 'Chơi tiếp lúc nào cũng được'], en: ['SAVED', 'Go on whenever you like'], Color: '#4a9df2' },
    full: { vi: ['HẾT NƯỚC ĐI', 'Ván này đã xong'], en: ['NO MOVES LEFT', 'This game is over'], Color: '#ff5a4d' },
    bomb: { vi: ['BÙM!', 'Bom nổ, ván này đã xong'], en: ['BOOM!', 'The bomb went off'], Color: BOMB },
    time: { vi: ['HẾT GIỜ', 'Ván này đã xong'], en: ['TIME IS UP', 'This game is over'], Color: '#ff5a4d' },
    moves: { vi: ['HẾT LƯỢT', 'Chưa kịp ra ô {goal}'], en: ['OVER THE LIMIT', 'No tile {goal} in time'], Color: '#ff5a4d' },
    ended: { vi: ['ĐÃ KẾT THÚC', 'Sensei dừng ván này'], en: ['GAME ENDED', 'You ended this game'], Color: '#ff5a4d' }
}
// 83.4s -> "1:24"
const MinSec = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
function StatusLines(view, vi) {
    const { turnsIn, visible, undo, moves, clock, fuse, bombs, bonus, ice } = view, Line = (v, e) => (vi) ? v : e, lines = [], [bomb] = bombs, unseen = bombs.filter(b => !b.shown).map(b => b.at)
    const InMoves = (n) => Line(`${n} nước`, `${n} move${(n === 1) ? '' : 's'}`), Soon = (n, now = 1) => (n <= now) ? '#ff8a5c' : P.GREY
    if (clock !== null) lines.push([(bonus) ? Line(`Còn lại (+${bonus}s)`, `Time left (+${bonus}s)`) : Line('Còn lại', 'Time left'), MinSec(clock), (clock < 30000) ? BOMB : P.GOLD])
    if (view.limit) lines.push([Line(`Ra ô ${view.limit.goal} trong`, `Tile ${view.limit.goal} within`), InMoves(view.limit.left), (view.limit.left <= 10) ? BOMB : P.GOLD])
    if (bomb) lines.push([(!unseen.length) ? Line('Bom nổ sau', 'It blows in') : Line(`Bom ở ô ${unseen.join(', ')}, nổ sau`, `Bomb in ${unseen.join(', ')}, blows in`), (fuse !== null) ? MinSec(fuse) : (bombs.length > 1) ? Line(`${bombs.map(b => b.left).join(' và ')} nước`, `${bombs.map(b => b.left).join(' and ')} moves`) : InMoves(bomb.left), BOMB])
    else if (fuse !== null) lines.push([Line('Bom kế tiếp sau', 'Next bomb in'), MinSec(fuse), P.GREY])
    else if (view.bombIn) lines.push([Line('Bom kế tiếp sau', 'Next bomb in'), InMoves(view.bombIn), Soon(view.bombIn, 2)])
    if (turnsIn) lines.push((visible) ? [Line('Bàn cờ ẩn sau', 'Board hides in'), InMoves(turnsIn), P.GREY] : [Line('Hiện lại sau', 'Board is back in'), InMoves(turnsIn), P.GOLD])
    if (view.swapIn) lines.push([Line('Đổi chỗ sau', 'Tiles swap in'), InMoves(view.swapIn), Soon(view.swapIn)])
    if (view.keysIn) lines.push([Line('Tráo phím sau', 'Buttons mix in'), InMoves(view.keysIn), Soon(view.keysIn)])
    if (view.rotateIn) lines.push([Line('Xoay bàn sau', 'Board turns in'), InMoves(view.rotateIn), Soon(view.rotateIn)])
    if (view.stoneIn) lines.push([Line('Đá lăn sau', 'Rock rolls in'), InMoves(view.stoneIn), Soon(view.stoneIn)])
    if (ice) lines.push([(ice.shown) ? Line('Tan băng sau', 'Ice melts in') : Line(`Ô ${ice.at} tan băng sau`, `Cell ${ice.at} melts in`), InMoves(ice.left), ICE])
    else if (view.freezeIn) lines.push([Line('Đóng băng sau', 'Next ice in'), InMoves(view.freezeIn), Soon(view.freezeIn)])
    if (view.rescues !== null) lines.push([Line('Cứu nguy', 'Second wind'), Line(`còn ${view.rescues} lần`, `${view.rescues} left`), (view.rescues) ? '#5fe08a' : BOMB])
    if (view.broomIn) lines.push([Line('Chổi quét sau', 'Broom in'), InMoves(view.broomIn), Soon(view.broomIn)])
    if (lines.length < 5) lines.push(['Undo', (undo) ? (view.undoLeft > 1 || view.mods.includes('rewind')) ? Line(`còn ${view.undoLeft} lần`, `${view.undoLeft} left`) : Line('còn 1 lần', 'ready') : (view.limit?.left === 1) ? Line('khoá: còn 1 nước', 'locked: 1 move left') : (view.locked) ? Line('khoá: vừa ra bom', 'locked: new bomb') : (moves) ? Line('đã dùng', 'used') : Line('chưa có', 'not yet'), (undo) ? '#5fe08a' : P.GREY])
    return lines
}

// Pure renderer. view = Game2048.View(), best = best score of the player with these mods (raw), end = null or a key of Ends
async function RenderGame2048({ view, best = 0, end = null, vi = false }) {
    const { canvas, ctx } = await P.NewPicture(W, H), End = Ends[end], record = view.score > best && view.score > 0, right = RX + RW
    const burnt = (view.fuse === null) ? 0 : 1 - view.fuse / (Mods['bomb-true'].Seconds * 1000)

    P.panel(ctx, M, M, BOARD, BOARD, End?.Color ?? null, 26)
    view.cells.forEach((row, r) => row.forEach((cell, c) => drawCell(ctx, M + GAP + c * (CELL + GAP), M + GAP + r * (CELL + GAP), cell, burnt)))

    //Title + multiplier, the badges of the mods under it (their names are in the title of the message)
    const tw = P.number(ctx, '2048', RX, 84, { size: 70, color: P.GOLD, line: 8 }), bw = 84
    if (view.mods.length) P.number(ctx, Times(view.mods), right, 82, { size: 56, color: '#ff9dfb', align: 'right', maxW: RW - tw - 16, line: 7 })
    else P.text(ctx, vi ? 'Không mod' : 'No mod', right, 124, { size: 24, color: P.GREY, align: 'right' })
    view.mods.forEach((mod, i) => drawBadge(ctx, mod, right - (view.mods.length - i) * (bw + 8) + 6, 97, bw))

    drawNumber(ctx, RX, 160, RW, 106, vi ? 'Điểm' : 'Score', P.Num(view.points), { size: 58, note: (view.gained) ? `+${P.Num(view.gained)}` : '' })
    drawNumber(ctx, RX, 276, RW, 88, (record) ? (vi ? 'Kỷ lục mới!' : 'New best!') : (vi ? 'Kỷ lục' : 'Best'), P.Num(Math.max(Points(best, view.mods), view.points)), { color: P.GOLD, size: 40, frame: (record) ? P.GOLD : null })
    const w = (RW - 12) / 2
    drawNumber(ctx, RX, 374, w, 88, vi ? 'Số nước' : 'Moves', (view.limit) ? `${view.limit.spent} / ${view.limit.all}` : P.Num(view.moves), { size: 40 })
    drawNumber(ctx, RX + w + 12, 374, w, 88, vi ? 'Ô lớn nhất' : 'Best tile', view.tile ?? '?', { size: 40, color: (view.tile) ? P.Bright(TileOf(view.tile).Color, 0.4) : P.GREY })

    const SY = 472, SH = 172
    P.panel(ctx, RX, SY, RW, SH, End?.Color ?? null, 16)
    if (End) {
        const [title, line] = End[(vi) ? 'vi' : 'en']
        P.text(ctx, title, RX + RW / 2, SY + 86, { size: 42, color: P.Bright(End.Color, 0.45), align: 'center', maxW: RW - 36, line: 5 })
        P.text(ctx, line.replace('{goal}', view.limit?.goal), RX + RW / 2, SY + 126, { size: 25, color: P.GREY, align: 'center', maxW: RW - 36 })
    } else {
        const lines = StatusLines(view, vi), step = Math.min(42, (SH - 14) / lines.length), size = Math.min(28, step - 4)
        lines.forEach(([label, value, color], i) => {
            const y = SY + SH / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * step, vw = P.text(ctx, value, right - 20, y, { size, color, align: 'right', maxW: RW * 0.62 })
            P.text(ctx, label, RX + 20, y, { size: size - 1, min: 15, color: P.GREY, maxW: RW - 56 - vw })
        })
    }
    P.text(ctx, 'Game 2048  ·  Yurizono Seia', right, 670, { size: 20, color: '#fb8bff', align: 'right' })
    //JPEG: WebP took 4 times as long as everything else here together, too much for a phone after every move
    return P.Encode(canvas)
}

// -> [attachment, image reference]
async function Game2048Image(state) {
    const file = 'game-2048.jpg'
    return [new AttachmentBuilder(await RenderGame2048(state), { name: file }), `attachment://${file}`]
}

module.exports = { Game2048Image, RenderGame2048 }
