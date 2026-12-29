const { Footer } = require('../../Utils/embed')
const { EmbedBuilder } = require('discord.js')
const Level = require('../../Database/Ranking/Leveling')
const { FromTotal } = require('../../Utils/Ranking/lvlcalc')
const Log = require('../../Utils/logger')
const { LevelTier } = require('../../Assets/RankCards/tiers')
const { Guilds, Exp, Restrictions } = require('../../Utils/Ranking/guilds')
const { GivesExp } = require('../../Functions/Ranking/exp-channels')
const { ExpMultiplier } = require('../../Functions/Ranking/exp-event')
const { UpdateRankRoles } = require('../../Functions/Ranking/rank-roles')
const { AddGlobalExp } = require('../../Functions/Ranking/global-exp')
const { GiveStamps, TellLater } = require('../../Functions/Fun/stamp-book')

// guildId-userId of people who just got EXP (each message can't give EXP before this runs out)
const cd = new Set()

// min <= result < max
function Random(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
}

// Adds the EXP to the database itself (never read, count, write back: something else can change the total meanwhile).
// Returns the document after it
async function AddExp(message, amount) {
    //Same total on the leaderboard: whoever reached it first ranks higher (Discord's time of the message)
    const Add = () => Level.findOneAndUpdate(
        { GuildID: message.guild.id, UserID: message.author.id },
        { $inc: { total: amount }, $set: { ReachedAt: message.createdTimestamp }, $setOnInsert: { background: 'none', restrict: 'Code-0' } },
        { upsert: true, new: true }
    ).lean()
    //First EXP ever and the document was made by something else at the same moment: once more is enough
    return Add().catch(err => { if (err.code !== 11000) throw err; return Add() })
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

    const { total } = await AddExp(message, xpToGive)
    const { level } = FromTotal(total), oldLevel = FromTotal(total - xpToGive).level
    //Global EXP: its own number, saved apart from the server's
    await AddGlobalExp(message.author.id, message.guild.id, xpToGive, message.createdTimestamp)

    //Milestone roles (servers with RankRoles) -> "> Granted @user role - @role" lines
    const Granted = await UpdateRankRoles(message.member, total)
    const GrantedNotes = Granted.map(id => `\n> Granted ${message.member} role - <@&${id}>`).join('')
    if (level === oldLevel && !GrantedNotes) return

    const Channel = client.channels.cache.get(GuildConfig.LevelUpChannel) || message.channel

    //New role without a level up (10000 total EXP, or a role they should already have)
    if (level === oldLevel) {
        const RoleEmbed = new EmbedBuilder()
            .setColor('Yellow')
            .setTitle(`<:seiaheh:1244128244664504392> **Ranking - New Role**`)
            .setAuthor({ name: message.author.username, iconURL: (message.member || message.author).displayAvatarURL({ size: 512 }) })
            .setDescription(`<:SeiaPeek:1244890461592621147> **${message.member}** reached a new ranking milestone!${GrantedNotes}`)
            .setTimestamp()
            .setFooter(Footer())
        return Channel.send({ content: `<@${message.author.id}>`, embeds: [RoleEmbed] })
    }

    //Level up message
    const LevelUpMsg = [
        `<:SeiaPeek:1244890461592621147> Eh... looks like **${message.member}** has ~~Ascended To Heaven~~, I mean, ascended to a higher level...\n> **Current level:** \`${oldLevel}\` >>> \`${level}\``,
        `<:SeiaPeek:1244890461592621147> **${message.member}** has raised their sword, raising their level to a whole new one...\n> **Current level:** \`${oldLevel}\` >>> \`${level}\``,
        `<:seiaehem:1244128370669650060> **${message.member} Sensei**, in the past, I dreamed you level up and now, you've done it so quickly... don't give up your work, Sensei!\n> **Current level:** \`${oldLevel}\` >>> \`${level}\``,
        `<:seiaehem:1244128370669650060> Hmm... i wonder what **${message.member} Sensei** is doing right now... Ah, Sensei got level up recently, so i want to cheer Sensei then...\n> **Current level:** \`${oldLevel}\` >>> \`${level}\``,
        `<:seiaheh:1244128244664504392> **${message.member} Sensei** has successfully raised his gyatt level! Now Sensei's gyatt level is ${level}\n> **Current level:** \`${oldLevel}\` >>> \`${level}\` `,
        `<:SeiaPeek:1244890461592621147> Embraced by the flame **${message.member}** can not see anything right now... But the memories of their levels forever remains... They got level up to that higher level, to their top of this server, you know?\n> **Current Level:** \`${oldLevel}\` >>> \`${level}\``,
    ]

    //Colour of the level's osu! tier, and one more line when a new tier begins
    const Tier = LevelTier(level)
    const TierNote = (Tier !== LevelTier(oldLevel)) ? `\n> **New tier:** \`${Tier.Name}\`` : ''
    //Stamps of that level (/stamp-book). The first look can give others too: those are told in private, after their next command
    const { New } = await GiveStamps(message.guild.id, message.author.id, ['level', 'global']).catch(err => { Log.Error('Stamp book:', err); return { New: [] } })
    const Here = New.filter(s => ['level', 'global'].includes(s.Group)).sort((a, b) => b.Stars - a.Stars), Others = New.filter(s => !Here.includes(s))
    if (Others.length) await TellLater(message.guild.id, message.author.id, Others).catch(err => Log.Error('Stamp book:', err))
    const StampNote = Here.slice(0, 3).map(s => `\n> **New stamp:** ${s.en[0]} ${'★'.repeat(s.Stars)}`).join('') + ((Here.length > 3) ? `\n> **... and ${Here.length - 3} more**, see \`/stamp-book\`` : '')
    const LevelUpEmbed = new EmbedBuilder()
        .setColor(Tier.Colors[0])
        .setTitle(`<:seiaheh:1244128244664504392> **Ranking - Level Up**`)
        .setAuthor({ name: message.author.username, iconURL: (message.member || message.author).displayAvatarURL({ size: 512 }) })
        .setDescription(LevelUpMsg[Math.floor(Math.random() * LevelUpMsg.length)] + TierNote + StampNote + GrantedNotes)
        .setTimestamp()
        .setFooter(Footer())

    await Channel.send({ content: `<@${message.author.id}>`, embeds: [LevelUpEmbed] })
}
