const { model, Schema } = require('mongoose')

// EXP somebody got from minigames today, per server (Functions/Ranking/game-exp.js): only for the limit per day, and so that no game counts twice
const GameExp = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Day: String,                // '2027-01-31' (UTC+7)
    Today: { type: Number, default: 0 },
    // The last games that were counted (ID of the command)
    Keys: { type: [String], default: undefined },
    // When the last counted game of Iochi Mari ended: her older ones are never looked at again
    MariAt: Number
})
GameExp.index({ GuildID: 1, UserID: 1 }, { unique: true })

module.exports = model('GameExp', GameExp)
