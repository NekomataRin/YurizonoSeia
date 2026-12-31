/*
Mods of /game-2048 (v2.3.0, owner's idea: like osu!, a game is played with 0 - 4 of them).
- Key: saved in the database, never rename one. No abbreviations anywhere (owner: TB would be read as tiebreaker)
- Multi: score multiplier, steps of 0.25 (scores of 2048 are multiples of 4, so the points stay whole numbers and can be odd: owner's wish,
  for the stamp of 727). A game's multiplier = the product of its mods. Saved scores are raw, the multiplier is only applied when shown
- Board: it changes what happens on the board (at most 2 of them, see Fits)
- Timed: real time, so the game can't be saved. Bomb: only one kind of bomb per game
The multipliers and the pairs that don't fit come from thousands of simulated games: how many reach tile 1024
*/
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
    gravity: {
        name: 'Gravity', nameVi: 'Trọng lực', Multi: 2.25, Board: true,
        desc: 'After every move all tiles fall down.', descVi: 'Sau mỗi nước, mọi ô đều rơi xuống đáy.'
    },
    twins: {
        name: 'Twins', nameVi: 'Song sinh', Multi: 2.25, Board: true,
        desc: 'Every move brings 2 new tiles instead of 1.', descVi: 'Mỗi nước mọc 2 ô mới thay vì 1.'
    },
    bomb: {
        //One every 10 moves was too few (owner, v2.4.0); 8 or 7 hardly change anything, 5 = tile 1024 in 23% of the simulated games, not 37%
        name: 'Time Bomb', nameVi: 'Bom hẹn giờ', Multi: 2.5, Bomb: true, Every: 5, Fuse: () => 10,
        desc: 'Every 5 moves the new tile carries a bomb (one at a time). Merge it within 10 moves, or it\'s gg.', descVi: 'Cứ 5 nước thì ô mới mang theo bom (mỗi lúc một quả). Gộp nó trong 10 nước, không thì gg.'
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
        //Moves to defuse by tile: with 10 for all of them a 64 can't be saved
        name: 'Random Bomb', nameVi: 'Bom ngẫu nhiên', Multi: 2.75, Bomb: true, Every: 30, Fuse: (tile) => ({ 8: 12, 16: 16, 32: 22, 64: 30 })[tile] ?? 10,
        desc: 'Every 30 moves a bomb lands on any tile from 2 to 64. 10 - 30 moves to merge it, the bigger the longer.', descVi: 'Cứ 30 nước thì bom rơi vào một ô bất kỳ từ 2 tới 64. Có 10 - 30 nước để gộp, ô càng lớn càng lâu.'
    },
    'bomb-true': {
        name: 'True Time Bomb', nameVi: 'Bom giờ thật', Multi: 3.25, Bomb: true, Timed: true, Seconds: 30,
        desc: 'Every 30 real seconds a bomb lands on any tile from 2 to 64. 30 seconds to merge it.', descVi: 'Cứ 30 giây thật thì bom rơi vào một ô bất kỳ từ 2 tới 64. Có đúng 30 giây để gộp.'
    }
}
const Order = Object.keys(Mods)
// Biggest tile a random bomb lands on
const BOMB_MAX = 64

// Pairs hardly anybody gets to tile 1024 with (0 - 8% of the simulated games, each of the 2 alone does better). Only new games: a saved one
// or a best score with a pair that was blocked later goes on as before (Stone + Time Bomb, v2.4.0)
const Blocked = [
    ['swap', 'stone'], ['swap', 'gravity'], ['swap', 'twins'], ['swap', 'bomb'], ['swap', 'bomb-random'],
    ['stone', 'gravity'], ['stone', 'twins'], ['stone', 'bomb'], ['stone', 'bomb-random'], ['gravity', 'bomb-random'], ['rotate', 'gravity']
]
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

module.exports = { Mods, Order, BOMB_MAX, MAX, MAX_BLITZ, Sort, KeyOf, ModsOf, Refuse, Multi, Points, IsTimed, Names, Times }
