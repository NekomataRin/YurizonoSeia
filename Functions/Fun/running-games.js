const wait = require('node:timers/promises').setTimeout

const RunningGame = require('../../Database/Fun/running-game')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')

/*
Minigames being played, so a crash never throws a result away (same rules as Iochi Mari's /song-guess):
- the result is shown first, the database comes after; a write that fails is tried again in the background
- a refused message is sent once more, then the game ends with the score so far
- Seia is closed (Ctrl + C, Termux): StopGames settles every game before she logs out
- she's killed (battery, Android): /quick-math keeps a copy of the game in the database, settle-games.js gives its result
  at the next start. Games are never resumed: they're timed. /game-2048 has its own save after each move, its copy here only says which
  message still has buttons
- a game cut short starts no cooldown and pings nobody
*/
const Running = new Map()               // Key -> Interrupt(): shows + saves the result of that game right now
const IsRunning = (Key) => Running.has(Key)
const Track = (Key, Interrupt) => Running.set(Key, Interrupt)
const Untrack = (Key) => Running.delete(Key)

const RETRIES = 30, RETRY_MS = 20000

// A write that must not be lost. -> { value } when it worked, null when it didn't (it goes on in the background, 10 minutes)
async function Persist(What, Write) {
    try {
        return { value: await Write() }
    } catch (err) {
        Log.Error(`${What}: not saved, trying again in the background:`, err)
    }
    ;(async () => {
        for (let i = 0; i < RETRIES; i++) {
            await wait(RETRY_MS, null, { ref: false })
            try {
                await Write()
                return Log.Info(`${What}: saved`)
            } catch {}
        }
        Log.Error(`${What}: given up`)
    })()
    return null
}

/*
Saves a game while it runs without ever waiting for the database: one write at a time, only the newest state, a failed one is tried again.
Save(state), Idle() = done once everything is written, Close() = nothing more is written, done once the current write is over
*/
function Writer(What, Write) {
    let next = null, writing = null, closed = false
    const Loop = async () => {
        while (next && !closed) {
            const state = next
            next = null
            try {
                await Write(state)
            } catch (err) {
                Log.Warn(`${What}: not saved yet:`, err.message)
                next ??= state
                if (!closed) await wait(5000, null, { ref: false })
            }
        }
        writing = null
    }
    return {
        Save(state) {
            if (closed) return
            next = state
            writing ??= Loop()
        },
        Idle: async () => writing,
        Close: async () => {
            closed = true
            await writing
        }
    }
}

/*
A game with a copy in the database. Info = { Kind, GuildID, ChannelID, UserID, LangKey }
- Save(state): the copy, see Writer
- End(Before): no more writes, then Before() (saves the best score, sends a result that couldn't be shown; must be safe to run twice)
  and the copy is deleted, in the same queue: a late write can't bring a finished game back. -> like Persist, value = what Before
  returned. The game stays in `Running` until its copy is gone, so SettleGames never posts it a second time
*/
function StartGame(Key, Info, Interrupt) {
    const { Save, Close } = Writer(`Game ${Key}`, (state) => RunningGame.updateOne({ Key }, { $set: { ...Info, ...state, SavedAt: Clock.Now() } }, { upsert: true }))
    Track(Key, Interrupt)
    return {
        Save,
        async End(Before = null) {
            await Close()
            return Persist(`Game ${Key}`, async () => {
                const value = await Before?.()
                await RunningGame.deleteOne({ Key })
                Untrack(Key)
                return value
            })
        }
    }
}

// Seia is being closed: every game shows its result, `ms` at most (the copies of the ones that don't make it stay for the next start)
async function StopGames(ms = 5000) {
    if (!Running.size) return
    Log.Info(`${Running.size} game(s) running, settling them first...`)
    await Promise.race([Promise.allSettled([...Running.values()].map(Interrupt => Interrupt())), wait(ms)])
}

// Follow-ups stop working after 15 minutes, long games continue as normal messages (without trying the follow-up first: that would only make
// every question later). Refused: once more after 2 seconds, then it throws
const TOKEN_MS = 14.5 * 60 * 1000
const Sender = (interaction) => async (payload) => {
    const Normal = () => interaction.channel.send(payload), fresh = Clock.Now() - (interaction.createdTimestamp ?? 0) < TOKEN_MS
    return ((fresh) ? interaction.followUp(payload).catch(Normal) : Normal()).catch(async () => {
        await wait(2000)
        return Normal()
    })
}

// Unknown channel, no access, no permission to write there: the message will never go through
const NEVER = [10003, 50001, 50013]
// A result that couldn't be shown yet (no internet). Throws when it's worth trying again later
const SendLate = (channel, payload) => channel.send(payload).catch(err => {
    if (!NEVER.includes(err.code)) throw err
    Log.Warn(`Game result: Seia can't write in ${channel.id} anymore`)
    return null
})

module.exports = { NEVER, SendLate, StartGame, StopGames, IsRunning, Track, Untrack, Writer, Persist, Sender }
