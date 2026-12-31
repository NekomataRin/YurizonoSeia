const path = require('path')
const mongoose = require('mongoose')
const wait = require('node:timers/promises').setTimeout
const { ChooseDatabase } = require('./local')
const Log = require('../Utils/logger')

mongoose.set('strictQuery', true)
// Indexes are built by Database/migrate.js after old data is cleaned up
mongoose.set('autoIndex', false)

// Gitignored. Remembers that the data of this machine is in its own database (see local.js)
const MOVED_FILE = path.join(__dirname, '..', 'backups', 'mongo-local.json')

/*
The database to use: MONGO_URL (cloud), or MONGO_LOCAL when it's in .env = a MongoDB on this machine, where the data of MONGO_URL is
moved first, once (local.js). When Seia must not start with it (old data...), she says why and waits: exiting would make pm2 start her
again and again
*/
async function Choose() {
    const { MongoClient, BSON } = mongoose.mongo
    for (;;) {
        try {
            return await ChooseDatabase({ cloudUrl: process.env.MONGO_URL, localUrl: process.env.MONGO_LOCAL || null, file: MOVED_FILE, MongoClient, BSON, Log })
        } catch (err) {
            Log.Error(`Not starting with this database: ${err.message}`)
            await wait(5 * 60 * 1000)
        }
    }
}

// The MongoDB on the phone serves both bots: 100 connections (the driver's default) would only take its memory. Unused ones are closed
const POOL = { maxPoolSize: 10, maxIdleTimeMS: 60000 }

// Connects to MongoDB, retrying every 10s (phone network can drop at boot).
// Returns false when there's no database in .env (after the move, MONGO_LOCAL alone is enough).
async function ConnectDatabase() {
    if (!process.env.MONGO_URL && !process.env.MONGO_LOCAL) {
        Log.Warn('MONGO_URL is missing in .env, commands that need the database will not work!')
        return false
    }

    mongoose.connection.on('disconnected', () => Log.Warn('Database disconnected, waiting for it to come back...'))
    mongoose.connection.on('reconnected', () => Log.Info('Database reconnected!'))
    mongoose.connection.on('error', (err) => Log.Error('Database error:', err))

    const { url, where } = await Choose()
    for (let attempt = 1; ; attempt++) {
        try {
            await mongoose.connect(url, { serverSelectionTimeoutMS: 15000, ...POOL })
            Log.Info(`Database, Check! (${(where === 'local') ? 'on this machine' : 'cloud'})`)
            return true
        } catch (err) {
            Log.Warn(`Database connection failed (attempt ${attempt}): ${err.message}. Retrying in 10s...`)
            await wait(10000)
        }
    }
}

// Seia is being closed. This disconnection is wanted: without the warning, the log only shows the real ones
async function CloseDatabase() {
    mongoose.connection.removeAllListeners('disconnected')
    await mongoose.disconnect().catch(() => {})
}

// true = connected right now. Checks that run before a command answers use it,
// so a dropped database fails at once instead of waiting 10s (Discord only gives 3s)
const DbReady = () => mongoose.connection.readyState === 1

module.exports = { ConnectDatabase, CloseDatabase, DbReady }
