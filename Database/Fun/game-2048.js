const { model, Schema } = require('mongoose')

/*
Saved games of /game-2048: one document per player, server and set of mods (v2.3.0, before: one per player and server).
gameStats = Game2048.Save(): mode (the set of mods, 2048-Mods.js KeyOf), the state of the board, the one before it for the undo...
Older documents have another shape, Game2048.Load reads both. A game that's over is deleted once its score is saved
*/
const Game2048Db = new Schema({
    guildID: String,
    userID: String,
    gameStats: Schema.Types.Mixed
})

Game2048Db.index({ guildID: 1, userID: 1 })

module.exports = model('Game2048', Game2048Db)
