const mongoose = require('mongoose')

const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { DbReady } = require('../../Database/connect')

/*
What Iochi Mari knows about a user, for the stamp book (v2.5.0): her commands count together with Seia's, and /song-gacha has stamps.
Mari writes one document per user in her own database (collection StampFeeds, src/Dbs/stampfeed.js there: she never renames a field), Seia only
READS it: the MongoDB on the phone is the same for both bots and its account may use both databases. Never write there.
{ UserID, Uses: { guild ID -> commands since her v2.11.1 }, Before (draws from before that), Gacha: { Rolls, Unique, Total, Have, Of } (Have / Of:
stars '1' - '6' -> cards they have / cards there are), Feats: { Double5, Double6, Pity6, Unlucky -> when it happened first } }
*/
const Nothing = () => ({ uses: 0, rolls: 0, unique: 0, total: 0, have: {}, of: {}, feats: {} })
let warned = false

// Never throws: no document, no access or another MongoDB = nothing from her
async function MariFeed(UserID) {
    const client = mongoose.connection.client
    if (!client || !DbReady()) return Nothing()
    try {
        const doc = await client.db(Config.Mari.Database).collection('StampFeeds').findOne({ UserID }, { maxTimeMS: 5000 })
        warned = false
        if (!doc) return Nothing()
        const { Uses, Before, Gacha, Feats } = doc
        return {
            //The draws from before she counted were commands too, like the old ones of /omikuji
            uses: Object.values(Uses ?? {}).reduce((n, v) => n + (Number(v) || 0), Number(Before) || 0),
            rolls: Gacha?.Rolls ?? 0, unique: Gacha?.Unique ?? 0, total: Gacha?.Total ?? 0, have: Gacha?.Have ?? {}, of: Gacha?.Of ?? {}, feats: Feats ?? {}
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
