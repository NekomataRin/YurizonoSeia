const { model, Schema } = require('mongoose')

const Game2048Db = new Schema({
    guildID: String,
    userID: String,
    gameStats: {
        mode: String,
        scores: {
            current: Number,
            last: Number,
        },
        board: {
            current: [[Number]],
            last: [[Number]]
        },
        moveCount: Number,
        undoUsed: Boolean,
        // lost = no move left, ended = the player ended it (v2.2.0). Neither = a saved game that can go on
        lost: Boolean,
        ended: Boolean,
        TilesIndexes: {
            lastAddedTile: [Number],
            preNewTile: [Number]
        },
        lastSwapped: [[Number]],
        preSwapped: [[Number]],
        swapCount: Number,
        showOnce: Boolean,
        // Challenges of /stamp-book: undos used, tile -> move it was first there
        undos: Number,
        reachedAt: Schema.Types.Mixed,
        timestamp: String
    }
})

Game2048Db.index({ guildID: 1, userID: 1 })

module.exports = model('Game2048', Game2048Db)
