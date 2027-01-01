const Log = require('../../../Utils/logger')
const Game2048Db = require('../../../Database/Fun/game-2048')
const Game2048Best = require('../../../Database/Fun/game-2048-best')
const { ModsOf, IsEasy, Points } = require('./2048-Mods')
const { GiveGameExp } = require('../../Ranking/game-exp')
const { Game2048 } = require('./Game-2048')

/*
Saved games + best scores of /game-2048 (v2.3.0). Who = { guildID, userID }.
One save per set of mods, MAX_SAVES at most, so a new game never takes the place of a game with other mods. Games with a real clock can't
be saved: their copy is only there so a crash doesn't throw the score away
*/
const MAX_SAVES = 10

// Best game of a set of mods (for /game-2048-top). true = new best score. Safe to run twice with the same game. Scores are raw (no multiplier)
async function SaveBest({ guildID, userID }, { mode, score, tile, moves, date }) {
    if (!(score > 0)) return false
    const filter = { guildID, userID, mode }
    const best = await Game2048Best.findOne(filter).lean()
    if (best && best.score >= score) return false
    await Game2048Best.updateOne(filter, { $set: { score, tile, moves, date } }, { upsert: true })
    return true
}
const ResultOf = (Game, date) => ({ mode: Game.mode, score: Game.score, tile: Game.MaxTile(), moves: Game.moveCount, date })

const FilterOf = (Who, mode) => ({ guildID: Who.guildID, userID: Who.userID, 'gameStats.mode': mode })
const WriteSave = (Who, gameStats) => Game2048Db.replaceOne(FilterOf(Who, gameStats.mode), { guildID: Who.guildID, userID: Who.userID, gameStats }, { upsert: true })
/*
A game that's over: first marked as over (it can't be loaded again whatever happens), then its score is saved, then it's deleted.
Only the save of that very game (gameStats.timestamp): tried again minutes later, it must not touch a newer game with the same mods
*/
async function FinishSave(Who, gameStats, Result) {
    const { mode, timestamp } = gameStats, Mine = FilterOf(Who, mode)
    await Game2048Db.updateOne({ ...Mine, 'gameStats.timestamp': { $lte: timestamp } }, { $set: { gameStats } })
    const record = await SaveBest(Who, Result)
    await Game2048Db.deleteMany({ ...Mine, 'gameStats.timestamp': { $lte: timestamp } })
    return record
}

/*
Every saved game, newest first: { Saves: [{ Game, at }], unknown }. Seia may have been closed before a game could stop: the score of each
one counts now. The ones that are over (or had a clock) are deleted after that.
unknown = saves with mods this version doesn't know: left alone, never played or scored as something else
*/
async function LoadSaves(Who) {
    const Saves = [], docs = await Game2048Db.find({ guildID: Who.guildID, userID: Who.userID }).lean()
    let unknown = 0
    for (const { _id, gameStats: Stats } of docs.sort((a, b) => (Number(b.gameStats?.timestamp) || 0) - (Number(a.gameStats?.timestamp) || 0))) {
        const at = Number(Stats?.timestamp) || 0
        let Game
        try {
            if (!Stats || !ModsOf(Stats.mode)) throw new Error(`mods "${Stats?.mode}"`)
            Game = new Game2048(Stats.mode).Load(Stats)
        } catch (err) {
            unknown++
            Log.Warn(`Game 2048: a saved game of ${Who.userID} can't be read, left alone:`, err.message)
            continue
        }
        const old = Game.over || Game.timed || Saves.some(s => s.Game.mode === Game.mode)
        try {
            await SaveBest(Who, ResultOf(Game, at))
            if (old) await Game2048Db.deleteOne({ _id })
        } catch (err) {
            Log.Error('Game 2048 - best score of a saved game not saved:', err)
        }
        if (!old) Saves.push({ Game, at })
    }
    return { Saves, unknown }
}

// EXP for the points since the last time (owner: a saved game only gives the difference). The game remembers what was counted: save it after this.
// -> () => GiveGameExp, for Persist
function RewardOf(Game, { guild, user, member, channel, Key, at }) {
    const before = Points(Game.expAt, Game.mods), points = Game.points, easy = IsEasy(Game.mods)
    Game.expAt = Math.max(Game.expAt, Game.score)
    return () => GiveGameExp({ guild, user, member, channel, Kind: '2048', points, before, easy, Key, at })
}

// Best scores of the player: set of mods -> raw score
const BestOf = async ({ guildID, userID }) => Object.fromEntries((await Game2048Best.find({ guildID, userID }).select('-_id mode score').lean()).map(d => [d.mode, d.score]))

module.exports = { MAX_SAVES, SaveBest, ResultOf, FilterOf, WriteSave, FinishSave, LoadSaves, RewardOf, BestOf }
