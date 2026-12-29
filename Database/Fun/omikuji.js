const { Schema, model } = require('mongoose')

// Cards: Key of a card (Assets/Omikuji/cards.js) -> how many times it was drawn, since v2.0.0
// Counts: last season (before v2.0.0), tier -> count ('C-Tier', 'SS-Tier'... + 'SS-Tier_0' per named card). Kept, never written anymore
const OmikujiUser = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Cards: { type: Map, of: Number, default: undefined },
    Counts: { type: Map, of: Number, default: undefined }
})
OmikujiUser.index({ GuildID: 1, UserID: 1 }, { unique: true })

const OmikujiGuild = new Schema({
    GuildID: { type: String, required: true, unique: true },
    Cards: { type: Map, of: Number, default: undefined },
    Counts: { type: Map, of: Number, default: undefined }
})

module.exports = {
    OmikujiUser: model('OmikujiUser', OmikujiUser),
    OmikujiGuild: model('OmikujiGuild', OmikujiGuild)
}
