const { LoadEvent, GetEvent, EventState } = require('../../Functions/Ranking/exp-event')
const { FormatDate } = require('../../Utils/date')
const Log = require('../../Utils/logger')

// The event set with /exp-event goes on after a restart. Database not answering = normal EXP, tried again every minute
async function Load() {
    try {
        await LoadEvent()
        const Event = GetEvent(), State = EventState()
        if (State !== 'none') Log.Info(`EXP event x${Event.Multiplier} (${State}): ${FormatDate(Event.Start)} -> ${FormatDate(Event.End)} (UTC+7)`)
    } catch (err) {
        Log.Warn(`EXP event: cannot be read (${err.message}), trying again in 1 minute`)
        setTimeout(Load, 60000).unref()
    }
}

module.exports = Load
