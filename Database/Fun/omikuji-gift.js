const { Schema, model } = require('mongoose')

// Who opened the welcome slips of /omikuji (v2.2.0): once per person per server, for good. Apart from the stats on purpose:
// /omikuji-stats-reset doesn't give them a second time. Cards = keys of the cards they got, in order
const OmikujiGift = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    At: Number,
    Cards: [String]
})
OmikujiGift.index({ GuildID: 1, UserID: 1 }, { unique: true })

module.exports = model('OmikujiGift', OmikujiGift)
