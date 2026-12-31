// This process only watches over the real bot, started in a second one: that's what makes /restart possible (Utils/launcher.js).
// pm2 does that job by itself
const { Launch, PM2, PM2_KILL_MS } = require('./Utils/launcher')
if (!PM2 && !process.env.SEIA_CHILD) return Launch(__filename)

const path = require('node:path')
const wait = require('node:timers/promises').setTimeout
require('dotenv').config({ path: path.join(__dirname, '.env') })

require('./Utils/payload')
const { Client, GatewayIntentBits, Partials } = require('discord.js')
const Log = require('./Utils/logger')
const { ConnectDatabase, CloseDatabase } = require('./Database/connect')
const { RunMigrations } = require('./Database/migrate')
const { LoadCommands, RegisterCommands } = require('./Handlers/commandHandler')
const eventHandler = require('./Handlers/eventHandler')
const { StopGames } = require('./Functions/Fun/running-games')
const { WatchErrors } = require('./Utils/report')
const { IsVi } = require('./Utils/language')
const Config = require('./Utils/config')
const BotOwner = require('./Utils/owners')

// Keep the bot alive no matter what (errors are logged instead of killing the process)
process.on('unhandledRejection', (err) => Log.Error('Unhandled Rejection:', err))
process.on('uncaughtException', (err) => Log.Error('Uncaught Exception:', err))

if (!process.env.TOKEN || !process.env.CLIENT_ID) {
    Log.Error('TOKEN and CLIENT_ID must be set in the .env file!')
    process.exit(1)
}

// Only what the bot uses (less gateway traffic = less battery/RAM on the phone)
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Message, Partials.Channel, Partials.GuildMember, Partials.User]
})

client.on('error', (err) => Log.Error('Client Error:', err))
client.on('shardError', (err) => Log.Warn('Websocket Error:', err.message))

// Bugs are told in the chat and in the log channel, in the language the person set (background work: the owner's)
WatchErrors(client, {
    Log, name: 'Yurizono Seia', version: require('./package.json').version, root: __dirname, channelId: Config.Channels.ErrorLog,
    icon: '<:seiaconcerned:1244128341540208793>', isVi: IsVi, owner: BotOwner[0]
})
LoadCommands(client)
eventHandler(client)

// No internet at boot (phone) -> try again every 15s. A wrong token stops the bot.
async function Login() {
    for (let attempt = 1; ; attempt++) {
        try {
            return await client.login(process.env.TOKEN)
        } catch (err) {
            if (['TokenInvalid', 'DisallowedIntents'].includes(err.code)) throw err
            Log.Warn(`Login failed (attempt ${attempt}): ${err.message}. Retrying in 15s...`)
            await wait(15000)
        }
    }
}

;(async () => {
    await ConnectDatabase()
    await RunMigrations()
    await RegisterCommands(client)
    await Login()
})().catch((err) => {
    Log.Error('Cannot start the bot:', err)
    process.exit(1)
})

// Ctrl + C, or the terminal is closed (SIGHUP) -> the running minigames show their result (5 seconds at most), then log out cleanly.
// npm and the launcher pass the same Ctrl + C on: only the first one counts. 10 seconds later the process ends no matter what.
// code = exit code, RESTART (/restart) makes the launcher start her again. ms = time for the games: pm2 stop / restart kills her
// 1.6 seconds later by default, what isn't done by then is settled at the next start
const GAMES_MS = (PM2) ? Math.min(Math.max(PM2_KILL_MS - 600, 500), 5000) : 5000
let closing = false
async function Shutdown(signal, code = 0, ms = GAMES_MS) {
    if (closing) return
    closing = true
    setTimeout(() => process.exit(code), 10000)
    Log.Info(`${signal} shutting down...`)
    await StopGames(ms).catch(err => Log.Error('Games not settled:', err))
    await client.destroy()
    await CloseDatabase()
    process.exit(code)
}
client.Shutdown = Shutdown
process.on('SIGINT', () => Shutdown('SIGINT received,'))
process.on('SIGTERM', () => Shutdown('SIGTERM received,'))
process.on('SIGHUP', () => Shutdown('SIGHUP received,'))
// The launcher was killed: nobody could stop this process anymore. (With pm2 she goes on without it)
if (process.env.SEIA_CHILD) process.on('disconnect', () => Shutdown('Launcher closed,'))
// A closed terminal can't be written to anymore, that must not stop the shutdown
for (const out of [process.stdout, process.stderr]) out.on('error', () => {})
