const chalk = require('chalk')

// Debug lines only show when DEBUG=true is in .env.
// Error = a bug: Utils/report.js also tells it in the chat and in the log channel (OnError). Print = only this line, nothing sent
const Print = (...args) => console.error(chalk.red('[ERROR]'), ...args)
const Log = {
    Info: (...args) => console.log(chalk.blue('[LOG]'), ...args),
    Warn: (...args) => console.warn(chalk.yellow('[WARN]'), ...args),
    Print,
    Error: (...args) => {
        Print(...args)
        try {
            Log.OnError?.(args)
        } catch (err) {
            Print('Error report failed:', err)
        }
    },
    OnError: null,
    Debug: (...args) => {
        if (process.env.DEBUG === 'true') console.log(chalk.cyanBright('[DEBUG]'), ...args)
    }
}

module.exports = (Log)
