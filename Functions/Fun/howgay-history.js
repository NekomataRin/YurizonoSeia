const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const wait = require('node:timers/promises').setTimeout

const { HowgayUser, HowgayGuild } = require('../../Database/Fun/howgay')
const HowgayConfig = require('../../Assets/Howgay/config')
const Rejected = require('../../Assets/Howgay/rejected')
const RankingGuilds = require('../../Utils/Ranking/guilds')
const { Evaluate, SpecialDbKey } = require('./howgay')
const { SaveBackup } = require('../../Utils/backup')
const Log = require('../../Utils/logger')

/*
The lost stats of /how-gay (v2.3.0, owner's wish), counted again from Seia's own messages: every answer says who was checked and the
result. The database only had what came after its last restart from zero + the 100 recent results of each kind.
- Only once (marker KEY in `seiameta`), in the background after the login. Only the servers Seia supports (Utils/Ranking/guilds.js: Lazy
  Gang + All Factor, owner's choice), not the emoji servers or old ones. Only reads messages of Seia herself, 25 per request. Where it is = backups/howgay-history.json, so a restart goes on from there
- Every number of the database and every number counted here is something that really happened, so the bigger one is always right:
  nothing is added up, a result can't count twice, running it again changes nothing. Deleted messages can't come back
- Not for the people in Assets/Howgay/rejected.js (owner's rule), nor for bots
- The old numbers are saved in backups/ first
- /how-gay is paused only while the numbers are written (less than a minute, Alone), not during the hour of reading: a check made then is
  read as well. /how-gay-stats-reset waits until all of it is done (Restoring), else what was deleted would come back
*/
const KEY = 'v11-2026-12-howgay-history'
const STATE = path.join(__dirname, '..', '..', 'backups', 'howgay-history.json')
const PAGE = 25, SAVE_EVERY = 20, TRIES = 5, RETRY = 10 * 60 * 1000
const Kinds = ['Single', 'Average']

// "▸ The calculated gayness of <@id> is `47.5%`": the same line in every version since the first one (## at the start before v1.3.0,
// "TĐộ gay" = an old typo). The lines of the 3 rolls start with "▸ **Attempt 1:**", they aren't results
const RESULT = /^(?:##.* - |▸ )(?:T?Độ gay( sau khi tính toán)? của|The( calculated)? gayness of) <@!?(\d{17,20})> (?:là|is) `(\d{1,3}(?:\.\d{1,4})?)%`/m

// -> [message ID, user ID, kind (0 = Single, 1 = Average), result in 0.0001%], null = the message isn't a result
function ReadResult(message) {
    const hit = message.embeds?.[0]?.description?.match(RESULT)
    if (!hit) return null
    const ticks = Math.round(Number(hit[4]) * 10000)
    return (ticks < HowgayConfig.NormalCases.at(-1).Max * 10000) ? [message.id, hit[3], (hit[1] || hit[2]) ? 1 : 0, ticks] : null
}

const Newer = (a, b) => (BigInt(a) > BigInt(b)) ? a : b, Older = (a, b) => (BigInt(a) < BigInt(b)) ? a : b

// One page of Seia's messages on a server. Discord may answer "not ready yet" the first time
async function Search(client, GuildID, query) {
    for (let i = 0; i < 20; i++) {
        const data = await client.rest.get(`/guilds/${GuildID}/messages/search`, { query: new URLSearchParams({ author_id: client.user.id, sort_by: 'timestamp', limit: PAGE, ...query }) })
        if (data.messages) return data.messages.flat()
        await wait(Math.max(data.retry_after || 0, 2) * 1000, null, { ref: false })
    }
    throw new Error('Discord\'s search isn\'t ready')
}

// Reads a server from the newest message to the oldest, then what was sent meanwhile. Here = its part of the state:
// { New: newest ID read, Old: oldest ID read, Done: the oldest one was reached, Results }
async function ReadServer(client, GuildID, Here, Save) {
    // -> false when there was nothing on the page that isn't read yet
    const Take = (list) => {
        const { New, Old } = Here, fresh = list.filter(m => !New || Newer(m.id, New) !== New || Older(m.id, Old) !== Old)
        for (const message of fresh) {
            Here.New = (Here.New) ? Newer(Here.New, message.id) : message.id
            Here.Old = (Here.Old) ? Older(Here.Old, message.id) : message.id
            const result = ReadResult(message)
            if (result) Here.Results.push(result)
        }
        return fresh.length > 0
    }
    for (let page = 1; !Here.Done; page++) {
        Here.Done = !Take(await Search(client, GuildID, { sort_order: 'desc', ...(Here.Old) ? { max_id: Here.Old } : {} }))
        if (Here.Done || page % SAVE_EVERY === 0) Save()
    }
    while (Here.New && Take(await Search(client, GuildID, { sort_order: 'asc', min_id: Here.New })));
}

const Nothing = () => ({ N: 0, Counts: {}, SumTicks: 0, Min: Infinity, Max: -Infinity, Special: {}, Recent: [] })
function Count(Mine, ticks) {
    const { value, tier, special } = Evaluate(ticks)
    Mine.N++
    Mine.Counts[tier] = (Mine.Counts[tier] || 0) + 1
    Mine.SumTicks += ticks
    Mine.Min = Math.min(Mine.Min, value)
    Mine.Max = Math.max(Mine.Max, value)
    if (special) Mine.Special[SpecialDbKey(special)] = (Mine.Special[SpecialDbKey(special)] || 0) + 1
}

// Results -> user ID -> { Single, Average }: like the fields of the database (Counts, SumTicks...) + N = how many
function CountUp(Results) {
    const Users = new Map(), Seen = new Set()
    for (const [id, UserID, kind, ticks] of [...Results].sort((a, b) => (BigInt(a[0]) < BigInt(b[0])) ? 1 : -1)) {
        if (Seen.has(id) || Rejected[UserID]) continue
        Seen.add(id)
        if (!Users.has(UserID)) Users.set(UserID, {})
        const Mine = Users.get(UserID)[Kinds[kind]] ??= Nothing()
        Count(Mine, ticks)
        if (Mine.Recent.length < HowgayConfig.KeepRecent) Mine.Recent.push(ticks / 10000)
    }
    return Users
}

// + the checks that are only in the database yet (made after the last page was read, Discord's search is a little behind too): the
// ones above the newest result that was read, in the recent results of the document
function WithLatest(doc, Mine) {
    const All = {}
    for (const Kind of Kinds.filter(k => Mine[k])) {
        const Got = structuredClone(Mine[Kind]), list = doc[Kind] ?? [], Same = (a, b) => a === undefined || b === undefined || a === b
        const at = list.findIndex((value, i) => value === Got.Recent[0] && Same(list[i + 1], Got.Recent[1])), Later = list.slice(0, Math.max(at, 0))
        for (const value of Later) Count(Got, Math.round(value * 10000))
        Got.Recent = [...Later, ...Got.Recent].slice(0, HowgayConfig.KeepRecent)
        All[Kind] = Got
    }
    return All
}

const Sum = (map) => Object.values(map ?? {}).reduce((n, v) => n + v, 0)
const Biggest = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(key => [key, Math.max(a[key] || 0, b[key] || 0)]))

// What changes in the document of a user (doc = {} when there's none), null = the database already has all of it.
// A kind is taken as a whole from the side that counted more results, so its mean still fits its counts
function Better(doc, Mine) {
    const set = {}, All = { n: 0, special: 0 }
    for (const Kind of Kinds) {
        const Got = Mine[Kind], had = Sum(doc[`${Kind}Counts`]), Special = Biggest(doc[`${Kind}Special`], Got?.Special)
        All.n += Math.max(had, Got?.N ?? 0)
        All.special += Sum(Special)
        if (!Got) continue
        if (Got.N > had) {
            set[`${Kind}Counts`] = Got.Counts
            set[`${Kind}SumTicks`] = Got.SumTicks
            if (Got.Recent.length > (doc[Kind]?.length ?? 0)) set[Kind] = Got.Recent
        }
        if (!(doc[`${Kind}Min`] <= Got.Min)) set[`${Kind}Min`] = Got.Min
        if (!(doc[`${Kind}Max`] >= Got.Max)) set[`${Kind}Max`] = Got.Max
        if (Sum(Special) > Sum(doc[`${Kind}Special`])) set[`${Kind}Special`] = Special
    }
    if (All.n > (doc.Total || 0)) set.Total = All.n
    if (All.special > (doc.Special || 0)) set.Special = All.special
    return (Object.keys(set).length) ? set : null
}

// Writes what was counted on one server. -> { users: documents changed, results: checks that came back }
async function Write(client, GuildID, Results) {
    const Users = CountUp(Results)
    for (const UserID of [...Users.keys()]) {
        const user = await client.users.fetch(UserID).catch(err => { if (err.code === 10013) return null; throw err })      // 10013 = the account is gone
        if (user?.bot) Users.delete(UserID)
    }

    let users = 0, results = 0
    for (const [UserID, Read] of Users) {
        //Checked at this very moment: their document isn't the one that was read anymore, so read it again
        for (let i = 0; i < TRIES; i++) {
            const doc = await HowgayUser.collection.findOne({ GuildID, UserID }), Mine = WithLatest(doc ?? {}, Read), set = Better(doc ?? {}, Mine)
            Users.set(UserID, Mine)
            if (!set) break
            const done = (doc)
                ? (await HowgayUser.collection.updateOne({ _id: doc._id, Total: doc.Total }, { $set: set })).matchedCount
                : (await HowgayUser.collection.updateOne({ GuildID, UserID }, { $setOnInsert: set }, { upsert: true })).upsertedCount
            if (!done) continue
            users++
            results += Math.max((set.Total ?? 0) - (doc?.Total ?? 0), 0)
            break
        }
    }

    //The server's own numbers
    const Normal = {}, Special = {}
    for (const Mine of Users.values()) for (const Kind of Kinds) {
        for (const [tier, n] of Object.entries(Mine[Kind]?.Counts ?? {})) Normal[`Normal.${tier}`] = (Normal[`Normal.${tier}`] || 0) + n
        for (const [key, n] of Object.entries(Mine[Kind]?.Special ?? {})) Special[`Special.${key}`] = (Special[`Special.${key}`] || 0) + n
    }
    if (Users.size) await HowgayGuild.collection.updateOne({ GuildID }, { $max: { ...Normal, ...Special } }, { upsert: true })
    return { users, results }
}

// Checks of /how-gay that are running, and the pause while the numbers are written
let writing = false, checks = 0, restoring = true
// A check starts. -> null = paused, else what to call once it's saved
function StartCheck() {
    if (writing) return null
    checks++
    let open = true
    return () => {
        if (open) checks--
        open = false
    }
}
// Do() while no check runs: new ones are refused, the ones that started before are waited for (30s at most)
async function Alone(Do) {
    writing = true
    try {
        for (let i = 0; checks > 0 && i < 60; i++) await wait(500, null, { ref: false })
        return await Do()
    } finally {
        writing = false
    }
}
// Not all of it is done yet (on every start until it was looked up once)
const Restoring = () => restoring

async function Run(client) {
    const Meta = mongoose.connection.db.collection('seiameta')
    if (await Meta.findOne({ _id: KEY })) {
        restoring = false
        return
    }

    let State = {}
    try { State = JSON.parse(fs.readFileSync(STATE, 'utf8')) } catch { }        // none yet, or cut off: from the start
    const Save = () => {
        fs.mkdirSync(path.dirname(STATE), { recursive: true })
        fs.writeFileSync(`${STATE}.new`, JSON.stringify(State))
        fs.renameSync(`${STATE}.new`, STATE)
    }

    Log.Info('/how-gay: counting the old results from Seia\'s own messages, in the background...')
    const Guilds = Object.keys(RankingGuilds.Guilds).filter(id => client.guilds.cache.has(id))
    for (const GuildID of Guilds) {
        State[GuildID] ??= { New: null, Old: null, Done: false, Results: [] }
        await ReadServer(client, GuildID, State[GuildID], Save).catch(err => {
            if (err.status !== 403) throw err
            State[GuildID].Closed = true
            Log.Warn(`/how-gay: Seia can't read the old messages of ${client.guilds.cache.get(GuildID)?.name ?? GuildID}: ${err.message}`)
        })
    }
    Save()
    //Who is a bot: asked before the pause, discord.js remembers it
    for (const id of new Set(Guilds.flatMap(GuildID => State[GuildID].Results.map(r => r[1])))) await client.users.fetch(id).catch(() => null)

    const { file, All } = await Alone(() => WriteAll(client, Guilds, State, Save))
    await Meta.updateOne({ _id: KEY }, { $set: { doneAt: new Date(), ...All } }, { upsert: true })
    restoring = false
    fs.rmSync(STATE, { force: true })
    Log.Info(`/how-gay: ${All.results} old results are back for ${All.users} people (the numbers before: backups/${file})`)
}
// What was sent since the last page, the backup, then the numbers
async function WriteAll(client, Guilds, State, Save) {
    for (const GuildID of Guilds) if (!State[GuildID].Closed) await ReadServer(client, GuildID, State[GuildID], Save)
    const file = SaveBackup('howgay-before-history', { users: await HowgayUser.collection.find().toArray(), guilds: await HowgayGuild.collection.find().toArray() })
    const All = { users: 0, results: 0 }
    for (const GuildID of Guilds) {
        const { users, results } = await Write(client, GuildID, State[GuildID].Results)
        All.users += users
        All.results += results
    }
    return { file, All }
}

// Runs in the background. clientReady can come again after a reconnect: only once per start
let started = false
async function RestoreHowgay(client) {
    if (started) return
    started = true
    for (let i = 1; i <= TRIES; i++) {
        try {
            return await Run(client)
        } catch (err) {
            if (i === TRIES) return Log.Error('/how-gay: old results not counted yet, it goes on at the next start:', err)
            Log.Warn(`/how-gay: old results not counted yet, it goes on in 10 minutes: ${err.message}`)
            await wait(RETRY, null, { ref: false })
        }
    }
}

module.exports = { RestoreHowgay, StartCheck, Restoring, ReadResult, CountUp, Better, Write, ReadServer }
