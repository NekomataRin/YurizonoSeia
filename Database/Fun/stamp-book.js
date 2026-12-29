const { Schema, model } = require('mongoose')

// Stamp book (/stamp-book, achievements): one document per user per server.
// Uses: slash commands used on this server (draws of /omikuji before v2.0.0 included), counted since v2.0.0
// Stamps: Key of a stamp (Assets/Achievements/stamps.js) -> when it was given (ms, Discord's clock). Never taken away again
// Checked: everything done before v2.0.0 was looked at once
const StampBook = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Uses: { type: Number, default: 0 },
    Stamps: { type: Map, of: Number, default: undefined },
    Checked: Boolean,
    // Keys of stamps the user wasn't told about yet: told (only to them) after their next command
    Untold: { type: [String], default: undefined }
})
StampBook.index({ GuildID: 1, UserID: 1 }, { unique: true })

module.exports = model('StampBook', StampBook)
