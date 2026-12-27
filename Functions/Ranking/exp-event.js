const ExpEvent = require('../../Database/Ranking/exp-event')
const { Exp } = require('../../Utils/Ranking/guilds')
const Clock = require('../../Utils/clock')

const Key = 'event'

// { Start, End } in ms + Multiplier. Kept in memory: every message that gives EXP asks for it. null = none set (or not loaded yet)
let Current = null

const GetEvent = () => Current

// 'none' (nothing set, or it's over) / 'soon' (its start is still to come) / 'running'
function EventState() {
    const now = Clock.Now()
    if (!Current || now >= Current.End) return 'none'
    return (now < Current.Start) ? 'soon' : 'running'
}

// The EXP of a message is multiplied by this right now (1 = no event)
const ExpMultiplier = () => (EventState() === 'running') ? Current.Multiplier : 1

// Startup: the event saved in the database goes on after a restart. Events from before v1.14.0 have no multiplier: they gave
// about 5 times the normal EXP
async function LoadEvent() {
    const saved = await ExpEvent.findOne({ Key }).lean()
    Current = (saved) ? { Start: saved.Start, End: saved.End, Multiplier: saved.Multiplier ?? Exp.EventMultiplier.Max } : null
}

// Saved first: when the database refuses, nothing changes
async function SetEvent(Start, End, Multiplier, UserID) {
    await ExpEvent.updateOne({ Key }, { $set: { Start, End, Multiplier, SetBy: UserID } }, { upsert: true })
    Current = { Start, End, Multiplier }
}

module.exports = { GetEvent, EventState, ExpMultiplier, LoadEvent, SetEvent }
