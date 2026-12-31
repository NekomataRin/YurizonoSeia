const Level = require('../../Database/Ranking/Leveling')
const GlobalExp = require('../../Database/Ranking/global-exp')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { SaveBackup } = require('../../Utils/backup')
const { Guilds } = require('../../Utils/Ranking/guilds')
const { GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')
const { FindCard, RankCards } = require('../../Assets/RankCards')

// Every write of the global EXP goes through this file, so `Servers` always adds up to `total`

// EXP from a message: `amount` earned on a server, at = Discord's time of the message. -> their new total, null when it wasn't saved
async function AddGlobalExp(UserID, GuildID, amount, at) {
    const Add = () => GlobalExp.findOneAndUpdate({ UserID }, { $inc: { total: amount, [`Servers.${GuildID}`]: amount }, $set: { ReachedAt: at } }, { upsert: true, new: true }).lean()
    try {
        //First EXP ever on 2 servers at the same moment: one of them finds the document already made, once more is enough
        return (await Add().catch(err => { if (err.code !== 11000) throw err; return Add() })).total
    } catch (err) {
        //The server's EXP is already saved, level ups must go on
        Log.Error(`Global EXP of ${UserID} (+${amount}) not saved:`, err)
        return null
    }
}

// Shares a new total between the servers like the old one was ({ guildId: exp }), nothing earned yet = all on `GuildID`
function ShareOut(Servers, total, GuildID) {
    const parts = Object.entries(Servers || {}).filter(([, exp]) => exp > 0).sort((a, b) => b[1] - a[1])
    const sum = parts.reduce((n, [, exp]) => n + exp, 0)
    if (!sum) return { [GuildID]: total }
    const shared = parts.map(([id, exp]) => [id, Math.floor(exp / sum * total)])
    shared[0][1] += total - shared.reduce((n, [, exp]) => n + exp, 0)
    return Object.fromEntries(shared.filter(([, exp]) => exp > 0))
}

// /exp-set scope:Global. Returns the total before (null = no global EXP yet)
async function SetGlobalExp(UserID, GuildID, total) {
    const before = await GlobalExp.findOne({ UserID }).lean()
    await GlobalExp.updateOne({ UserID }, { $set: { total, Servers: ShareOut(before?.Servers, total, GuildID), ReachedAt: Clock.Now() } }, { upsert: true })
    return before?.total ?? null
}

// /data-transfer: what the old account earned on this server goes to the new one (the other servers' part stays). Returns how much
async function MoveGlobalExp(OldID, NewID, GuildID) {
    const old = await GlobalExp.findOne({ UserID: OldID }).lean()
    const amount = old?.Servers?.[GuildID] || 0
    if (amount <= 0) return 0
    await GlobalExp.updateOne({ UserID: OldID }, { $inc: { total: -amount }, $unset: { [`Servers.${GuildID}`]: '' } })
    await GlobalExp.updateOne({ UserID: NewID }, { $inc: { total: amount, [`Servers.${GuildID}`]: amount }, $set: { ReachedAt: Clock.Now() } }, { upsert: true })
    return amount
}

// /leaderboard-reset scope:Global: everyone back to 0 on every server, after a backup (throws = nothing deleted)
async function ResetGlobalExp(By) {
    const Users = await GlobalExp.find().lean()
    const file = SaveBackup('global-exp', { By, Users })
    const { deletedCount } = await GlobalExp.deleteMany({})
    return { file, deletedCount }
}

/*
Rank card of a user on the global pictures (/rank and /leaderboard scope:Global, always the same one): the card equipped on one
of their servers, the one where they earned the most among those that have a card. No card anywhere = the default one without
its title. docs = ranking documents of the user, a Code-1 penalty (default card forced) counts as no card on that server
*/
const NoCard = { ...RankCards[0], Title: '' }
function GlobalCard(Servers, docs) {
    const Earned = (doc) => Servers?.[doc.GuildID] || 0
    const Best = docs.filter(doc => doc.restrict !== 'Code-1' && FindCard(doc.background) !== RankCards[0]).sort((a, b) => Earned(b) - Earned(a))[0]
    return (Best) ? FindCard(Best.background) : NoCard
}

// Ranking documents of one user, for GlobalCard
const CardDocsOf = (UserID) => Level.find({ UserID, GuildID: { $in: Object.keys(Guilds) } }).select('GuildID UserID background restrict').lean()

// The card of one user on the global pictures, without their rank (works without any global EXP too)
async function GlobalCardOf(UserID) {
    const [Me, Docs] = await Promise.all([GlobalExp.findOne({ UserID }).select('-_id Servers').lean(), CardDocsOf(UserID)])
    return GlobalCard(Me?.Servers, Docs)
}

// The global board, same order as a server board: higher total first, same total = whoever reached it first
async function GlobalRanking() {
    const [Users, Docs] = await Promise.all([
        GlobalExp.find({ total: { $gt: 0 } }).sort({ total: -1, ReachedAt: 1, _id: 1 }).lean(),
        Level.find({ GuildID: { $in: Object.keys(Guilds) } }).select('GuildID UserID background restrict').lean()
    ])
    const DocsOf = new Map()
    for (const doc of Docs) DocsOf.set(doc.UserID, [...(DocsOf.get(doc.UserID) ?? []), doc])
    return Users.map(u => ({ UserID: u.UserID, total: u.total, ...GlobalFromTotal(u.total), card: GlobalCard(u.Servers, DocsOf.get(u.UserID) ?? []) }))
}

// One user of that board: { Rank, total, level, exp, card }, null = no global EXP yet
async function GlobalRankOf(UserID) {
    const Me = await GlobalExp.findOne({ UserID }).lean()
    if (!(Me?.total > 0)) return null
    const [Ahead, Tied, Docs] = await Promise.all([
        GlobalExp.countDocuments({ total: { $gt: Me.total } }),
        GlobalExp.find({ total: Me.total }).sort({ ReachedAt: 1, _id: 1 }).select('-_id UserID').lean(),
        CardDocsOf(UserID)
    ])
    return { Rank: Ahead + Math.max(Tied.findIndex(d => d.UserID === UserID), 0) + 1, total: Me.total, ...GlobalFromTotal(Me.total), card: GlobalCard(Me.Servers, Docs) }
}

// Migration v7: ranking documents of every server -> the first global EXP of each user { UserID, total, Servers, ReachedAt? }
function MergeServers(docs) {
    const Users = new Map()
    for (const doc of docs) {
        if (!(doc.total > 0)) continue
        const u = Users.get(doc.UserID) ?? { UserID: doc.UserID, total: 0, Servers: {} }
        u.total += doc.total
        u.Servers[doc.GuildID] = (u.Servers[doc.GuildID] || 0) + doc.total
        //Reached when the last of its parts was (missing = before dates were saved)
        if (doc.ReachedAt) u.ReachedAt = Math.max(u.ReachedAt ?? 0, doc.ReachedAt)
        Users.set(doc.UserID, u)
    }
    return [...Users.values()]
}

module.exports = { AddGlobalExp, SetGlobalExp, MoveGlobalExp, ResetGlobalExp, GlobalRanking, GlobalRankOf, GlobalCard, GlobalCardOf, MergeServers, ShareOut }
