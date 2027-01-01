/*
Mods of /game-2048 (v2.3.0, owner's idea: like osu!, a game is played with 0 - 4 of them).
- Key: saved in the database, never rename one. No abbreviations anywhere (owner: TB would be read as tiebreaker)
- Multi: score multiplier, small ones like osu!'s (owner, v2.13.0; 1.25 - 3.75 before): Hidden 1.06 as there, the hardest ones a bit above its 1.12.
  A game's multiplier = the product of its mods, rounded to 2 decimals. Saved scores are raw, the multiplier is only applied when shown
- info: the same as desc in one short sentence, for the picture of /minigames
- Easy: makes the game easier (v2.14.0, owner: not only hard ones), Multi below 1 like osu!'s Easy and No Fail. A game with one of them never counts for
  the stamps (owner; Functions/Fun/stamp-book.js ProgressOf) nor for the leaderboard (owner, v2.15.1)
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
        name: 'Rotate', nameVi: 'Xoay vần', Multi: 1.03, Every: 10, Emoji: '<:WHAT:1086172189482549248>',
        info: 'The board turns 90 degrees every 10 moves.', infoVi: 'Cứ 10 nước, cả bàn cờ xoay 90 độ.',
        desc: 'Every 10 moves the whole board turns 90 degrees.', descVi: 'Cứ 10 nước thì cả bàn cờ xoay 90 độ.'
    },
    frozen: {
        name: 'Frozen', nameVi: 'Băng giá', Multi: 1.03, Board: true, Every: 10, For: 5,
        info: 'Every 10 moves a tile freezes, merge to break it.', infoVi: 'Cứ 10 nước, một ô đóng băng, gộp vào là vỡ.',
        desc: 'Every 10 moves a tile freezes for 5 moves and can\'t slide. Push the same number into it to break it.', descVi: 'Cứ 10 nước thì một ô đóng băng 5 nước, không trượt được. Đẩy ô cùng số vào là gộp và vỡ băng.'
    },
    blitz: {
        name: 'Blitz', nameVi: 'Blitz', Multi: 1.06, Timed: true, Start: 90,
        //Seconds added the first time a tile is reached: a share of its value that shrinks (owner's idea), nothing past 2048
        Bonus: { 4: 4, 8: 8, 16: 16, 32: 32, 64: 51, 128: 90, 256: 141, 512: 205, 1024: 256, 2048: 205 },
        info: '90 seconds, every bigger tile adds time.', infoVi: 'Có 90 giây, ra ô lớn hơn thì được cộng giờ.',
        desc: '90 seconds on the clock. Every bigger tile you reach adds time, up to 2048.', descVi: 'Có 90 giây. Lần đầu ra mỗi ô lớn hơn thì được cộng giờ, tới ô 2048 là hết cộng.'
    },
    hidden: {
        name: 'Hidden', nameVi: 'Bàn cờ ẩn', Multi: 1.06,
        info: 'The board hides for 5 moves, then shows for 2.', infoVi: 'Bàn cờ ẩn 5 nước rồi hiện 2 nước.',
        desc: 'After 5 moves the board is hidden: 5 moves hidden, 2 moves shown. New tiles are always shown.', descVi: 'Sau 5 nước thì bàn cờ bị ẩn: ẩn 5 nước, hiện 2 nước. Ô mới sinh thì luôn thấy.'
    },
    controls: {
        //Against playing by muscle memory (owner's idea). Since v2.13.0 the arrows themselves trade places (owner): a button always goes where it points.
        //Before that they lied and had to be tried out
        name: 'Crossed Wires', nameVi: 'Loạn phím', Multi: 1.03, Every: 10,
        info: 'Every 10 moves the 4 arrow buttons trade places.', infoVi: 'Cứ 10 nước, 4 nút mũi tên đổi chỗ cho nhau.',
        desc: 'Every 10 moves the 4 arrow buttons trade places. They still go where they point: look first!', descVi: 'Cứ 10 nước thì 4 nút mũi tên đổi chỗ cho nhau. Nút chỉ đâu thì đi đó, nhớ nhìn rồi hãy bấm!'
    },
    limit: {
        //The fewest moves there can be + Extra %, from tile 256 on (owner's idea: the small ones are too much luck). The bigger the tile, the less room
        //(owner, v2.13.0; 10% for all of them before, 40 - 50 moves too many at 1024). Simulated, a player who knows about it: tile 256 in 33% of the
        //games, each next one in 23% of those. Past 4096 it stays at the last one
        name: 'Move Limit', nameVi: 'Đếm nước', Multi: 1.14, From: 256, Extra: { 256: 10, 512: 6, 1024: 4, 2048: 3, 4096: 2 },
        info: 'Tile 256 within 130 moves, 512 within 249...', infoVi: 'Ô 256 trong 130 nước, 512 trong 249...',
        desc: 'Tile 256 within 130 moves, 512 within 249, 1024 within 489, 2048 within 967... or it\'s over. Close to the fewest possible, closer with every tile. An undo costs a move too.', descVi: 'Ra ô 256 trong 130 nước, 512 trong 249, 1024 trong 489, 2048 trong 967... hết lượt là thua. Sát mức tối thiểu, ô càng lớn càng sát. Bấm Undo cũng tốn thêm 1 nước.'
    },
    gravity: {
        name: 'Gravity', nameVi: 'Trọng lực', Multi: 1.08, Board: true,
        info: 'After every move all tiles fall down.', infoVi: 'Sau mỗi nước, mọi ô rơi xuống đáy.',
        desc: 'After every move all tiles fall down.', descVi: 'Sau mỗi nước, mọi ô đều rơi xuống đáy.'
    },
    twins: {
        name: 'Twins', nameVi: 'Song sinh', Multi: 1.08, Board: true,
        info: 'Every move brings 2 new tiles.', infoVi: 'Mỗi nước mọc 2 ô mới thay vì 1.',
        desc: 'Every move brings 2 new tiles instead of 1.', descVi: 'Mỗi nước mọc 2 ô mới thay vì 1.'
    },
    bomb: {
        //2 at once on any small tile (owner, v2.6.0; it was one on the new tile). Tile 1024 in 4% of the simulated games (23% before)
        name: 'Double Trouble', nameVi: 'Bom đôi', Multi: 1.14, Bomb: true, Every: 10, Least: 5, Ramp: 100, Count: 2, Fuse,
        info: 'Every 10 moves 2 bombs, merge them in time.', infoVi: 'Cứ 10 nước có 2 quả bom, gộp ô đó để gỡ.',
        desc: 'Every 10 moves 2 bombs land on tiles from 2 to 64, later on up to every 5 moves (once both are gone). 10 - 30 moves to merge each, the bigger the longer.', descVi: 'Cứ 10 nước thì 2 quả bom rơi vào hai ô từ 2 tới 64, càng về sau càng dày, tới mỗi 5 nước (gỡ hết mới có lượt mới). Có 10 - 30 nước để gộp mỗi quả, ô càng lớn càng lâu.'
    },
    swap: {
        name: 'Swap', nameVi: 'Đổi chỗ', Multi: 1.1, Board: true, Every: 5,
        info: 'Every 5 moves 2 random tiles swap places.', infoVi: 'Cứ 5 nước, 2 ô ngẫu nhiên đổi chỗ.',
        desc: 'Every 5 moves, 2 random tiles swap places.', descVi: 'Cứ 5 nước thì 2 ô ngẫu nhiên đổi chỗ cho nhau.'
    },
    stone: {
        name: 'Stone', nameVi: 'Đá tảng', Multi: 1.1, Board: true, Every: 10,
        info: 'A rock blocks a cell and rolls on every 10 moves.', infoVi: 'Tảng đá chắn một ô, 10 nước lại lăn đi.',
        desc: 'A rock blocks one cell and rolls to another one every 10 moves.', descVi: 'Một tảng đá chắn mất một ô, cứ 10 nước lại lăn sang chỗ khác.'
    },
    'bomb-random': {
        //Every 30 moves was too easy (owner, v2.6.0): tile 1024 in 2.5% of the simulated games, not 12%
        name: 'Random Bomb', nameVi: 'Bom ngẫu nhiên', Multi: 1.12, Bomb: true, Every: 15, Least: 8, Ramp: 75, Fuse,
        info: 'Every 15 moves a bomb on any tile up to 64.', infoVi: 'Cứ 15 nước có 1 quả bom ở ô bất kỳ tới 64.',
        desc: 'Every 15 moves a bomb lands on any tile from 2 to 64, later on up to every 8 moves. 10 - 30 moves to merge it, the bigger the longer.', descVi: 'Cứ 15 nước thì bom rơi vào một ô bất kỳ từ 2 tới 64, càng về sau càng dày, tới mỗi 8 nước. Có 10 - 30 nước để gộp, ô càng lớn càng lâu.'
    },
    'bomb-true': {
        //30 seconds were too easy (owner, v2.6.0): tile 1024 in 1.1% of the simulated games, not 19%; with 15 a bomb on a 64 can hardly be saved
        name: 'Time Bomb', nameVi: 'Bom hẹn giờ', Multi: 1.16, Bomb: true, Timed: true, Seconds: 20, Least: 5, Ramp: 50,
        info: 'The bombs go off after 20 real seconds.', infoVi: 'Bom nổ sau đúng 20 giây thật.',
        desc: 'A bomb lands on any tile from 2 to 64, 20 real seconds to merge it. The next one comes after 20 seconds, later on after 5.', descVi: 'Bom rơi vào một ô bất kỳ từ 2 tới 64, có đúng 20 giây thật để gộp. Gỡ xong thì 20 giây sau có quả mới, càng về sau càng nhanh, tới 5 giây.'
    },
    //Simulated, the same player: 1.1, 1.9 and 1.3 times the raw score. The multiplier takes that back, so an easy game isn't worth more
    rewind: {
        //Steps = moves that can be undone in a row
        name: 'Rewind', nameVi: 'Quay Ngược', Multi: 0.6, Easy: true, Steps: 5,
        info: 'Undo 5 moves in a row instead of 1.', infoVi: 'Undo được 5 nước liền thay vì 1.',
        desc: 'Undo up to 5 moves in a row instead of 1.', descVi: 'Undo được tới 5 nước liền thay vì 1.'
    },
    rescue: {
        //Times = how often per game, Tiles = how many of the smallest tiles go
        name: 'Second Wind', nameVi: 'Cứu Nguy', Multi: 0.5, Easy: true, Times: 3, Tiles: 4,
        info: 'Stuck or blown up? You are saved 3 times.', infoVi: 'Hết nước đi hay bom nổ thì được cứu 3 lần.',
        desc: 'Stuck, or a bomb goes off? 3 times the 4 smallest tiles (or the bomb) go away and you play on.', descVi: 'Hết nước đi hay bom nổ thì chưa thua: 3 lần được dọn 4 ô nhỏ nhất (hoặc ô có bom) để chơi tiếp.'
    },
    broom: {
        name: 'Broom', nameVi: 'Chổi Quét', Multi: 0.7, Easy: true, Every: 20,
        info: 'Every 20 moves a smallest tile is swept away.', infoVi: 'Cứ 20 nước, một ô nhỏ nhất bị quét đi.',
        desc: 'Every 20 moves one of the smallest tiles is swept off the board.', descVi: 'Cứ 20 nước thì một ô nhỏ nhất bị quét khỏi bàn cờ.'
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
    ['limit', 'twins'],
    //An undo costs a move there, and a tile that is swept away is a wasted one: both would make it harder, not easier
    ['limit', 'rewind'], ['limit', 'broom']
]
// Crossed Wires goes with everything (owner, v2.12.0): it only moves the 4 arrows, not the tiles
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

const Multi = (mods) => Math.round(mods.reduce((n, m) => n * Mods[m].Multi, 1) * 100) / 100
const Points = (score, mods) => Math.round((score || 0) * Multi(mods))
const IsTimed = (mods) => mods.some(m => Mods[m].Timed)
const IsEasy = (mods) => mods.some(m => Mods[m].Easy)

// "Frozen + Stone", "x1.13" (always 2 decimals)
const Names = (mods, vi) => (mods.length) ? mods.map(m => (vi) ? Mods[m].nameVi : Mods[m].name).join(' + ') : (vi) ? 'Không mod' : 'No mod'
const Times = (mods) => `x${Multi(mods).toFixed(2)}`

// Every of a mod after that many moves (Time Bomb: Seconds)
const EveryAt = ({ Every, Seconds, Least, Ramp }, moves) => (Ramp) ? Math.max((Seconds ?? Every) - Math.floor(moves / Ramp), Least) : Every
// Its first turn after that many moves. Only depends on the moves: an undo or a saved game changes nothing
function NextTurn(mod, moves) {
    let at = 0
    while (at <= moves) at += EveryAt(mod, at)
    return at
}

// Move Limit: moves to reach a tile. Every move brings a new one, worth 24/11 on average (10 times a 2, once a 4).
// wide = the 10% for every tile from before v2.13.0 (Game2048.Renew)
function MoveLimit(tile, wide = false) {
    const { Extra } = Mods.limit, percent = (wide) ? 10 : Extra[tile] ?? Math.min(...Object.values(Extra))
    return Math.ceil(tile * 11 / 24 * (100 + percent) / 100)
}

module.exports = { EveryAt, NextTurn, MoveLimit, Mods, Order, BOMB_MAX, MAX, MAX_BLITZ, Sort, KeyOf, ModsOf, Refuse, Multi, Points, IsTimed, IsEasy, Names, Times }
