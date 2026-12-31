const { model, Schema } = require('mongoose')

// Minigames being played right now: written in the background while the game runs, deleted when it ends.
// Still there at startup = Seia was closed in the middle of it (Functions/Fun/settle-games.js gives its result)
const RunningGame = new Schema({
    Key: { type: String, required: true },      // ID of the interaction that started it: every game has its own
    Kind: String,                               // 'solo' / 'room' (/quick-math), '2048'
    GuildID: String,
    ChannelID: String,
    UserID: String,                             // player, or host of the room
    LangKey: String,
    // Room: the question being asked, 2048: the board. Their buttons don't work after a restart
    MessageID: String,
    // solo: { Difficulty, Level, Question, Score }, room: { difficulty, questions, done, asking, players },
    // 2048: { mode, moved } (the game itself is its save, moved = there is one)
    Data: Object,
    // Last write (ms, Discord's clock)
    SavedAt: Number
})
RunningGame.index({ Key: 1 }, { unique: true })

module.exports = model('RunningGame', RunningGame)
