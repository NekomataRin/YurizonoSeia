const Level = require('../../Database/Ranking/Leveling')
const { FromTotal, GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')
const { Guilds } = require('../../Utils/Ranking/guilds')
const Log = require('../../Utils/logger')
const { SavedLanguage } = require('../../Utils/language')
const { UpdateRankRoles } = require('./rank-roles')
const { LevelUpMessage, NewRoleMessage, RealmUp } = require('./level-up')
const { AddGlobalExp } = require('./global-exp')
const { GiveStamps, TellLater } = require('../Fun/stamp-book')

// Adds the EXP to the database itself (never read, count, write back: something else can change the total meanwhile).
// Returns the document after it
async function AddExp(GuildID, UserID, amount, at) {
    //Same total on the leaderboard: whoever reached it first ranks higher (Discord's time)
    const Add = () => Level.findOneAndUpdate(
        { GuildID, UserID },
        { $inc: { total: amount }, $set: { ReachedAt: at }, $setOnInsert: { background: 'none', restrict: 'Code-0' } },
        { upsert: true, new: true }
    ).lean()
    //First EXP ever and the document was made by something else at the same moment: once more is enough
    return Add().catch(err => { if (err.code !== 11000) throw err; return Add() })
}

/*
EXP for somebody: a message (Events/messageCreate/msgexp.js) or a minigame (game-exp.js). Server + global, milestone roles, the level up message
and its stamps. world = how much of it the global board gets (a stamp
that gave it there already: 0), at = Discord's time of what they did, channel = where the message goes when the server has no LevelUpChannel.
-> After() = the part behind the numbers (roles, messages), once the EXP is saved. Throws when it isn't saved
*/
async function GainExp({ guild, user, member, channel = null, amount, world: share = amount, at }) {
    const { total } = await AddExp(guild.id, user.id, amount, at)
    //Global EXP: its own number, saved apart from the server's
    const world = (share > 0) ? await AddGlobalExp(user.id, guild.id, share, at) : null

    return async () => {
        const { level } = FromTotal(total), oldLevel = FromTotal(total - amount).level, GuildConfig = Guilds[guild.id]
        const global = (world === null) ? null : { from: GlobalFromTotal(world - share).level, to: GlobalFromTotal(world).level }, Broke = !!global && RealmUp(global.from, global.to)

        //Milestone roles (servers with RankRoles)
        const Roles = (member) ? await UpdateRankRoles(member, total) : []
        if (level === oldLevel && !Roles.length && !Broke) return

        //In the language they chose with /setup-language. Never chosen (null: many people only chat) = the server's (Lang in guilds.js),
        //with a small line about how to change it. (undefined = the database didn't answer)
        const Channel = guild.client.channels.cache.get(GuildConfig.LevelUpChannel) || channel, Saved = await SavedLanguage(user.id).catch(() => undefined)
        const vi = (Saved ?? GuildConfig.Lang ?? 'vi') === 'vi', Who = { member, user, vi, Hint: Saved === null }
        if (level === oldLevel && !Broke) return Channel?.send(NewRoleMessage({ ...Who, Roles }))

        //Stamps of that level (/stamp-book). The first look can give others too: those are told in private, after their next command
        const { New } = await GiveStamps(guild.id, user.id, ['level', 'global']).catch(err => { Log.Error('Stamp book:', err); return { New: [] } })
        const Here = New.filter(s => ['level', 'global'].includes(s.Group)), Others = New.filter(s => !Here.includes(s))
        if (Others.length) await TellLater(guild.id, user.id, Others).catch(err => Log.Error('Stamp book:', err))

        await Channel?.send(await LevelUpMessage({ ...Who, total, oldLevel, global, Roles, New: Here }))
    }
}

module.exports = { GainExp }
