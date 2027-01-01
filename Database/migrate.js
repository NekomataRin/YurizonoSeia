const mongoose = require('mongoose')
const Log = require('../Utils/logger')

const Level = require('./Ranking/Leveling')
const { HowgayUser, HowgayGuild } = require('./Fun/howgay')
const { OmikujiUser, OmikujiGuild } = require('./Fun/omikuji')
const QuickMathDb = require('./Fun/quickmath')
const RunningGame = require('./Fun/running-game')
const Game2048Db = require('./Fun/game-2048')
const Game2048Best = require('./Fun/game-2048-best')
const UserCards = require('./Ranking/usercards')
const GlobalExp = require('./Ranking/global-exp')
const OmikujiConfig = require('../Assets/Omikuji/config')
const RankingGuilds = require('../Utils/Ranking/guilds')
const { Evaluate: HowgayEvaluate, SpecialDbKey } = require('../Functions/Fun/howgay')
const { MergeServers, ShareOut } = require('../Functions/Ranking/global-exp')
const { FromTotal } = require('../Utils/Ranking/lvlcalc')
const { SaveBackup } = require('../Utils/backup')

/*
One-time data clean ups. Each step runs on startup until it succeeds once
(its Key is saved in the `seiameta` collection). New step = add it at the end with a new Key.
Old collections are only read, never deleted.
*/
const Steps = [
    // Merge duplicated rank documents + /how-gay and /omikuji stats: old per-server arrays -> one document per user
    { Key: 'v2-2026-10', Run: MigrateV2 },
    // /quick-math scores saved as text -> numbers (so they sort), /game-2048 saved games -> first best scores
    { Key: 'v3-2026-10-minigames', Run: MigrateV3 },
    // /quick-math best scores are per server now: the old ones (no server) go to the main server
    { Key: 'v4-2026-11-quickmath-guilds', Run: MigrateV4 },
    // Unlocked rank cards are per server now: the old shared lists go to the main server
    { Key: 'v5-2026-11-usercards-guilds', Run: MigrateV5 },
    // /how-gay all-time stats per user (count per range, sum, min, max): started from the 100 recent results of each kind
    { Key: 'v6-2026-12-howgay-alltime', Run: MigrateV6 },
    // Global EXP is saved on its own now: it starts from the EXP every user has on the ranking servers
    { Key: 'v7-2026-12-global-exp', Run: MigrateV7 },
    // /how-gay: which special cases each user got, started from the 100 recent results of each kind
    { Key: 'v8-2026-12-howgay-special', Run: MigrateV8 },
    // A server's level + exp aren't saved anymore, only the total EXP they come from (v2.0.0, easier level curve)
    { Key: 'v9-2026-12-level-from-total', Run: MigrateV9 },
    // The gift of v2.0.0: the same EXP for everybody in the database
    { Key: 'v10-2026-12-exp-gift', Run: MigrateV10 },
    // (v11 = Functions/Fun/howgay-history.js, in the background)
    // /quick-math: the multiple choice scores made with v2.4.0, before the 2 leaderboards were split
    { Key: 'v12-2026-12-quickmath-boards', Run: MigrateV12 },
    // /quick-math: how many questions a level had in the game of each score (20 before v2.16.0, 10 since then)
    { Key: 'v13-2027-01-quickmath-levels', Run: MigrateV13 }
]

async function RunMigrations() {
    if (mongoose.connection.readyState !== 1) return

    const Meta = mongoose.connection.db.collection('seiameta')
    for (const Step of Steps) {
        try {
            if (await Meta.findOne({ _id: Step.Key })) continue
            Log.Info(`Running one-time database migration ${Step.Key}...`)
            const result = await Step.Run()
            await Meta.updateOne({ _id: Step.Key }, { $set: { doneAt: new Date(), ...result } }, { upsert: true })
            Log.Info(`Migration ${Step.Key} done! ${Object.entries(result).map(([k, v]) => `${k}: ${v}`).join(' | ')}`)
        } catch (err) {
            //The next steps wait, everything is tried again on next start
            Log.Error(`Migration ${Step.Key} failed, it will try again on next start:`, err)
            break
        }
    }

    await BuildIndexes()
}

async function MigrateV2() {
    const GuildIds = await KnownGuildIds()
    const merged = await DedupeLevels()
    const howgay = await MigrateHowgay(GuildIds)
    const omikuji = await MigrateOmikuji(GuildIds)
    return { merged, howgay, omikuji }
}

async function MigrateV3() {
    return { ...await MigrateQuickMath(), ...await MigrateGame2048() }
}

// Scores were saved as text ("12.5") and text can't be sorted ("9" > "100").
// A user + difficulty with several documents keeps the best one
async function MigrateQuickMath() {
    const docs = await QuickMathDb.collection.find().toArray()
    const best = new Map(), duplicates = []
    for (const d of docs) {
        const key = `${d.UserID}-${d.GameKey}`, score = Number(d.Score) || 0
        const kept = best.get(key)
        if (!kept) best.set(key, { ...d, score })
        else if (score > kept.score) {
            duplicates.push(kept._id)
            best.set(key, { ...d, score })
        } else duplicates.push(d._id)
    }

    const ops = [...best.values()].map(d => ({ updateOne: { filter: { _id: d._id }, update: { $set: { Score: d.score, Level: Number(d.Level) || 0 } } } }))
    if (ops.length) await QuickMathDb.collection.bulkWrite(ops, { ordered: false })
    if (duplicates.length) await QuickMathDb.collection.deleteMany({ _id: { $in: duplicates } })
    return { quickmath: ops.length, quickmathDuplicates: duplicates.length }
}

// Game 2048 only kept the current game of each player: it becomes their first best score of that mode
async function MigrateGame2048() {
    const saved = await Game2048Db.find({ 'gameStats.scores.current': { $gt: 0 } }).lean()
    const ops = saved.filter(d => d.guildID && d.userID && d.gameStats?.mode).map(d => ({
        updateOne: {
            filter: { guildID: d.guildID, userID: d.userID, mode: d.gameStats.mode },
            update: {
                $setOnInsert: {
                    score: d.gameStats.scores.current,
                    tile: Math.max(0, ...(d.gameStats.board?.current || []).flat()),
                    moves: d.gameStats.moveCount || 0,
                    date: Number(d.gameStats.timestamp) || Date.now()
                }
            },
            upsert: true
        }
    }))
    if (ops.length) await Game2048Best.bulkWrite(ops, { ordered: false })
    return { game2048: ops.length }
}

// Old stats saved the server ID as a Number, which breaks 18-19 digit IDs.
// Real IDs (strings) are collected here and matched with Number(id) === oldNumber
async function KnownGuildIds() {
    const ids = new Set(await Level.distinct('GuildID'))
    Object.keys(RankingGuilds.Guilds).forEach(id => ids.add(id))
    if (process.env.GUILD_ID) ids.add(process.env.GUILD_ID)
    const bonus = await mongoose.connection.db.collection('omikujibonus').distinct('GuildID').catch(() => [])
    bonus.forEach(id => ids.add(String(id)))
    return [...ids].filter(Boolean)
}

function ResolveGuildId(oldId, GuildIds) {
    if (typeof oldId === 'string' && /^\d+$/.test(oldId)) return oldId
    return GuildIds.find(id => Number(id) === Number(oldId)) ?? null
}

async function DedupeLevels() {
    const groups = await Level.aggregate([
        { $group: { _id: { GuildID: '$GuildID', UserID: '$UserID' }, ids: { $push: '$_id' }, count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } }
    ])

    let merged = 0
    for (const group of groups) {
        const docs = await Level.find({ _id: { $in: group.ids } }).lean()
        docs.sort((a, b) => (b.total || 0) - (a.total || 0))
        const [keep, ...rest] = docs

        // Keep the doc with the most EXP, but don't lose a background or a restriction from the others
        const background = [keep, ...rest].find(d => d.background && d.background !== 'none')?.background || 'none'
        const restrict = [keep, ...rest].find(d => ['Code-1', 'Code-2', 'Code-3'].includes(d.restrict))?.restrict || keep.restrict || 'Code-0'

        await Level.updateOne({ _id: keep._id }, { $set: { background, restrict } })
        await Level.deleteMany({ _id: { $in: rest.map(d => d._id) } })
        merged += rest.length
    }
    return merged
}

async function MigrateHowgay(GuildIds) {
    const OldDocs = await mongoose.connection.db.collection('howgaylists').find().toArray()
    let users = 0

    for (const doc of OldDocs) {
        const GuildID = ResolveGuildId(doc.GuildId, GuildIds)
        if (!GuildID) {
            Log.Warn(`Howgay migration: cannot find the real server ID of ${doc.GuildId}, skipped`)
            continue
        }

        const UserOps = (doc.UserRecords || []).filter(r => r?.id).map(r => ({
            updateOne: {
                filter: { GuildID, UserID: String(r.id) },
                update: {
                    $setOnInsert: {
                        Total: Number(r.total?.normal) || 0,
                        Special: Number(r.total?.special) || 0,
                        Single: (r.values?.run?.nonavg || []).slice(0, 100).map(Number),
                        Average: (r.values?.run?.avg || []).slice(0, 100).map(Number)
                    }
                },
                upsert: true
            }
        }))
        if (UserOps.length) await HowgayUser.bulkWrite(UserOps, { ordered: false })
        users += UserOps.length

        // TypeRecords = [ { 0: { name, value }... }, { '32.0': count... } ]
        const [NormalOld = {}, SpecialOld = {}] = doc.TypeRecords || []
        const Normal = {}, Special = {}
        for (const [i, v] of Object.entries(NormalOld)) Normal[i] = Number(v?.value) || 0
        for (const [k, v] of Object.entries(SpecialOld)) Special[String(k).replace('.', '_')] = Number(v) || 0

        await HowgayGuild.updateOne({ GuildID }, { $setOnInsert: { Normal, Special } }, { upsert: true })
    }
    return users
}

// Old omikuji record: { 'C-Tier': n, ..., 'SS-Tier': [a, b, c], 'EX-Tier': n }
function OmikujiCounts(record) {
    const Counts = {}
    for (const Tier of OmikujiConfig.Key) {
        const value = record?.[Tier]
        if (Array.isArray(value)) {
            Counts[Tier] = value.reduce((a, b) => a + (Number(b) || 0), 0)
            value.forEach((n, i) => Counts[`${Tier}_${i}`] = Number(n) || 0)
        } else {
            Counts[Tier] = Number(value) || 0
        }
    }
    return Counts
}

async function MigrateOmikuji(GuildIds) {
    const OldDocs = await mongoose.connection.db.collection('omikujis').find().toArray()
    let users = 0

    for (const doc of OldDocs) {
        const GuildID = ResolveGuildId(doc.GuildId, GuildIds)
        if (!GuildID) {
            Log.Warn(`Omikuji migration: cannot find the real server ID of ${doc.GuildId}, skipped`)
            continue
        }

        const UserOps = (doc.UserRecords || []).filter(r => r?.UserID).map(r => ({
            updateOne: {
                filter: { GuildID, UserID: String(r.UserID) },
                update: { $setOnInsert: { Counts: OmikujiCounts(r) } },
                upsert: true
            }
        }))
        if (UserOps.length) await OmikujiUser.bulkWrite(UserOps, { ordered: false })
        users += UserOps.length

        const ServerRecord = (doc.TypeRecords || [])[0]
        if (ServerRecord) await OmikujiGuild.updateOne({ GuildID }, { $setOnInsert: { Counts: OmikujiCounts(ServerRecord) } }, { upsert: true })
    }
    return users
}

// /quick-math best scores without a server -> the main server (in Miosha's time the minigames were Lazy Gang only)
async function MigrateV4() {
    if (!process.env.GUILD_ID) throw new Error('GUILD_ID is not set in .env')
    const result = await QuickMathDb.collection.updateMany({ GuildID: { $exists: false } }, { $set: { GuildID: process.env.GUILD_ID } })
    return { quickmath: result.modifiedCount }
}

// Unlocked rank cards without a server -> the main server. Several documents of the same user are merged
// (written first, the old ones deleted after: a crash in between just runs it again)
async function MigrateV5() {
    if (!process.env.GUILD_ID) throw new Error('GUILD_ID is not set in .env')
    const docs = await UserCards.collection.find({ GuildID: { $exists: false } }).toArray()
    const byUser = new Map()
    for (const doc of docs) byUser.set(doc.UserID, [...(byUser.get(doc.UserID) || []), doc])
    for (const [UserID, list] of byUser) {
        const Cards = [...new Set(list.flatMap(doc => doc.Cards || []))]
        await UserCards.collection.updateOne({ GuildID: process.env.GUILD_ID, UserID }, { $addToSet: { Cards: { $each: Cards } } }, { upsert: true })
        await UserCards.collection.deleteMany({ _id: { $in: list.map(doc => doc._id) } })
    }
    return { usercards: docs.length, users: byUser.size }
}

// /how-gay all-time stats of each checked user, from what is kept: the 100 recent results of each kind (Single / Average).
// Exact for users with 100 checks of a kind or fewer; older results of busier users are gone. Only documents
// without all-time stats are written, so a check made before this ran is never counted twice
async function MigrateV6() {
    const docs = await HowgayUser.collection.find({ SingleCounts: { $exists: false }, AverageCounts: { $exists: false } }).toArray()
    const ops = []
    for (const doc of docs) {
        const set = {}
        for (const Kind of ['Single', 'Average']) {
            const list = (doc[Kind] || []).map(Number).filter(Number.isFinite)
            if (!list.length) continue
            const counts = {}
            for (const value of list) {
                const { tier } = HowgayEvaluate(Math.round(value * 10000))
                counts[tier] = (counts[tier] || 0) + 1
            }
            set[`${Kind}Counts`] = counts
            set[`${Kind}SumTicks`] = list.reduce((n, value) => n + Math.round(value * 10000), 0)
            set[`${Kind}Min`] = Math.min(...list)
            set[`${Kind}Max`] = Math.max(...list)
        }
        if (Object.keys(set).length) ops.push({ updateOne: { filter: { _id: doc._id }, update: { $set: set } } })
    }
    if (ops.length) await HowgayUser.collection.bulkWrite(ops, { ordered: false })
    return { howgayUsers: ops.length }
}

// First global EXP of every user = their EXP of all the ranking servers together (every point ever earned that is still saved).
// Set, not added: if a try failed and people chatted since, their server EXP already has those points too
async function MigrateV7() {
    const docs = await Level.collection.find({ GuildID: { $in: Object.keys(RankingGuilds.Guilds) } }).toArray()
    const done = new Set((await GlobalExp.collection.find({ Seeded: true }).toArray()).map(doc => doc.UserID))
    const ops = MergeServers(docs).filter(u => !done.has(u.UserID))
        .map(({ UserID, ...global }) => ({ updateOne: { filter: { UserID }, update: { $set: { ...global, Seeded: true } }, upsert: true } }))
    if (ops.length) await GlobalExp.collection.bulkWrite(ops, { ordered: false })
    return { globalUsers: ops.length }
}

// /how-gay special cases of each checked user (<Kind>Special), from the 100 recent results of each kind: before, only how many
// there were in total was saved. Users who already have them are skipped, nothing is counted twice
async function MigrateV8() {
    const docs = await HowgayUser.collection.find({ SingleSpecial: { $exists: false }, AverageSpecial: { $exists: false } }).toArray()
    const ops = []
    for (const doc of docs) {
        const set = {}
        for (const Kind of ['Single', 'Average']) {
            const counts = {}
            for (const value of (doc[Kind] || []).map(Number).filter(Number.isFinite)) {
                const { special } = HowgayEvaluate(Math.round(value * 10000))
                if (special) counts[SpecialDbKey(special)] = (counts[SpecialDbKey(special)] || 0) + 1
            }
            if (Object.keys(counts).length) set[`${Kind}Special`] = counts
        }
        if (Object.keys(set).length) ops.push({ updateOne: { filter: { _id: doc._id }, update: { $set: set } } })
    }
    if (ops.length) await HowgayUser.collection.bulkWrite(ops, { ordered: false })
    return { howgayUsers: ops.length }
}

// `level` + `exp` were a copy of what `total` says, with the old curve. They go, `total` (every point ever earned) isn't touched.
// The old numbers are saved in backups/ first (it throws when it can't be written: nothing is changed then).
// A document without a total (older than that field) gets the EXP its level stands for with the OLD curve, nobody starts at 0
async function MigrateV9() {
    const docs = await Level.collection.find({ $or: [{ level: { $exists: true } }, { exp: { $exists: true } }] }).toArray()
    if (!docs.length) return { cleaned: 0, higher: 0, repaired: 0 }
    SaveBackup('levels-before-v2', { Users: docs.map(({ GuildID, UserID, total, level, exp }) => ({ GuildID, UserID, total, level, exp })) })
    const OldTotal = ({ level = 0, exp = 0 }) => Array.from({ length: level }, (_, l) => 500 + Math.floor(3 * l * l + 1.5 * l)).reduce((a, b) => a + b, 0) + exp
    let higher = 0, repaired = 0
    const ops = docs.map(doc => {
        const missing = !Number.isFinite(doc.total), total = (missing) ? OldTotal(doc) : doc.total
        if (missing) repaired++
        if (FromTotal(total).level > (doc.level || 0)) higher++
        return { updateOne: { filter: { _id: doc._id }, update: { $unset: { level: '', exp: '' }, ...((missing) ? { $set: { total } } : {}) } } }
    })
    await Level.collection.bulkWrite(ops, { ordered: false })
    return { cleaned: ops.length, higher, repaired }
}

// v2.0.0 (owner's choice, only this once: no gift with any later version): 3000 EXP for everybody who is in the database, on every
// server's board and on the global one (its own number). The same for all, so nobody's rank changes, and `ReachedAt` isn't touched
// on purpose: people with the same EXP stay in the same order.
// `GiftV2` on a document = it got the gift: when a try stops halfway, the next one skips it
const GIFT = 3000
async function MigrateV10() {
    const Guilds = Object.keys(RankingGuilds.Guilds)
    const servers = await Level.collection.find({ GuildID: { $in: Guilds } }).toArray()
    const global = await GlobalExp.collection.find({}).toArray()
    if (!servers.length && !global.length) return { serverGifts: 0, globalGifts: 0 }
    SaveBackup('exp-before-gift', {
        Users: servers.map(({ GuildID, UserID, total, GiftV2 }) => ({ GuildID, UserID, total, GiftV2 })),
        Global: global.map(({ UserID, total, Servers, GiftV2 }) => ({ UserID, total, Servers, GiftV2 }))
    })

    const Ops = (docs, Update) => docs.filter(doc => doc.GiftV2 === undefined)
        .map(doc => ({ updateOne: { filter: { _id: doc._id, GiftV2: { $exists: false } }, update: Update(doc) } }))
    const ServerOps = Ops(servers, () => ({ $inc: { total: GIFT }, $set: { GiftV2: GIFT } }))
    //Shared between the servers like the EXP they already have, the parts still add up to the total
    const GlobalOps = Ops(global, ({ total = 0, Servers }) => ({ $set: { total: total + GIFT, Servers: ShareOut(Servers, total + GIFT, Guilds[0]), GiftV2: GIFT } }))
    if (ServerOps.length) await Level.collection.bulkWrite(ServerOps, { ordered: false })
    if (GlobalOps.length) await GlobalExp.collection.bulkWrite(GlobalOps, { ordered: false })
    return { serverGifts: ServerOps.length, globalGifts: GlobalOps.length }
}

// v2.4.0 ran from this moment on (its announcement on the main server) and didn't mark its scores yet: everything before it was typed
const CHOICE_FROM = Date.parse('2026-12-31T00:52:30Z')
async function MigrateV12() {
    const result = await QuickMathDb.collection.updateMany({ Mode: { $exists: false }, Date: { $gte: CHOICE_FROM } }, { $set: { Mode: 'choice' } })
    return { quickmathChoice: result.modifiedCount }
}

// v2.16.0 ran from this moment on (its announcement): a level has 10 questions since then, 20 before it. Levels and scores aren't touched, only
// the new field is written: the newer ones first, so what is left over are the old ones, also when a try stopped halfway.
// Also the copies of games Seia left in the middle: their result is given after this
const SHORT_LEVELS_FROM = Date.parse('2027-01-01T04:51:00Z')
async function MigrateV13() {
    const Mark = async (Model, field, date, which = {}) => {
        const Open = { ...which, [field]: { $exists: false } }
        const short = await Model.collection.updateMany({ ...Open, [date]: { $gte: SHORT_LEVELS_FROM } }, { $set: { [field]: 10 } })
        const long = await Model.collection.updateMany(Open, { $set: { [field]: 20 } })
        return [short.modifiedCount, long.modifiedCount]
    }
    const [short, long] = await Mark(QuickMathDb, 'PerLevel', 'Date')
    const copies = await Mark(RunningGame, 'Data.PerLevel', 'SavedAt', { Kind: 'solo' })
    return { levelsOf10: short, levelsOf20: long, runningCopies: copies[0] + copies[1] }
}

// createIndexes only adds missing indexes, it never drops anything
async function BuildIndexes() {
    for (const Model of Object.values(mongoose.models)) {
        try {
            await Model.createIndexes()
        } catch (err) {
            Log.Error(`Cannot build indexes for ${Model.modelName}:`, err)
        }
    }
}

module.exports = { RunMigrations }
