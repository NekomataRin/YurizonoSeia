const Level = require('../../Database/Ranking/Leveling')
const GameExp = require('../../Database/Ranking/game-exp')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { Guilds, Exp, Restrictions } = require('../../Utils/Ranking/guilds')
const { ExpMultiplier } = require('./exp-event')
const { GainExp } = require('./gain-exp')

/*
EXP for minigames (v2.17.0, owner's idea): /quick-math, /game-2048, Iochi Mari's /song-guess, single player only, and her /song-gacha (v2.18.0).
Numbers: Exp.Games in Utils/Ranking/guilds.js.
- only on servers where chatting gives EXP too, in any channel of them
- a saved /game-2048 that goes on only gives the difference to the points that were counted before (owner)
- a game with a mod that makes it easier gives nothing: the EXP is a leaderboard too (owner's rule for those mods)
- PerDay counts before /exp-event and /exp-penalty, which change the EXP like they do for a message
*/
const Games = Exp.Games, DAY_MS = 24 * 60 * 60 * 1000
const Count = (n, most) => Math.min(Math.max(Math.floor(Number(n) || 0), 0), most)
// gacha: { Draws, Stars: { 4: cards, 5: cards, 6: cards } }, 10 cards a draw
function OfGacha(draw) {
    const Draws = Count(draw?.Draws, 10)
    return Object.entries(Games.Gacha.Stars).reduce((n, [star, exp]) => n + Count(draw?.Stars?.[star], Draws * 10) * exp, Draws * Games.Gacha.Draw)
}
const Worth = { gacha: OfGacha, quiz: (points) => Math.floor(Math.sqrt(Math.max(points, 0))), 2048: (points) => Math.floor(Math.max(points, 0) / Games.Per2048) }
const DayOf = (at) => new Date(at + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)

/*
Takes `want` EXP out of what is left for the day, and remembers the game: all in one write, which only goes through when nobody else changed the
document since it was read. -> { take, today, Undo }, null = this game was counted already
*/
async function Reserve(Who, want, { Key, MariAt, at }) {
    for (let i = 0; i < 5; i++) {
        const doc = await GameExp.findOne(Who).lean()
        if ((Key && doc?.Keys?.includes(Key)) || (MariAt && MariAt <= (doc?.MariAt ?? 0))) return null
        //A game from yesterday that is only counted now: the day never goes back
        const Day = [DayOf(at), doc?.Day ?? ''].sort().at(-1), before = (doc?.Day === Day) ? doc.Today : 0
        const take = Math.min(want, Math.max(Games.PerDay - before, 0)), today = before + take
        const update = { $set: { Day, Today: today, ...(MariAt) ? { MariAt } : {} }, ...(Key) ? { $push: { Keys: { $each: [Key], $slice: -20 } } } : {} }
        try {
            const result = (doc) ? await GameExp.updateOne({ ...Who, Day: doc.Day, Today: doc.Today, ...(Key) ? { Keys: { $ne: Key } } : { MariAt: doc.MariAt ?? null } }, update)
                : await GameExp.updateOne({ ...Who, Day: { $exists: false } }, update, { upsert: true })
            //The EXP itself wasn't saved: the next try may count the game again
            const Undo = () => GameExp.updateOne({ ...Who, Day, Today: { $gte: take } }, { $inc: { Today: -take }, ...(Key) ? { $pull: { Keys: Key } } : { $set: { MariAt: doc?.MariAt ?? 0 } } })
            if (result.modifiedCount || result.upsertedCount) return { take, today, Undo }
        } catch (err) {
            if (err.code !== 11000) throw err
        }
    }
    throw new Error('the EXP of a minigame could not be counted: too many changes at once')
}

/*
Counts one game. Kind = 'quiz' / '2048', points = as shown (with the multiplier of the mods), or 'gacha', points = the draw (OfGacha). before = points of it that were counted already.
Key = ID of the command (safe to run twice), or MariAt = when the game of Iochi Mari ended. channel = where it was played.
-> { exp, today, multiplier } | { easy } | null = no EXP on this server. Throws when the database is away: nothing was given then
*/
async function GiveGameExp({ guild, user, member = null, channel = null, Kind, points, before = 0, easy = false, Key, MariAt, at = Clock.Now() }) {
    if (!guild || !Guilds[guild.id]) return null
    if (easy) return { easy }
    const Who = { GuildID: guild.id, UserID: user.id }, want = Worth[Kind](points) - Worth[Kind](before), multiplier = ExpMultiplier()
    if (want <= 0) return { exp: 0, today: null, multiplier }
    const Me = await Level.findOne(Who).select('-_id restrict').lean(), penalty = Restrictions[Me?.restrict] ?? 1
    if (!penalty) return { exp: 0, today: null, multiplier }

    const spot = await Reserve(Who, want, { Key, MariAt, at })
    if (!spot) return { exp: 0, today: null, multiplier }
    const exp = Math.floor(spot.take * multiplier * penalty)
    if (exp <= 0) return { exp: 0, today: spot.today, multiplier }
    member ??= await guild.members.fetch(user.id).catch(() => null)
    try {
        const After = await GainExp({ guild, user, member, channel, amount: exp, at })
        //Roles and the level up message: in the background, nobody waits for their game's result because of them
        After().catch(err => Log.Error('EXP of a minigame: level up not told:', err))
    } catch (err) {
        await spot.Undo().catch(() => {})
        throw err
    }
    return { exp, today: spot.today, multiplier }
}

// The line under the result of a game, '' = nothing to say
function ExpLine(result, vi) {
    if (result?.easy) return vi ? '-# Ván có mod giảm độ khó nên không có EXP.' : '-# No EXP for a game with a mod that makes it easier.'
    if (!result || (result.today ?? null) === null) return ''
    const full = result.today >= Games.PerDay, event = (result.multiplier > 1) ? ` (x${result.multiplier} EXP)` : ''
    if (!result.exp) return (full) ? (vi ? `-# Hôm nay Sensei nhận đủ ${Games.PerDay} EXP từ minigame rồi, mai lại có tiếp nhé.` : `-# You already got the ${Games.PerDay} EXP of today from minigames, Sensei. More tomorrow.`) : ''
    return `<:SeiaSip:1244890166116618340> **+${result.exp} EXP**${event} • ${vi ? 'hôm nay' : 'today'} \`${result.today}/${Games.PerDay}\`${(full) ? (vi ? ', đủ rồi đó, mai lại có tiếp nhé' : ', that\'s all for today') : ''}`
}

// For /rank: EXP from minigames today, 0 = none yet
const TodayOf = async (GuildID, UserID) => {
    const doc = await GameExp.findOne({ GuildID, UserID }).select('-_id Day Today').lean()
    return (doc?.Day === DayOf(Clock.Now())) ? doc.Today : 0
}

module.exports = { GiveGameExp, ExpLine, TodayOf, Worth, DAY_MS }
