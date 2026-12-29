/*
Level curves:
- server (v2.0.0, owner's choice: level 100 has to be reachable): before, every level cost more and more (level 100 = 1.04 million EXP).
  Now the old formula only counts while it is the cheaper one, so nobody's level went down: from level 10 on every level costs 30 EXP
  more than the one before, level 100 = 198,070 EXP
- global: the harder board on purpose, never changed (owner's choice, v2.0.0), its top is level 50 = 282,750 EXP
  (tiers of /rank and stamps of /stamp-book both end there)
Only the total EXP is saved, of a server and global alike: level + progress are always computed here, so these formulas can change
without touching the database (until v2.0.0 a server's level was saved too, migration v9 took it out).
*/

// EXP needed to go from `level` to `level + 1`
const ReqExp = (level) => Math.min(500 + Math.floor(3 * level * level + 1.5 * level), 500 + 30 * level)
const GlobalReqExp = (level) => 1000 + 25 * level + 5 * level * level

// Turns a total EXP into { level, exp } (exp = progress inside that level)
function LevelOf(total, Req) {
    let level = 0, exp = Math.max(0, Math.floor(total) || 0)
    while (exp >= Req(level)) exp -= Req(level++)
    return { level, exp }
}
const FromTotal = (total) => LevelOf(total, ReqExp)
const GlobalFromTotal = (total) => LevelOf(total, GlobalReqExp)

// Total EXP at which a server level begins (level 4 = 2050)
const TotalOf = (level) => Array.from({ length: level }, (_, i) => ReqExp(i)).reduce((a, b) => a + b, 0)

module.exports = { ReqExp, FromTotal, TotalOf, GlobalReqExp, GlobalFromTotal }
