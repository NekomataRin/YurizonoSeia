const { spawn } = require('node:child_process')

// Exit code of the bot that means "start me again" (/restart)
const RESTART = 42

// pm2 (the phone) starts the bot again whatever its exit code is, and passes its settings in the environment
const PM2 = (process.env.pm_id !== undefined)
// pm2 stop / restart kills the bot after this time (ms), 1.6 seconds unless it was started with --kill-timeout
const PM2_KILL_MS = Number(process.env.kill_timeout) || 1600
// Is there something that starts the bot again after an exit?
const CanRestart = () => (PM2) ? process.env.autorestart !== 'false' : !!process.env.SEIA_CHILD

/*
Without pm2, `npm start` / `node index.js` runs this small process, which starts the real bot (same file, with SEIA_CHILD) and starts
it again when it exits with RESTART: a process can't start itself again and stay in the same terminal. Any other exit ends both.
Only Node's own modules here, it stays in memory next to the bot.
- signals are passed on, the bot closes cleanly and this one ends with it (not on Windows: there the bot gets Ctrl + C by itself, and
  passing it on would kill her on the spot). This one killed alone: the bot sees 'disconnect' and closes
*/
function Launch(file) {
    let child
    const Start = () => {
        child = spawn(process.execPath, [...process.execArgv, file, ...process.argv.slice(2)], {
            stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
            env: { ...process.env, SEIA_CHILD: '1' }
        })
        child.on('error', (err) => {
            console.error('[ERROR] Cannot start the bot:', err.message)
            process.exit(1)
        })
        child.on('exit', (code) => (code === RESTART) ? Start() : process.exit(code ?? 1))
    }
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => {
        if (process.platform !== 'win32') child.kill(signal)
    })
    Start()
}

module.exports = { Launch, RESTART, PM2, PM2_KILL_MS, CanRestart }
