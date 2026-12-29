const { model, Schema } = require('mongoose')

// Roles Seia made herself (Utils/config.js OwnerRoles, level roles of Utils/Ranking/guilds.js): saved so she never makes the same role twice
const BotRole = new Schema({
    GuildID: { type: String, required: true },
    // Name of an owner-only role, 'level-<n>' of a level role (existing ones too: they need `Look`)
    Name: { type: String, required: true },
    RoleID: { type: String, required: true },
    // false = moving it to its position failed, tried again on the next start
    Placed: { type: Boolean, default: false },
    // Level roles: '<name> <colour>' that Seia set last. She only touches them again when guilds.js says something else
    Look: String
})
BotRole.index({ GuildID: 1, Name: 1 }, { unique: true })

module.exports = model('BotRole', BotRole)
