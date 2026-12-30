//-- Game 2048: one engine for every mode, one object per game (players never share a board)
const EmojisGame_2048 = require('../../../Assets/Game-2048/game-emojis')
const Game2048_Modes = require('./2048-Modes')
const Clock = require('../../../Utils/clock')

const EmptyBoard = () => [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
const Copy = (arr) => arr.map(row => row.slice())

// Cells of each line in the order they slide (index 0 = the wall they move to)
const Lines = {
    left: [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => [r, c])),
    right: [0, 1, 2, 3].map(r => [3, 2, 1, 0].map(c => [r, c])),
    up: [0, 1, 2, 3].map(c => [0, 1, 2, 3].map(r => [r, c])),
    down: [0, 1, 2, 3].map(c => [3, 2, 1, 0].map(r => [r, c]))
}

// Slides one line to the wall, every tile merges at most once -> [new line, points gained, places of the merged tiles]
function SlideLine(line) {
    const tiles = line.filter(v => v !== 0)
    const result = [], merged = []
    let gained = 0
    for (let i = 0; i < tiles.length; i++) {
        if (tiles[i] === tiles[i + 1]) {
            merged.push(result.length)
            result.push(tiles[i] * 2)
            gained += tiles[i] * 2
            i++
        } else {
            result.push(tiles[i])
        }
    }
    while (result.length < 4) result.push(0)
    return [result, gained, merged]
}

// Hidden modes: shown for the first 5 moves, then 2 moves out of every 7
const Shown = (moves) => moves <= 5 || [4, 5].includes(moves % 7)
const SWAP_EVERY = 5

class Game2048 {
    constructor(mode = 'default') {
        this.mode = (Game2048_Modes[mode]) ? mode : 'default'
        this.settings = Game2048_Modes[this.mode]

        this.score = 0
        this.lastScore = 0
        this.curArr = EmptyBoard()
        this.lastArr = EmptyBoard()
        this.undoUsed = false
        this.moveCount = 0
        this.swapCount = 0
        this.lastSwapped = []
        this.preSwapped = []     // the same of the move before, for the undo (like preNewTile)
        this.lost = false        // no move left
        this.ended = false       // ended by the player: it can't be loaded again either
        this.lastAddedTile = []
        this.preNewTile = []
        this.showOnce = false    // hidden modes: shown until the next move (a loaded game, the last board)
        this.ResetLastMove()
        this.ResetFeats()
    }

    // What the last move did, only to draw it (not saved)
    ResetLastMove() {
        this.gained = 0
        this.merged = []
    }
    get over() {
        return this.lost || this.ended
    }

    // For the challenges of /stamp-book: undos used (null = unknown, a game saved before v2.0.0), first move each bigger tile was there
    ResetFeats() {
        this.undos = 0
        this.biggest = 0
        this.reachedAt = {}
    }

    CreateGame() {
        this.curArr = EmptyBoard()
        this.AddTile()
        this.AddTile()
        this.lastArr = Copy(this.curArr)
        this.undoUsed = false
        this.score = 0
        this.lastScore = 0
        this.moveCount = 0
        this.swapCount = 0
        this.lastSwapped = []
        this.preSwapped = []
        this.lost = this.ended = false
        this.ResetLastMove()
        this.ResetFeats()
        return this
    }

    // Saved gameStats (Database/Fun/game-2048.js) -> game
    Load(Stats) {
        this.curArr = Copy(Stats.board?.current || EmptyBoard())
        this.lastArr = Copy(Stats.board?.last || this.curArr)
        this.score = Stats.scores?.current || 0
        this.lastScore = Stats.scores?.last || 0
        this.moveCount = Stats.moveCount || 0
        this.undoUsed = Boolean(Stats.undoUsed)
        this.lastSwapped = Stats.lastSwapped || []
        this.preSwapped = Stats.preSwapped || []
        this.swapCount = Stats.swapCount || 0
        this.showOnce = Boolean(Stats.showOnce)
        this.lastAddedTile = Stats.TilesIndexes?.lastAddedTile || []
        this.preNewTile = Stats.TilesIndexes?.preNewTile || []
        this.lost = Boolean(Stats.lost)
        this.ended = Boolean(Stats.ended)
        this.ResetLastMove()
        this.undos = Stats.undos ?? null
        this.biggest = this.MaxTile()
        this.reachedAt = { ...Stats.reachedAt }
        return this
    }

    // game -> gameStats to save (the board is shown once when the game is loaded again)
    Save() {
        return {
            mode: this.mode,
            scores: { current: this.score, last: this.lastScore },
            board: { current: this.curArr, last: this.lastArr },
            moveCount: this.moveCount,
            undoUsed: this.undoUsed,
            lost: this.lost,
            ended: this.ended,
            TilesIndexes: { lastAddedTile: this.lastAddedTile || [], preNewTile: this.preNewTile || [] },
            lastSwapped: this.lastSwapped || [],
            preSwapped: this.preSwapped || [],
            swapCount: this.swapCount || 0,
            showOnce: true,
            undos: this.undos,
            reachedAt: this.reachedAt,
            timestamp: `${Clock.Now()}`
        }
    }

    // New tile on a random empty cell: 2 (10/11) or 4 (1/11)
    AddTile() {
        const empty = []
        this.curArr.forEach((row, r) => row.forEach((v, c) => { if (v === 0) empty.push([r, c]) }))
        if (empty.length === 0) return

        const [row, col] = empty[Math.floor(Math.random() * empty.length)]
        this.curArr[row][col] = (Math.floor(Math.random() * 11) === 10) ? 4 : 2
        this.preNewTile = this.lastAddedTile || []
        this.lastAddedTile = [row, col]
    }

    // Swaps 2 random tiles (Swap modes)
    SwapTiles() {
        const filled = []
        this.curArr.forEach((row, r) => row.forEach((v, c) => { if (v !== 0) filled.push([r, c]) }))
        if (filled.length < 2) {
            this.lastSwapped = []
            return
        }

        const i = Math.floor(Math.random() * filled.length)
        let j
        do {
            j = Math.floor(Math.random() * filled.length)
        } while (j === i)

        const [ax, ay] = filled[i], [bx, by] = filled[j]
        const temp = this.curArr[ax][ay]
        this.curArr[ax][ay] = this.curArr[bx][by]
        this.curArr[bx][by] = temp
        this.lastSwapped = [filled[i], filled[j]]
        //The newest tile was one of them: it's on the other place now (always shown in the hidden modes, also after an undo)
        const New = this.lastSwapped.findIndex(([r, c]) => r === this.lastAddedTile?.[0] && c === this.lastAddedTile?.[1])
        if (New >= 0) this.lastAddedTile = this.lastSwapped[1 - New]
    }

    // No empty cell and no equal neighbours = lost
    CheckLose() {
        const arr = this.curArr
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (arr[i][j] === 0) return false
                if (j < 3 && arr[i][j] === arr[i][j + 1]) return false
                if (i < 3 && arr[i][j] === arr[i + 1][j]) return false
            }
        }
        this.lost = true
        return true
    }

    // Biggest tile on the board
    MaxTile() {
        return Math.max(0, ...this.curArr.flat())
    }

    // direction: 'up' | 'down' | 'left' | 'right'. Returns false when nothing moved
    Move(direction) {
        const before = Copy(this.curArr), merges = []
        let gained = 0

        for (const cells of Lines[direction]) {
            const [line, points, merged] = SlideLine(cells.map(([r, c]) => this.curArr[r][c]))
            gained += points
            cells.forEach(([r, c], k) => this.curArr[r][c] = line[k])
            merges.push(...merged.map(k => cells[k]))
        }
        if (JSON.stringify(before) === JSON.stringify(this.curArr)) return false

        this.lastArr = before
        this.lastScore = this.score
        this.score += gained
        this.gained = gained
        this.merged = merges
        this.showOnce = false
        this.undoUsed = false
        this.moveCount++
        this.swapCount++
        this.AddTile()
        if (this.MaxTile() > this.biggest) {
            this.biggest = this.MaxTile()
            this.reachedAt[this.biggest] = this.moveCount
        }

        this.preSwapped = this.lastSwapped || []
        this.lastSwapped = []
        if (this.settings.swap && this.moveCount % SWAP_EVERY === 0) this.SwapTiles()

        this.CheckLose()
        return true
    }

    // One undo per move
    Undo() {
        if (this.undoUsed || this.moveCount <= 0) return false
        this.curArr = Copy(this.lastArr)
        this.score = this.lastScore
        this.undoUsed = true
        if (this.undos !== null) this.undos++
        this.lastAddedTile = this.preNewTile || []
        this.lastSwapped = this.preSwapped || []
        this.moveCount--
        this.swapCount = Math.max(this.swapCount - 1, 0)
        this.lost = false
        this.showOnce = false
        this.ResetLastMove()
        return true
    }

    /*
    What the player can see right now, for the picture (Functions/Images/game-2048.js) and ToString. Changes nothing.
    - cells: value + is it the new tile / a merged one / a swapped one. value null = hidden: it doesn't say if there's a tile or not
    - hidden modes: visible, turnsIn = moves until that changes. Swap modes: swapIn = moves until 2 tiles swap
    */
    View() {
        const { hidden, swap } = this.settings, moves = this.moveCount, visible = !hidden || this.over || this.showOnce || Shown(moves)
        const At = (list, r, c) => (list || []).some(([x, y]) => x === r && y === c)
        const cells = this.curArr.map((row, r) => row.map((value, c) => {
            const added = At([this.lastAddedTile || []], r, c), swapped = At(this.lastSwapped, r, c)
            return { value: (visible || added || swapped) ? value : null, added: added && value > 0, swapped, merged: visible && !swapped && At(this.merged, r, c) }
        }))
        let turnsIn = 1
        while (hidden && Shown(moves + turnsIn) === visible) turnsIn++
        return {
            cells, visible, turnsIn: (hidden) ? turnsIn : null, swapIn: (swap) ? SWAP_EVERY - moves % SWAP_EVERY : null,
            mode: this.mode, score: this.score, gained: this.gained, moves, tile: (visible) ? this.MaxTile() : null, undo: !this.undoUsed && moves > 0
        }
    }

    // The board as emojis, when the picture can't be drawn
    ToString() {
        return this.View().cells.map(row => row.map(({ value }) => EmojisGame_2048[value] || EmojisGame_2048[0]).join(' ')).join('\n') + '\n'
    }
}

module.exports = { Game2048, Game2048_Modes }
