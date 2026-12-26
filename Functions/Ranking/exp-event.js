const ExpEvent = require('../../Database/Ranking/exp-event')
const { Exp } = require('../../Utils/Ranking/guilds')
const Clock = require('../../Utils/clock')

const Key = 'event'

// { Start, End } in ms. Kept in memory: every message that gives EXP asks for it. null = none set (or not loaded yet)
let Current = null

const GetEvent = () => Current

// 'none' (nothing set, or it's over) / 'soon' (its start is still to come) / 'running'
function EventState() {
    const now = Clock.Now()
    if (!Current || now >= Current.End) return 'none'
    return (now < Current.Start) ? 'soon' : 'running'
}

// EXP per message + cooldown to use right now (Utils/Ranking/guilds.js Exp)
const ExpRates = () => (EventState() === 'running') ? Exp.Event : Exp.Normal

// Startup: the event saved in the database goes on after a restart
async function LoadEvent() {
    const saved = await ExpEvent.findOne({ Key }).lean()
    Current = (saved) ? { Start: saved.Start, End: saved.End } : null
}

// Saved first: when the database refuses, nothing changes
async function SetEvent(Start, End, UserID) {
    await ExpEvent.updateOne({ Key }, { $set: { Start, End, SetBy: UserID } }, { upsert: true })
    Current = { Start, End }
}

module.exports = { GetEvent, EventState, ExpRates, LoadEvent, SetEvent }
