const { Schema, model } = require('mongoose')

// Stamp book (/stamp-book, achievements): one document per user per server, with what happened on that server. What counts on every
// server (`Shared` in Assets/Achievements/stamps.js) is put together when it's read: ReadBook in Functions/Fun/stamp-book.js
// Uses: slash commands used on this server (draws of /omikuji before v2.0.0 included), counted since v2.0.0
// Stamps: Key of a stamp (Assets/Achievements/stamps.js) -> when it was given (ms, Discord's clock). Never taken away again
// Checked: everything done before v2.0.0 was looked at once
const StampBook = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Uses: { type: Number, default: 0 },
    Stamps: { type: Map, of: Number, default: undefined },
    Checked: Boolean,
    // Key of a stamp -> the EXP it gave ON THIS SERVER (v2.19.0; a Shared stamp gives it on each one). Missing = not counted here yet: they get
    // it with their next command here (or it is one that gives nothing)
    Exp: { type: Map, of: Number, default: undefined },
    // Keys of stamps the user wasn't told about yet: told (only to them) after their next command
    Untold: { type: [String], default: undefined }
})
StampBook.index({ GuildID: 1, UserID: 1 }, { unique: true })
StampBook.index({ UserID: 1 })

module.exports = model('StampBook', StampBook)
