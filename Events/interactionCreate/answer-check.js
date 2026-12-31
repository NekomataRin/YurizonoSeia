const Log = require('../../Utils/logger')

/*
Discord waits 3 seconds for an answer to a command / button, then says "This interaction failed". That isn't an error for Seia (nothing throws, the
refused answer is ignored on purpose), so the log showed nothing at all. Here every one that is still unanswered shortly before that leaves a line,
with what was slow: busy = Seia herself (drawing...) couldn't even run this timer, ping = the connection to Discord.
Runs before commandrun.js (name order), which only returns once the command is done
*/
const CHECK_MS = 2500, EVERY_MS = 10000       // one line every 10 seconds at most: fast clicking on a bad connection
let last = -Infinity

module.exports = async (client, interaction) => {
    if (interaction.isAutocomplete()) return
    const start = performance.now()
    setTimeout(() => {
        const now = performance.now()
        if (interaction.deferred || interaction.replied || now - last < EVERY_MS) return
        last = now
        const what = (interaction.commandName) ? `/${interaction.commandName}` : `button / menu "${interaction.customId}"`
        Log.Warn(`Not answered within ${CHECK_MS / 1000}s: ${what} by ${interaction.user.username} (busy ${Math.round(now - start - CHECK_MS)} ms, ping ${client.ws.ping} ms)`)
    }, CHECK_MS).unref()
}
