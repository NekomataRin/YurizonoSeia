const { Schema, model } = require('mongoose')

// Who opened a gift of OmikujiConfig.Gifts (New Year 2027...): once per person per server. _id = '<Key>:<GuildID>:<UserID>', so nobody gets one
// twice even before any index is built. Cards = keys of the cards they got, in order
const OmikujiEvent = new Schema({
    _id: String,
    Key: String,
    GuildID: String,
    UserID: String,
    At: Number,
    Cards: [String]
})

module.exports = model('OmikujiEvent', OmikujiEvent)
