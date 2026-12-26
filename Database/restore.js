/*
Backups made by Seia (/backup, every day in Config.Channels.Backup), from the terminal. Stop the bot, download every part of one
backup in the same folder, then:
  node Database/restore.js check <file.tar.gz or file.tar.gz.001>     reads all of it, says what's inside. Writes nothing
  node Database/restore.js restore <file>                             puts it in MONGO_LOCAL of .env (or an address after the file)
Only an EMPTY database is written to, then everything is read again and compared. Seia uses it from her next start
*/
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const fs = require('fs')
const { mongo } = require('mongoose')
const { Read, Restore, Sha256 } = require('./archive')
const { MarkRestored } = require('./local')

// One file, or its parts .001, .002...
function Load(file) {
    if (!/\.\d{3}$/.test(file)) return fs.readFileSync(file)
    const base = file.slice(0, -4), parts = []
    for (let i = 1; fs.existsSync(`${base}.${String(i).padStart(3, '0')}`); i++) parts.push(fs.readFileSync(`${base}.${String(i).padStart(3, '0')}`))
    return Buffer.concat(parts)
}

async function Main([action, file, url = process.env.MONGO_LOCAL]) {
    if (!['check', 'restore'].includes(action) || !file) {
        console.log('node Database/restore.js check <file>\nnode Database/restore.js restore <file>')
        return 1
    }
    const data = Load(file), { summary } = Read(data, mongo.BSON)
    console.log(`${summary.bot ?? 'Backup'} ${(summary.version) ? `v${summary.version}` : ''} | database "${summary.database}" | ${new Date(summary.at).toLocaleString()} | ${summary.docs} documents`)
    for (const [name, count] of Object.entries(summary.collections)) console.log(`  ${name.padEnd(20)} ${count}`)
    console.log(`sha256 ${Sha256(data)}\nThe file is complete.`)
    if (action === 'check') return 0

    if (!/^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(url ?? '')) throw new Error('no database to restore into: MONGO_LOCAL in .env, or an address with the name of a database at the end')
    const client = await mongo.MongoClient.connect(url, { serverSelectionTimeoutMS: 15000 })
    try {
        const { docs } = await Restore(client.db(), mongo.BSON, data)
        await MarkRestored(client.db())
        console.log(`Restored and compared: ${docs} documents in "${client.db().databaseName}".`)
        return 0
    } finally {
        await client.close()
    }
}

Main(process.argv.slice(2)).then(code => process.exit(code), err => {
    console.error(`Failed: ${err.message}`)
    process.exit(1)
})
