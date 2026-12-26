const { model, Schema } = require('mongoose')

// Channels Seia made herself (Utils/config.js MessageLog): saved so she never makes the same one twice,
// even when the admins rename, move or delete it
const BotChannel = new Schema({
    GuildID: { type: String, required: true },
    Name: { type: String, required: true },
    ChannelID: { type: String, required: true },
    // The owner's note (Assets/MessageLog/notices.js) is posted there. false = tried again on the next start
    Noticed: { type: Boolean, default: false }
})
BotChannel.index({ GuildID: 1, Name: 1 }, { unique: true })

module.exports = model('BotChannel', BotChannel)
