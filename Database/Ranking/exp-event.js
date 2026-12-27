const { model, Schema } = require('mongoose')

// The EXP event set with /exp-event: one document (Key 'event'), the same event on every server
const ExpEvent = new Schema({
    Key: { type: String, required: true },
    // ms, Discord's clock
    Start: { type: Number, required: true },
    End: { type: Number, required: true },
    // EXP of a message x this (2 - 5). None = an event set before v1.14.0
    Multiplier: Number,
    // Owner who set it
    SetBy: String
})
ExpEvent.index({ Key: 1 }, { unique: true })

module.exports = model('ExpEvent', ExpEvent)
