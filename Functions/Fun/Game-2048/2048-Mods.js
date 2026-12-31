/*
Mods of /game-2048 (v2.3.0, owner's idea: like osu!, a game is played with 0 - 4 of them).
- Key: saved in the database, never rename one. No abbreviations anywhere (owner: TB would be read as tiebreaker)
- Multi: score multiplier, steps of 0.25 (scores of 2048 are multiples of 4, so the points stay whole numbers and can be odd: owner's wish,
  for the stamp of 727). A game's multiplier = the product of its mods. Saved scores are raw, the multiplier is only applied when shown
- Board: it changes what happens on the board (at most 2 of them, see Fits)
- Timed: real time, so the game can't be saved. Bomb: only one kind of bomb per game
The multipliers and the pairs that don't fit come from thousands of simulated games: how many reach tile 1024
The names of 2 bombs changed in v2.6.0 (owner), their keys can't: 'bomb' = Double Trouble (was Time Bomb), 'bomb-true' = Time Bomb (was True Time Bomb)
- Every: moves between two turns. Least + Ramp (bombs, owner, v2.6.0: the longer the game, the more bombs) = one move less every `Ramp` moves,
  down to `Least`; Time Bomb: the same with the seconds until the next one after a bomb was defused (the time to defuse it stays `Seconds`)
*/
// Moves to defuse a bomb by tile: with 10 for all of them a 64 can't be saved
const Fuse = (tile) => ({ 8: 12, 16: 16, 32: 22, 64: 30 })[tile] ?? 10
const Mods = {
    rotate: {
        name: 'Rotate', nameVi: 'Xoay vần', Multi: 1.25, Every: 10, Emoji: '<:WHAT:1086172189482549248>',
        desc: 'Every 10 moves the whole board turns 90 degrees.', descVi: 'Cứ 10 nước thì cả bàn cờ xoay 90 độ.'
    },
    frozen: {
        name: 'Frozen', nameVi: 'Băng giá', Multi: 1.25, Board: true, Every: 10, For: 5,
        desc: 'Every 10 moves a tile freezes for 5 moves: it can\'t slide or merge.', descVi: 'Cứ 10 nước thì một ô đóng băng 5 nước: không trượt, không gộp.'
    },
    blitz: {
        name: 'Blitz', nameVi: 'Blitz', Multi: 1.75, Timed: true, Start: 90,
        //Seconds added the first time a tile is reached: a share of its value that shrinks (owner's idea), nothing past 2048
        Bonus: { 4: 4, 8: 8, 16: 16, 32: 32, 64: 51, 128: 90, 256: 141, 512: 205, 1024: 256, 2048: 205 },
        desc: '90 seconds on the clock. Every bigger tile you reach adds time, up to 2048.', descVi: 'Có 90 giây. Lần đầu ra mỗi ô lớn hơn thì được cộng giờ, tới ô 2048 là hết cộng.'
    },
    hidden: {
        name: 'Hidden', nameVi: 'Bàn cờ ẩn', Multi: 2,
        desc: 'After 5 moves the board is hidden: 5 moves hidden, 2 moves shown. New tiles are always shown.', descVi: 'Sau 5 nước thì bàn cờ bị ẩn: ẩn 5 nước, hiện 2 nước. Ô mới sinh thì luôn thấy.'
    },
    controls: {
        //Against playing by muscle memory (owner's idea). Simulated: tile 1024 in 24% of the games (69% without), 6% with every 5 moves, 0% without Undo
        name: 'Crossed Wires', nameVi: 'Loạn phím', Multi: 2.5, Every: 10,
        desc: 'Every 10 moves the 4 arrow buttons are secretly mixed up. Find out which one does what.', descVi: 'Cứ 10 nước thì 4 nút mũi tên bị tráo ngầm. Phải tự dò xem nút nào đi hướng nào.'
    },
    limit: {
        //The fewest moves there can be + 10%, from tile 256 on (owner's idea and numbers: the small ones are too much luck). Simulated, a player
        //who knows about it: tile 256 in 30% of the games, 512 in 13%, 1024 in 8%
        name: 'Move Limit', nameVi: 'Đếm nước', Multi: 3, From: 256, Extra: 0.1,
        desc: 'Tile 256 within 130 moves, 512 within 259, 1024 within 517... (fewest possible + 10%), or it\'s over. Undone moves count too.', descVi: 'Ra ô 256 trong 130 nước, 512 trong 259, 1024 trong 517... (tối thiểu + 10%), hết lượt là thua. Nước đã Undo vẫn tính.'
    },
    gravity: {
        name: 'Gravity', nameVi: 'Trọng lực', Multi: 2.25, Board: true,
        desc: 'After every move all tiles fall down.', descVi: 'Sau mỗi nước, mọi ô đều rơi xuống đáy.'
    },
    twins: {
        name: 'Twins', nameVi: 'Song sinh', Multi: 2.25, Board: true,
        desc: 'Every move brings 2 new tiles instead of 1.', descVi: 'Mỗi nước mọc 2 ô mới thay vì 1.'
    },
    bomb: {
        //2 at once on any small tile (owner, v2.6.0; it was one on the new tile). Tile 1024 in 4% of the simulated games (23% before)
        name: 'Double Trouble', nameVi: 'Bom đôi', Multi: 3.25, Bomb: true, Every: 10, Least: 5, Ramp: 100, Count: 2, Fuse,
        desc: 'Every 10 moves 2 bombs land on tiles from 2 to 64, later on up to every 5 moves (once both are gone). 10 - 30 moves to merge each, the bigger the longer.', descVi: 'Cứ 10 nước thì 2 quả bom rơi vào hai ô từ 2 tới 64, càng về sau càng dày, tới mỗi 5 nước (gỡ hết mới có lượt mới). Có 10 - 30 nước để gộp mỗi quả, ô càng lớn càng lâu.'
    },
    swap: {
        name: 'Swap', nameVi: 'Đổi chỗ', Multi: 2.5, Board: true, Every: 5,
        desc: 'Every 5 moves, 2 random tiles swap places.', descVi: 'Cứ 5 nước thì 2 ô ngẫu nhiên đổi chỗ cho nhau.'
    },
    stone: {
        name: 'Stone', nameVi: 'Đá tảng', Multi: 2.75, Board: true, Every: 10,
        desc: 'A rock blocks one cell and rolls to another one every 10 moves.', descVi: 'Một tảng đá chắn mất một ô, cứ 10 nước lại lăn sang chỗ khác.'
    },
    'bomb-random': {
        //Every 30 moves was too easy (owner, v2.6.0): tile 1024 in 2.5% of the simulated games, not 12%
        name: 'Random Bomb', nameVi: 'Bom ngẫu nhiên', Multi: 3, Bomb: true, Every: 15, Least: 8, Ramp: 75, Fuse,
        desc: 'Every 15 moves a bomb lands on any tile from 2 to 64, later on up to every 8 moves. 10 - 30 moves to merge it, the bigger the longer.', descVi: 'Cứ 15 nước thì bom rơi vào một ô bất kỳ từ 2 tới 64, càng về sau càng dày, tới mỗi 8 nước. Có 10 - 30 nước để gộp, ô càng lớn càng lâu.'
    },
    'bomb-true': {
        //30 seconds were too easy (owner, v2.6.0): tile 1024 in 1.1% of the simulated games, not 19%; with 15 a bomb on a 64 can hardly be saved
        name: 'Time Bomb', nameVi: 'Bom hẹn giờ', Multi: 3.75, Bomb: true, Timed: true, Seconds: 20, Least: 5, Ramp: 50,
        desc: 'A bomb lands on any tile from 2 to 64, 20 real seconds to merge it. The next one comes after 20 seconds, later on after 5.', descVi: 'Bom rơi vào một ô bất kỳ từ 2 tới 64, có đúng 20 giây thật để gộp. Gỡ xong thì 20 giây sau có quả mới, càng về sau càng nhanh, tới 5 giây.'
    }
}
const Order = Object.keys(Mods)
// Biggest tile a random bomb lands on
const BOMB_MAX = 64

// Pairs hardly anybody gets to tile 1024 with (0 - 8% of the simulated games, each of the 2 alone does better). Only new games: a saved one
// or a best score with a pair that was blocked later goes on as before (Stone + Double Trouble, v2.4.0)
const Blocked = [
    ['swap', 'stone'], ['swap', 'gravity'], ['swap', 'twins'], ['swap', 'bomb'], ['swap', 'bomb-random'],
    ['stone', 'gravity'], ['stone', 'twins'], ['stone', 'bomb'], ['stone', 'bomb-random'], ['gravity', 'bomb-random'], ['rotate', 'gravity'],
    //2 new tiles per move: the limit would be twice as wide, and with half of it tile 256 is there in time in 1% of the games
    ['limit', 'twins']
]
// Crossed Wires goes with everything (owner, v2.12.0): it only changes what the 4 arrows do, not the board. 0 - 5% get to tile 1024 with the
// hard ones, that's what the multiplier is for
// The only 3 board mods that fit together (every pair of them does)
const Trio = ['frozen', 'gravity', 'twins']
const MAX = 3, MAX_BLITZ = 4

/*
Mods <-> the key of a game in the database: 'default' = none, one mod = its key, several = joined with '+' in the order of the list.
Hidden + Swap keeps the name it had before the mods: 'anomaly'
*/
const Sort = (mods) => Order.filter(m => mods.includes(m))
function KeyOf(mods) {
    const key = Sort(mods).join('+')
    return (key === 'hidden+swap') ? 'anomaly' : key || 'default'
}
// null = a key this version doesn't know (a mod that was taken out, a newer version): never play or save it as something else
function ModsOf(key) {
    if (key === 'default') return []
    const mods = (key === 'anomaly') ? ['hidden', 'swap'] : String(key).split('+')
    return (mods.every(m => Mods[m]) && KeyOf(mods) === key) ? mods : null
}

// Why these mods can't be played together: null = they fit, { pair }, { bombs }, { boards } or { max }
function Refuse(mods) {
    const pair = Blocked.find(p => p.every(m => mods.includes(m)))
    if (pair) return { pair }
    if (mods.filter(m => Mods[m].Bomb).length > 1) return { bombs: true }
    const boards = Sort(mods).filter(m => Mods[m].Board)
    if (boards.length > 2 && boards.join() !== Trio.join()) return { boards: true }
    const max = (mods.includes('blitz')) ? MAX_BLITZ : MAX
    return (mods.length > max) ? { max } : null
}

const Multi = (mods) => Math.round(mods.reduce((n, m) => n * Mods[m].Multi, 1) * 4) / 4
const Points = (score, mods) => Math.round((score || 0) * Multi(mods))
const IsTimed = (mods) => mods.some(m => Mods[m].Timed)

// "Frozen + Stone", "x3.5"
const Names = (mods, vi) => (mods.length) ? mods.map(m => (vi) ? Mods[m].nameVi : Mods[m].name).join(' + ') : (vi) ? 'Không mod' : 'No mod'
const Times = (mods) => `x${Multi(mods)}`

// Every of a mod after that many moves (Time Bomb: Seconds)
const EveryAt = ({ Every, Seconds, Least, Ramp }, moves) => (Ramp) ? Math.max((Seconds ?? Every) - Math.floor(moves / Ramp), Least) : Every
// Its first turn after that many moves. Only depends on the moves: an undo or a saved game changes nothing
function NextTurn(mod, moves) {
    let at = 0
    while (at <= moves) at += EveryAt(mod, at)
    return at
}

// Move Limit: moves to reach a tile. Every move brings a new one, worth 24/11 on average (10 times a 2, once a 4)
const MoveLimit = (tile) => Math.ceil(tile * 11 / 24 * (1 + Mods.limit.Extra))

module.exports = { EveryAt, NextTurn, MoveLimit, Mods, Order, BOMB_MAX, MAX, MAX_BLITZ, Sort, KeyOf, ModsOf, Refuse, Multi, Points, IsTimed, Names, Times }
