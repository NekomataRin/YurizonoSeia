const Level = require('../../Database/Ranking/Leveling')
const { Guilds } = require('../../Utils/Ranking/guilds')
const { GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')

/*
Global EXP of every user = their EXP of all the ranking servers (Utils/Ranking/guilds.js) together, level on its own curve.
Always computed from the servers' documents, never saved: /exp-set, /leaderboard-reset, /data-transfer count right away.
Same order as a server board: higher total first, same total = whoever reached it first.
background / restrict = the ones of the server where the user has the most EXP, Servers = [{ GuildID, total }] best first
*/
function MergeServers(docs) {
    const Users = new Map()
    for (const doc of docs) {
        if (!(doc.total > 0)) continue
        const u = Users.get(doc.UserID) ?? { UserID: doc.UserID, total: 0, ReachedAt: 0, Servers: [] }
        u.total += doc.total
        //The total was reached when the last of its parts was (missing = before dates were saved)
        u.ReachedAt = Math.max(u.ReachedAt, doc.ReachedAt ?? 0)
        u.Servers.push(doc)
        Users.set(doc.UserID, u)
    }
    return [...Users.values()].map(u => {
        const Servers = u.Servers.sort((a, b) => b.total - a.total)
        return {
            ...u, ...GlobalFromTotal(u.total),
            background: Servers[0].background, restrict: Servers[0].restrict,
            Servers: Servers.map(s => ({ GuildID: s.GuildID, total: s.total }))
        }
    }).sort((a, b) => b.total - a.total || a.ReachedAt - b.ReachedAt || a.UserID.localeCompare(b.UserID))
}

async function GlobalRanking() {
    return MergeServers(await Level.find({ GuildID: { $in: Object.keys(Guilds) } }).lean())
}

module.exports = { GlobalRanking, MergeServers }
