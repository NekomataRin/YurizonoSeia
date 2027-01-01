const Level = require('../../Database/Ranking/Leveling')
const { Guilds, Exp, Restrictions } = require('../../Utils/Ranking/guilds')
const { GivesExp } = require('../../Functions/Ranking/exp-channels')
const { ExpMultiplier } = require('../../Functions/Ranking/exp-event')
const { GainExp } = require('../../Functions/Ranking/gain-exp')

// guildId-userId of people who just got EXP (each message can't give EXP before this runs out)
const cd = new Set()

// min <= result < max
function Random(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
}

module.exports = async (client, message) => {
    if (message.author.bot || !message.inGuild()) return
    if ((message.content.length) <= 1) return

    //Only some categories / channels give EXP (Utils/Ranking/guilds.js)
    const GuildConfig = Guilds[message.guild.id]
    if (!GuildConfig || !GivesExp(message.channel, GuildConfig)) return

    const cdKey = `${message.guild.id}-${message.author.id}`
    if (cd.has(cdKey)) return

    //Event EXP lol (/exp-event): x2 to x5
    let xpToGive = Random(...Exp.Normal.Exp) * ExpMultiplier()
    const expCD = Random(...Exp.Normal.Cooldown) * 1000

    //Cooldown starts right away, so 2 fast messages can't both give EXP
    cd.add(cdKey)
    setTimeout(() => cd.delete(cdKey), expCD)

    //EXP penalty (/exp-penalty) of this server
    const Me = await Level.findOne({ GuildID: message.guild.id, UserID: message.author.id }).select('-_id restrict').lean()
    xpToGive = Math.floor(xpToGive * (Restrictions[Me?.restrict] ?? 1))
    if (xpToGive <= 0) return

    const After = await GainExp({ guild: message.guild, user: message.author, member: message.member, channel: message.channel, amount: xpToGive, at: message.createdTimestamp })
    await After()
}
