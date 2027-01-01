//-- Game 2048: one engine for every mod (2048-Mods.js), one object per game (players never share a board)
const EmojisGame_2048 = require('../../../Assets/Game-2048/game-emojis')
const { Mods, EveryAt, NextTurn, MoveLimit, BOMB_MAX, KeyOf, ModsOf, Points, IsTimed } = require('./2048-Mods')
const Clock = require('../../../Utils/clock')

/*
A cell = null (empty) or an object that carries everything about its tile, so nothing gets lost when it slides, falls, turns or swaps:
{ v: value, added / merged / swapped: what the last move did to it, frozen: moves it stays frozen, bomb: moves left, of: moves it had (both 0
with a real time bomb, the clock counts then) } or { stone: true }.
A state = { cells, score, moves, gained, out: bombs defused so far, keys: which arrow stands where (Crossed Wires), rescued: times Second Wind helped, saved / swept: it (the broom) did
something with this move }
= everything one undo brings back. The clocks aren't in it: an undo gives no time back
*/
const N = 4, EVERY_CELL = Array.from({ length: N * N }, (_, i) => [Math.floor(i / N), i % N])
const Empty = () => Array.from({ length: N }, () => Array(N).fill(null))
const Pick = (list) => list[Math.floor(Math.random() * list.length)]
const Wall = (cell) => cell.stone || cell.frozen > 0

// Cells of each line in the order they slide (index 0 = the wall they move to)
const Range = [0, 1, 2, 3], Back = [3, 2, 1, 0]
const Lines = {
    left: Range.map(r => Range.map(c => [r, c])),
    right: Range.map(r => Back.map(c => [r, c])),
    up: Range.map(c => Range.map(r => [r, c])),
    down: Range.map(c => Back.map(r => [r, c]))
}

// Slides every line to its wall, a tile merges at most once. A stone / frozen tile stays where it is, the others stop at it.
// The same number pushed into a frozen tile merges with it and breaks the ice (owner, v2.14.0)
// merge = false: they only fall. -> { cells, gained }
function Slide(cells, direction, merge = true) {
    const next = Empty()
    let gained = 0
    for (const line of Lines[direction]) {
        let free = 0, open = null         // next free place, place of a tile that can still merge
        line.forEach(([r, c], k) => {
            const cell = cells[r][c], At = (i) => next[line[i][0]][line[i][1]]
            if (!cell) return
            if (Wall(cell)) {
                next[r][c] = cell
                free = k + 1
                open = (cell.stone) ? null : k
            } else if (merge && open !== null && At(open).v === cell.v) {
                //A bomb is gone with its tile
                next[line[open][0]][line[open][1]] = { v: cell.v * 2, merged: true }
                gained += cell.v * 2
                open = null
            } else {
                next[line[free][0]][line[free][1]] = cell
                open = free++
            }
        })
    }
    return { cells: next, gained }
}

// Hidden: shown for the first 5 moves, then 2 moves out of every 7
const Shown = (moves) => moves <= 5 || [4, 5].includes(moves % 7)
// Crossed Wires: the 4 arrows in other places (keys = place of a button -> the arrow that stands there, null = all at home). Each arrow is there
// once, they never all stand at home, and never like before
const Arrows = Object.keys(Lines)
function MixUp(keys) {
    for (;;) {
        const ways = Arrows.map(way => [Math.random(), way]).sort((a, b) => a[0] - b[0]).map(([, way]) => way), Other = (old) => ways.some((way, i) => way !== (old?.[Arrows[i]] ?? Arrows[i]))
        if (Other(null) && Other(keys)) return Object.fromEntries(Arrows.map((place, i) => [place, ways[i]]))
    }
}
const Layout = (cells) => cells.flat().map(cell => (cell) ? (cell.stone ? 'x' : cell.v) : 0).join()

class Game2048 {
    // key = 2048-Mods.js KeyOf(). A key this version doesn't know throws: it must never be played (and scored) as another game
    constructor(key = 'default') {
        this.mods = ModsOf(key)
        if (!this.mods) throw new Error(`Game 2048: unknown mods "${key}"`)
        this.mode = KeyOf(this.mods)
        this.timed = IsTimed(this.mods)

        this.now = { cells: Empty(), score: 0, moves: 0, gained: 0 }
        this.last = null         // the state before the last move, null = nothing to undo
        this.past = []           // Rewind: the states before `last`, newest at the end: { state, early }
        this.locked = false      // the last move can't be undone (it brought a bomb: no second try for a better place)
        this.lost = null         // 'full' = no move left, 'bomb', 'time', 'moves' = the next tile didn't come in time (Move Limit)
        this.ended = false       // ended by the player: it can't be loaded again either
        this.showOnce = false    // hidden: shown until the next move (a loaded game, the last board)
        this.clock = (this.On('blitz')) ? Mods.blitz.Start * 1000 : 0                       // Blitz: ms left
        this.fuse = (this.On('bomb-true')) ? Mods['bomb-true'].Seconds * 1000 : 0           // Time Bomb: ms until this bomb blows / the next one lands
        this.early = 0           // ... ms the next one lands earlier because the last move defused one (an undo gives them back)
        this.bonus = 0           // seconds the last move added to the clock
        this.wide = 0            // Move Limit: the tile that still has its limit from before v2.13.0 (Renew), 0 = none
        this.paid = 0            // ... undos from before it: they cost nothing more
        this.raised = false      // Move Limit: the last move reached the tile, the next one is the goal now

        // For the stamps: undos used (null = unknown, a game saved before v2.0.0), biggest tile so far, moves made until each tile
        // was there the first time (an undone move was made too)
        this.undos = 0
        this.biggest = 0
        this.expAt = 0           // the raw score that gave EXP already (v2.17.0): a saved game that goes on only gives the difference
        this.spentAt = {}
        this.defused = 0         // bombs merged away in this game
        this.feats = {}          // special things that happened (Feat): name -> true, an undo doesn't take them back
    }

    On(mod) {
        return this.mods.includes(mod)
    }
    get score() {
        return this.now.score
    }
    get points() {
        return Points(this.now.score, this.mods)
    }
    get moveCount() {
        return this.now.moves
    }
    get over() {
        return this.lost !== null || this.ended
    }
    get canUndo() {
        return this.last !== null && !this.locked && !this.over && this.movesLeft !== 1
    }

    /*
    Move Limit: the next tile, and the moves left for it. An undone move was made too (else an undo until a 4 comes would beat the limit), and the
    undo itself costs one more (owner, v2.13.0), so it's locked with the last move: an undo never ends the game. A tile that was undone still
    counts as reached, like the time it adds in Blitz
    */
    get goal() {
        return Math.max(Mods.limit.From, this.biggest * 2)
    }
    get spent() {
        return this.now.moves + (this.undos ?? 0) * 2 - this.paid
    }
    LimitOf(tile) {
        return MoveLimit(tile, tile === this.wide)
    }
    get movesLeft() {
        return (this.On('limit')) ? Math.max(this.LimitOf(this.goal) - this.spent, 0) : null
    }
    // A game saved before v2.13.0 goes on with the limits of today (owner). Only when that leaves it nearly nothing (or less), the tile it's on
    // its way to keeps the old limit: nobody opens a game that is already lost
    Renew() {
        this.paid = this.undos ?? 0
        this.wide = (MoveLimit(this.goal) - this.spent <= 10) ? this.goal : 0
    }

    // Moves that can be undone in a row right now
    get undoLeft() {
        return (this.canUndo) ? 1 + this.past.length : 0
    }
    get rescues() {
        return (this.On('rescue')) ? Mods.rescue.Times - (this.now.rescued ?? 0) : null
    }

    Feat(name, happened) {
        if (happened) this.feats[name] = true
    }

    // Places of the cells that pass a test
    Where(Test) {
        return EVERY_CELL.filter(([r, c]) => Test(this.now.cells[r][c]))
    }
    MaxTile() {
        return Math.max(0, ...this.now.cells.flat().map(cell => cell?.v ?? 0))
    }

    CreateGame() {
        if (this.On('stone')) {
            const [r, c] = Pick(EVERY_CELL)
            this.now.cells[r][c] = { stone: true }
        }
        this.AddTile()
        this.AddTile()
        if (this.On('gravity')) this.Fall()
        this.biggest = this.MaxTile()
        return this
    }

    // New tile on a random empty cell: 2 (10/11) or 4 (1/11)
    AddTile() {
        const free = this.Where(cell => !cell)
        if (!free.length) return
        const [r, c] = Pick(free)
        this.now.cells[r][c] = { v: (Math.random() < 1 / 11) ? 4 : 2, added: true }
    }
    Fall() {
        this.now.cells = Slide(this.now.cells, 'down', false).cells
    }

    // What a move in that direction gives: the cells after it, null = nothing would change
    Try(direction) {
        const { cells } = this.now, next = Slide(cells, direction)
        if (this.On('gravity')) next.cells = Slide(next.cells, 'down', false).cells
        return (Layout(next.cells) === Layout(cells)) ? null : next
    }

    // direction: 'up' | 'down' | 'left' | 'right'. Returns false when nothing moved
    Move(direction) {
        const next = (this.over || !Lines[direction]) ? null : this.Try(direction)
        if (!next) return false

        const blind = this.On('hidden') && !this.showOnce && !Shown(this.now.moves), merges = next.cells.flat().filter(cell => cell?.merged && !this.now.cells.some(line => line.includes(cell))).length
        //Bombs that go away with this move = their tiles were merged
        const gone = this.Bombs().filter(cell => !next.cells.some(line => line.includes(cell)))
        //Rewind: further back, but never past a bomb that landed (locked)
        if (this.locked) this.past = []
        else if (this.On('rewind') && this.last) this.past = [...this.past, { state: this.last, early: this.early }].slice(1 - Mods.rewind.Steps)
        this.last = this.now
        //New objects: `last` must stay what was seen. The marks of the move before go away
        const cells = next.cells.map(row => row.map(cell => {
            if (!cell || cell.stone) return cell && { stone: true }
            const { v, merged, frozen, bomb, of } = cell, old = this.last.cells.some(line => line.includes(cell))
            return { v, ...(merged && !old) ? { merged } : {}, ...(frozen) ? { frozen } : {}, ...(bomb !== undefined) ? { bomb, of } : {} }
        }))
        this.now = { cells, score: this.last.score + next.gained, moves: this.last.moves + 1, gained: next.gained, out: (this.last.out ?? 0) + gone.length, ...(this.last.keys) ? { keys: this.last.keys } : {}, ...(this.last.rescued) ? { rescued: this.last.rescued } : {} }
        this.locked = false
        this.showOnce = false

        for (const { v, bomb } of gone) {
            this.defused++
            this.Feat('lastTurn', bomb === 1)
            this.Feat('bomb64', this.On('bomb-random') && v === BOMB_MAX)
            this.Feat('fast', this.On('bomb-true') && this.fuse >= (Mods['bomb-true'].Seconds - 1) * 1000)
        }
        this.early = (gone.length && this.On('bomb-true')) ? Math.max(this.fuse - EveryAt(Mods['bomb-true'], this.now.moves) * 1000, 0) : 0
        this.fuse -= this.early
        this.Feat('avalanche', this.On('gravity') && !this.On('twins') && merges >= 4)
        this.Feat('chain', !this.On('twins') && merges >= 5)

        this.AddTile()
        if (this.On('twins')) this.AddTile()
        this.Feat('twoFours', this.On('twins') && this.now.cells.flat().filter(cell => cell?.added && cell.v === 4).length === 2)
        this.AfterMove()
        this.Grow(blind)
        if (!this.lost && this.movesLeft === 0) this.lost = 'moves'
        if (!this.lost) this.CheckFull()
        return true
    }

    // What the mods do after a move, always in this order
    AfterMove() {
        const { cells, moves } = this.now, Turn = (mod) => this.On(mod) && NextTurn(Mods[mod], moves - 1) === moves
        if (Turn('controls')) this.now.keys = MixUp(this.now.keys)
        if (Turn('broom')) this.Sweep()
        if (Turn('swap')) {
            const [a, b] = this.TwoTiles()
            if (b) {
                const [first, second] = [cells[a[0]][a[1]], cells[b[0]][b[1]]]
                cells[a[0]][a[1]] = { ...second, swapped: true }
                cells[b[0]][b[1]] = { ...first, swapped: true }
                this.Feat('swapBig', Math.max(first.v, second.v) === this.MaxTile() && this.MaxTile() >= 512)
            }
        }
        if (Turn('stone')) {
            const free = this.Where(cell => !cell), [from] = this.Where(cell => cell?.stone)
            if (free.length) {
                const [r, c] = Pick(free)
                cells[r][c] = { stone: true }
                cells[from[0]][from[1]] = null
            }
        }
        if (this.On('frozen')) {
            for (const cell of cells.flat()) if (cell?.frozen && --cell.frozen <= 0) delete cell.frozen
            //Not the tile with the bomb: every bomb can be defused
            if (Turn('frozen')) this.Mark(cell => cell.bomb === undefined, cell => {
                cell.frozen = Mods.frozen.For
                this.Feat('iceBig', cell.v >= 512)
            })
        }
        if (Turn('rotate')) this.now.cells = cells.map((row, r) => row.map((_, c) => cells[N - 1 - c][r]))
        if (this.On('gravity')) this.Fall()

        //Bombs that count moves. The ones on the board first: merged with its last move = saved. New ones only when all of them are gone
        for (const kind of ['bomb', 'bomb-random'].filter(k => this.On(k))) {
            const carriers = this.Bombs(), { Fuse, Count = 1 } = Mods[kind]
            for (const cell of carriers) cell.bomb--
            const blown = carriers.filter(cell => cell.bomb <= 0)
            if (blown.length && !this.Rescue('bomb', blown)) this.lost = 'bomb'
            if (carriers.length || !Turn(kind)) continue
            //Several at once: on tiles that were there before this move, the new one only when there aren't enough of them
            for (let i = 0; i < Count; i++) {
                const Fits = (cell) => cell.bomb === undefined && cell.v <= BOMB_MAX
                if (Count === 1 || !this.PlaceBomb(cell => Fits(cell) && !cell.added, Fuse)) this.PlaceBomb(Fits, Fuse)
            }
        }
    }
    // Broom: one of the smallest tiles goes, not the new one, no ice and no bomb. A nearly empty board is left alone
    Sweep() {
        const tiles = this.now.cells.flat().filter(cell => cell && !Wall(cell) && cell.bomb === undefined && !cell.added)
        if (tiles.length < 4) return
        const least = Math.min(...tiles.map(cell => cell.v))
        this.Take([Pick(tiles.filter(cell => cell.v === least))])
        this.now.swept = true
    }
    // On the board itself, not on a copy: the mods that come after it in the same move already hold this one
    Take(tiles) {
        for (const row of this.now.cells) row.forEach((cell, c) => { if (tiles.includes(cell)) row[c] = null })
    }
    // Second Wind: the game would be over (why = 'full' / 'bomb'), but these tiles go away instead: the bombs, else the smallest ones.
    // -> false without the mod, or when it's used up
    Rescue(why, tiles = this.now.cells.flat().filter(cell => cell?.v && cell.v < this.MaxTile()).sort((a, b) => a.v - b.v).slice(0, Mods.rescue.Tiles)) {
        if (!(this.rescues > 0) || !tiles.length) return false
        this.Take(tiles)
        Object.assign(this.now, { rescued: (this.now.rescued ?? 0) + 1, saved: why })
        if (this.On('gravity')) this.Fall()
        return true
    }
    TwoTiles() {
        const tiles = this.Where(cell => cell && !Wall(cell)), a = Pick(tiles)
        return [a, Pick(tiles.filter(t => t !== a))]
    }
    // Do() with a random tile (no stone, not frozen) that passes the test. -> false when there's none
    Mark(Test, Do) {
        const tiles = this.now.cells.flat().filter(cell => cell && !Wall(cell) && Test(cell))
        if (!tiles.length) return false
        Do(Pick(tiles))
        return true
    }
    Bombs() {
        return this.now.cells.flat().filter(cell => cell?.bomb !== undefined)
    }
    Bomb() {
        return this.Bombs()[0] ?? null
    }
    // -> false when no tile fits
    PlaceBomb(Test = cell => cell.v <= BOMB_MAX, Fuse = () => 0) {
        const placed = this.Mark(Test, cell => { cell.bomb = cell.of = Fuse(cell.v) })
        if (placed) this.locked = true
        return placed
    }

    // A bigger tile than ever before: when it came, and the time it adds in Blitz (an undone tile gives nothing twice)
    // blind = the board was hidden when the move was made
    Grow(blind = false) {
        this.bonus = 0
        const max = this.MaxTile(), grown = max > this.biggest
        this.Feat('turnUp', grown && max >= 256 && this.On('rotate') && this.now.moves % Mods.rotate.Every === 0)
        this.Feat('blind', grown && max >= 512 && blind)
        this.raised = grown && this.On('limit') && max >= Mods.limit.From
        this.Feat('lastMove', this.raised && this.spent === this.LimitOf(max))
        this.Feat('buzzer', grown && max >= 128 && this.On('blitz') && this.clock <= 5000)
        for (let tile = this.biggest * 2; tile <= max && this.biggest; tile *= 2) {
            this.spentAt[tile] = this.now.moves + (this.undos ?? 0)
            if (this.On('blitz')) this.bonus += Mods.blitz.Bonus[tile] ?? 0
        }
        this.biggest = Math.max(this.biggest, max)
        this.clock += this.bonus * 1000
    }

    // No direction changes anything = lost. Only stuck because of the ice: it breaks
    CheckFull() {
        if (Object.keys(Lines).some(direction => this.Try(direction))) return
        const ice = this.now.cells.flat().filter(cell => cell?.frozen)
        for (const cell of ice) delete cell.frozen
        if (ice.length) {
            //Nothing holds it (and what lies on it) up anymore
            if (this.On('gravity')) this.Fall()
            return this.CheckFull()
        }
        if (this.Rescue('full')) return this.CheckFull()
        this.lost = 'full'
        this.Feat('stoneMiddle', [5, 6, 9, 10].some(i => this.now.cells.flat()[i]?.stone))
    }

    /*
    Real time passed (ms, only while the player could see the board: 2048-Play.js). -> true when the board changed.
    Until() = ms until something happens by itself
    */
    Tick(ms) {
        if (!this.timed || this.over || !(ms > 0)) return false
        let changed = false
        //What comes first counts: the clock of Blitz or the bomb
        const dead = this.On('blitz') && this.clock <= ms, time = (dead) ? this.clock : ms
        if (this.On('bomb-true')) {
            this.fuse -= time
            while (this.fuse <= 0 && !this.lost) {
                if (this.Bomb() && this.Rescue('bomb', this.Bombs())) {
                    //Real time: no undo back to the bomb
                    this.locked = true
                    this.fuse += EveryAt(Mods['bomb-true'], this.now.moves) * 1000
                } else if (this.Bomb()) this.lost = 'bomb'
                else {
                    this.PlaceBomb()
                    this.fuse += Mods['bomb-true'].Seconds * 1000
                }
                changed = true
            }
        }
        if (this.On('blitz')) {
            this.clock -= time
            if (dead && !this.lost) this.lost = 'time'
        }
        return changed || dead
    }
    Until() {
        return Math.min((this.On('blitz')) ? this.clock : Infinity, (this.On('bomb-true')) ? this.fuse : Infinity)
    }

    // One undo per move (Rewind: a few in a row): everything is exactly like before it
    Undo() {
        if (!this.canUndo) return false
        const before = this.past.pop()
        this.now = this.last
        this.last = before?.state ?? null
        this.fuse += this.early
        this.early = before?.early ?? 0
        this.bonus = 0
        this.raised = false
        if (this.undos !== null) this.undos++
        this.showOnce = false
        return true
    }

    // game -> what is saved (Database/Fun/game-2048.js), the board is shown once when it's loaded again
    Save() {
        const { mode, now, last, locked, lost, ended, clock, fuse, undos, biggest, spentAt, defused, feats, wide, paid, past, expAt } = this
        return { Shape: 2, mode, now, last, locked, lost, ended, clock, fuse, undos, biggest, spentAt, defused, feats, expAt, ...(this.On('limit')) ? { wide, paid } : {}, ...(this.On('rewind')) ? { past } : {}, timestamp: `${Clock.Now()}` }
    }
    Load(Saved) {
        const Stats = structuredClone((Saved.Shape === 2) ? Saved : FromOld(Saved))
        for (const field of ['now', 'last', 'past', 'locked', 'lost', 'ended', 'clock', 'fuse', 'undos', 'biggest', 'spentAt', 'defused', 'feats']) if (Stats[field] !== undefined) this[field] = Stats[field]
        //A game from before v2.17.0: what it has already gives nothing
        this.expAt = Stats.expAt ?? this.now.score
        //wide: a number since v2.13.1. v2.13.0 wrote false for its own games, true for older ones that were opened again
        if (this.On('limit')) {
            if (Stats.wide === undefined || Stats.wide === true) this.Renew()
            else Object.assign(this, { wide: Number(Stats.wide), paid: Stats.paid ?? 0 })
        }
        this.showOnce = true
        return this
    }

    /*
    What the player can see right now, for the picture (Functions/Images/game-2048.js) and ToString. Changes nothing.
    - cells: { value, stone, added, merged, swapped, frozen, bomb }, value null = hidden: it doesn't say if there's a tile or not
    - hidden: visible, turnsIn = moves until that changes. Only a new tile is always shown. Of the others only the place is told, never the
      value (owner's rule): 2 swapped tiles = value null + swapped (v2.4.0, their numbers were shown before: whoever remembers the board
      knows them anyway), a bomb / ice = `at`, the number of its cell (1 - 16). swaps = the cells of swapped tiles that aren't shown
    - mixed = the arrows just traded places (Crossed Wires)
    - limit = { goal: the next tile, left: moves left for it, all, spent, raised: the last move reached the one before } (Move Limit)
    - ...In = moves until it happens, ice and each of bombs (the next one to blow first) = { at, left, shown }, clock / fuse = ms
    */
    View() {
        const { cells, score, moves, gained } = this.now, visible = !this.On('hidden') || this.over || this.showOnce || Shown(moves)
        const CellNo = (Test) => EVERY_CELL.findIndex(([r, c]) => Test(cells[r][c])) + 1, Seen = (cell) => visible || !!cell.added
        const In = (mod) => (this.On(mod)) ? NextTurn(Mods[mod], moves) - moves : null
        const Told = (cell, left) => (cell) ? { at: CellNo(x => x === cell), left, shown: Seen(cell) } : null
        let turnsIn = 1
        while (this.On('hidden') && Shown(moves + turnsIn) === visible && turnsIn < 9) turnsIn++
        const bombs = this.Bombs().map(cell => Told(cell, cell.bomb)).sort((a, b) => a.left - b.left), ice = cells.flat().find(cell => cell?.frozen)
        return {
            cells: cells.map(row => row.map(cell => {
                if (cell?.stone) return { stone: true }
                if (!cell) return { value: (visible) ? 0 : null }
                return (Seen(cell)) ? { value: cell.v, added: !!cell.added, merged: !!cell.merged && visible, swapped: !!cell.swapped, frozen: cell.frozen ?? 0, bomb: cell.bomb, of: cell.of } : { value: null, swapped: !!cell.swapped }
            })),
            mods: this.mods, mode: this.mode, visible, turnsIn: (this.On('hidden')) ? turnsIn : null,
            swapIn: In('swap'), stoneIn: In('stone'), rotateIn: In('rotate'), keysIn: In('controls'), mixed: this.On('controls') && moves > 0 && NextTurn(Mods.controls, moves - 1) === moves, freezeIn: (ice) ? null : In('frozen'),
            rescues: this.rescues, saved: this.now.saved ?? null, broomIn: In('broom'), swept: !!this.now.swept, undoLeft: this.undoLeft,
            swaps: EVERY_CELL.flatMap(([r, c], i) => (cells[r][c]?.swapped && !Seen(cells[r][c])) ? [i + 1] : []),
            ice: Told(ice, ice?.frozen), bombs, bombIn: (bombs.length) ? null : In('bomb') ?? In('bomb-random'),
            clock: (this.On('blitz')) ? Math.max(this.clock, 0) : null, fuse: (this.On('bomb-true')) ? Math.max(this.fuse, 0) : null, bonus: this.bonus,
            limit: (this.On('limit')) ? { goal: this.goal, left: this.movesLeft, all: this.LimitOf(this.goal), spent: this.spent, raised: this.raised } : null,
            defused: (this.mods.some(mod => Mods[mod].Bomb)) ? this.now.out ?? 0 : null,
            score, points: this.points, gained: Points(gained, this.mods), moves, tile: (visible) ? this.MaxTile() : null, undo: this.canUndo, locked: this.locked
        }
    }

    // The board as emojis, when the picture can't be drawn
    ToString() {
        return this.View().cells.map(row => row.map(({ value, stone }) => (stone) ? '<:HinaMoyai:1260865660347744326>' : EmojisGame_2048[value] || EmojisGame_2048[0]).join(' ')).join('\n') + '\n'
    }
}

// A game saved before v2.3.0 (numbers only, the marks in lists of places) as { now, last... }
function FromOld(Stats) {
    const State = (board, score, moves, added, swapped = []) => {
        const Has = (list, r, c) => list.some(place => place?.[0] === r && place?.[1] === c)
        return {
            cells: board.map((row, r) => row.map((v, c) => (v) ? { v, ...(Has([added], r, c)) ? { added: true } : {}, ...(Has(swapped, r, c)) ? { swapped: true } : {} } : null)),
            score: score || 0, moves, gained: 0
        }
    }
    const { board, scores = {}, TilesIndexes = {}, moveCount = 0 } = Stats
    const now = State(board.current, scores.current, moveCount, TilesIndexes.lastAddedTile, Stats.lastSwapped)
    const last = (!Stats.undoUsed && moveCount > 0 && board.last?.length) ? State(board.last, scores.last, moveCount - 1, TilesIndexes.preNewTile, Stats.preSwapped) : null
    return {
        now, last, locked: false, lost: (Stats.lost) ? 'full' : null, ended: Boolean(Stats.ended),
        undos: Stats.undos ?? null, biggest: Math.max(...board.current.flat()), spentAt: { ...Stats.reachedAt }
    }
}

module.exports = { Game2048 }
