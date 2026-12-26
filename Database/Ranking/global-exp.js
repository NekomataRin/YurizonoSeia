const { model, Schema } = require('mongoose')

// Global EXP: one document per user, all servers together. Its own number, apart from the EXP of each server (Leveling.js):
// chatting adds to both, but the server commands (/leaderboard-reset, /exp-set scope:Server) never touch this one.
// The level isn't saved (Utils/Ranking/lvlcalc.js GlobalFromTotal), so its formula can still change
const GlobalExp = new Schema({
    UserID: { type: String, required: true },
    total: { type: Number, default: 0 },
    // Guild ID -> how much of it was earned there (adds up to `total`)
    Servers: { type: Map, of: Number, default: undefined },
    // When `total` last changed (ms, Discord's clock). Same total: whoever got there first ranks higher
    ReachedAt: Number,
    // Started by migration v7 from the EXP the user had on each server
    Seeded: Boolean
})

GlobalExp.index({ UserID: 1 }, { unique: true })
GlobalExp.index({ total: -1 })

module.exports = model('GlobalExp', GlobalExp)
