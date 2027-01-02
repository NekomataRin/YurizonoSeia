const mongoose = require('mongoose')

const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { DbReady } = require('../../Database/connect')
// Her levels went from 20 to 10 questions like Seia's, and the difficulty goes up at the same ones
const { LevelNow } = require('./quick-math')

/*
What Iochi Mari knows about a user, for the stamp book (v2.5.0): her commands count together with Seia's, and /song-gacha has stamps.
Mari writes one document per user in her own database (collection StampFeeds, src/Dbs/stampfeed.js there: she never renames a field), Seia only
READS it: the MongoDB on the phone is the same for both bots and its account may use both databases. Never write there.
{ UserID, Uses: { guild ID -> commands since her v2.11.1 }, Before (draws from before that), Gacha: { Rolls, Unique, Total, Have, Of } (Have / Of:
stars '1' - '6' -> cards they have / cards there are), Feats: { Double5, Double6, Pity5, Pity6, Unlucky -> when it happened first },
Full: [{ Cards, Bot, Arcaea, At }] = every time the collection was complete, oldest first (her v2.21.1, only added to),
Guess: { Right, Row, Quick, Zero, Last } (v2.7.0: single player /song-guess, every game since her v2.13.0) }
+ GuessScores = her leaderboard: the best game per server, starting difficulty and set of mods { Difficulty, Mode: 'choice', Mods: 'hidden+blitz', Solved, Level, PerLevel (questions per level of that
game, agreed with her side for v2.16.1: 20 before her v2.20.0, 10 since then; missing = not known yet, the level is taken as it is) }
*/
// Her mods that make a game easier (the keys are agreed with her side): such a game counts for no stamp (owner, v2.14.0). She leaves them out of `Guess` too
const EASY = ['less', 'slow', 'lives', 'hint']
const Nothing = () => ({ uses: 0, rolls: 0, unique: 0, total: 0, have: {}, of: {}, feats: {}, full: [], guess: { right: 0, row: 0, quick: 0, zero: 0, last: 0 }, games: [] })
let warned = false

// Never throws: no document, no access or another MongoDB = nothing from her
async function MariFeed(UserID) {
    const client = mongoose.connection.client
    if (!client || !DbReady()) return Nothing()
    try {
        const hers = client.db(Config.Mari.Database), Fields = { _id: 0, Difficulty: 1, Mods: 1, Solved: 1, Level: 1, PerLevel: 1 }
        const [doc, scores] = await Promise.all([
            hers.collection('StampFeeds').findOne({ UserID }, { maxTimeMS: 5000 }),
            hers.collection('GuessScores').find({ UserID, Mode: 'choice' }, { projection: Fields, maxTimeMS: 5000 }).toArray()
        ])
        warned = false
        const { Uses, Before, Gacha, Feats, Guess, Full } = doc ?? {}
        return {
            //The draws from before she counted were commands too, like the old ones of /omikuji
            uses: Object.values(Uses ?? {}).reduce((n, v) => n + (Number(v) || 0), Number(Before) || 0),
            rolls: Gacha?.Rolls ?? 0, unique: Gacha?.Unique ?? 0, total: Gacha?.Total ?? 0, have: Gacha?.Have ?? {}, of: Gacha?.Of ?? {}, feats: Feats ?? {},
            full: (Full ?? []).filter(f => f?.Cards > 0).map(({ Cards, Bot, Arcaea }) => ({ Cards, Bot, Arcaea })),
            guess: { right: Guess?.Right ?? 0, row: Guess?.Row ?? 0, quick: Guess?.Quick ?? 0, zero: Guess?.Zero ?? 0, last: Guess?.Last ?? 0 },
            games: scores.map(s => ({ difficulty: s.Difficulty, mods: (s.Mods) ? s.Mods.split('+') : [], solved: s.Solved ?? 0, level: LevelNow(s.Level, s.PerLevel) })).filter(g => !g.mods.some(m => EASY.includes(m)))
        }
    } catch (err) {
        //Once, not after every command
        if (!warned) Log.Warn('Stamp book: the data of Iochi Mari can\'t be read:', err.message)
        warned = true
        return Nothing()
    }
}

// Servers where Seia knows whether Mari is there. Not known (yet) = as if she was: no tape because of a slow connection
const Known = new Map()
const HasMari = (GuildID) => Known.get(GuildID) ?? true
const SetMari = (GuildID, there) => Known.set(GuildID, there)
async function FindMari(client) {
    for (const guild of client.guilds.cache.values()) {
        await guild.members.fetch(Config.Mari.ID).then(() => SetMari(guild.id, true), (err) => {
            if (err.code === 10007) SetMari(guild.id, false)            // Unknown Member
            else Log.Warn(`Is Iochi Mari in ${guild.name}? No answer:`, err.message)
        })
    }
}

module.exports = { MariFeed, HasMari, SetMari, FindMari }
