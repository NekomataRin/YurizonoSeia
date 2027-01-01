const { model, Schema } = require('mongoose')

// Best score of a user in one difficulty (GameKey = 'Easy', 'Asian'...) on one server.
// 2 leaderboards that never mix (owner's rule, v2.4.1): multiple choice, and the closed one from the days when the answers were typed
const QuickMathDb = new Schema({
    GuildID: String,
    UserID: String,
    GameKey: String,
    // 'choice' = multiple choice (since v2.4.0), missing = typed (before it)
    Mode: String,
    // Its mods, 'find+hidden' (KeyOf in Assets/QuickMath/mods.js), missing / null = none. One best score per set of mods (v2.8.0)
    Mods: String,
    // The level of that game, and how many questions a level had then (20 before v2.16.0) = which rules it was played with. Level and Score are
    // read with LevelNow / ScoreNow (Functions/Fun/quick-math.js). Missing = not known, taken as it is
    Level: Number,
    PerLevel: Number,
    // Without the multiplier of the mods
    Score: Number,
    // When the best score was made (ms)
    Date: Number,
})

QuickMathDb.index({ GuildID: 1, UserID: 1, GameKey: 1 })
QuickMathDb.index({ GuildID: 1, GameKey: 1, Score: -1 })
QuickMathDb.index({ UserID: 1 })      // every server of a user (/stamp-book)

module.exports = model('QuickMathDb', QuickMathDb)
