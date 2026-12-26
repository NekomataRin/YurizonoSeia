const { SetupMessageLogs } = require('../../Functions/Server/message-log')
const Log = require('../../Utils/logger')

// Log channels Seia makes herself (Utils/config.js MessageLog): made the first time, found again on every start.
// Runs in the background, the bot doesn't wait for it
module.exports = async (client) => {
    SetupMessageLogs(client).catch(err => Log.Error('Message logs:', err))
}
