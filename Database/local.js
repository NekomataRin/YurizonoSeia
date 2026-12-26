/*
The database on this machine instead of the cloud (MONGO_LOCAL in .env), the data moved over once at bot start.
The same file works for Iochi Mari and Yurizono Seia (mongodb driver 4 and 6): keep both in step.

- every collection is copied byte for byte (types, order of the keys, _id), with its options and indexes; both sides are read again
  and compared before anything changes. Nothing in the cloud is changed or deleted, only one note is added (MovedToLocal)
- until the move is complete, the bot keeps using the cloud and tries again at the next start
- after it, never the cloud again: it would be old data. Known from 3 places: the local database (LocalMove), a file (backups/),
  and the note in the cloud, which stops a bot on another machine from writing to the old data
*/
const fs = require('fs'),
    path = require('path'),
    crypto = require('crypto'),
    wait = require('node:timers/promises').setTimeout,
    { ToMap, MARKS } = require('./archive')

const [STATE, NOTE] = MARKS
const BATCH_DOCS = 500, BATCH_BYTES = 4e6
const TRIES = 3

const sha = (data) => crypto.createHash('sha256').update(data).digest('hex')
const Connect = (MongoClient, url, ms) => new MongoClient(url, { serverSelectionTimeoutMS: ms }).connect()

// ---------- copying ----------

const Collections = async (db) => (await db.listCollections().toArray())
    .filter(c => (c.type ?? 'collection') === 'collection' && !c.name.startsWith('system.') && !MARKS.includes(c.name))
    .sort((a, b) => a.name < b.name ? -1 : 1)
const Raw = async function* (db, name) {
    for await (const doc of db.collection(name).find({}, { raw: true })) yield Buffer.from(doc.buffer ?? doc, doc.byteOffset ?? 0, doc.byteLength)
}
const Indexes = async (db, name) => (await db.collection(name).listIndexes().toArray())
    .filter(i => i.name !== '_id_').map(({ v, ns, background, ...i }) => i).sort((a, b) => a.name < b.name ? -1 : 1)

async function Insert(db, name, documents) {
    if (!documents.length) return
    const r = await db.command({ insert: name, documents, ordered: true, bypassDocumentValidation: true })
    if (r.writeErrors?.length || r.n !== documents.length) throw Error(`${name}: ${r.writeErrors?.[0]?.errmsg ?? `${r.n} of ${documents.length} written`}`)
}

// Everything of `from` into `to` (empty)
async function CopyDatabase(from, to, BSON) {
    for (const { name, options } of await Collections(from)) {
        await to.createCollection(name, options ?? {})
        let batch = [], bytes = 0
        for await (const raw of Raw(from, name)) {
            const doc = ToMap(raw, BSON)
            if (!raw.equals(BSON.serialize(doc))) throw Error(`${name}: a document can't be copied exactly`)
            if (batch.length && (batch.length >= BATCH_DOCS || bytes + raw.length > BATCH_BYTES)) {
                await Insert(to, name, batch)
                batch = []
                bytes = 0
            }
            batch.push(doc)
            bytes += raw.length
        }
        await Insert(to, name, batch)
        const indexes = await Indexes(from, name)
        if (indexes.length) await to.command({ createIndexes: name, indexes })
    }
}

// What a database holds, comparable: { name: { count, bytes, data (hash of every document), indexes, options } }
async function Fingerprint(db) {
    const out = {}
    for (const { name, options } of await Collections(db)) {
        const hashes = []
        let bytes = 0
        for await (const raw of Raw(db, name)) {
            hashes.push(sha(raw))
            bytes += raw.length
        }
        out[name] = { count: hashes.length, bytes, data: sha(hashes.sort().join()), indexes: JSON.stringify(await Indexes(db, name)), options: JSON.stringify(options ?? {}) }
    }
    return out
}
// Names of the collections that aren't the same on both sides
const Differences = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(n => JSON.stringify(a[n]) !== JSON.stringify(b[n]))

// A backup was put back into this (empty) database: it is the one to use, like after the move
const MarkRestored = (db, at = Date.now()) => db.collection(STATE).updateOne({ _id: 'move' }, { $set: { state: 'done', at, noted: true, restored: true } }, { upsert: true, writeConcern: { w: 1, j: true } })

// ---------- which database ----------

const ReadFile = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }
function WriteFile(file, data) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify(data, null, 1))
}
const Count = (print) => Object.values(print).reduce((n, c) => n + c.count, 0)

// Copies and checks. Someone may still write to the cloud meanwhile: then both sides differ and it is done again
async function Move(cloud, local, BSON, Log) {
    for (let i = 1; i <= TRIES; i++) {
        await local.dropDatabase()
        await local.collection(STATE).insertOne({ _id: 'move', state: 'copying', at: Date.now() })
        await CopyDatabase(cloud, local, BSON)
        const [before, after] = [await Fingerprint(cloud), await Fingerprint(local)], wrong = Differences(before, after)
        if (!wrong.length) return after
        Log.Warn(`Database move: not the same yet (try ${i}/${TRIES}): ${wrong.join(', ')}`)
    }
    throw Error('the cloud keeps changing: is the bot running somewhere else?')
}

/*
-> { url, where: 'cloud' | 'local' }, the database to use. Waits as long as it has to: a bot on an empty or old database would be worse.
cloudUrl = MONGO_URL, localUrl = MONGO_LOCAL (null = the cloud, as before), file = where this machine remembers the move,
MongoClient + BSON = the ones of the driver. Throws when it must not start at all
*/
async function ChooseDatabase({ cloudUrl, localUrl = null, file, MongoClient, BSON, Log, retryMs = 10_000, timeoutMs = 15_000, localWaitMs = 60_000 }) {
    const started = Date.now()
    let problem = ''        // why the last connection failed
    const Try = async (what, url) => {
        try {
            return await Connect(MongoClient, url, what === 'local' ? Math.min(timeoutMs, 5000) : timeoutMs)
        } catch (err) {
            problem = err.message
            Log.Warn(`${what === 'local' ? 'Local' : 'Cloud'} database not reachable:`, problem)
            return null
        }
    }
    const NoteOf = (client) => client.db().collection(NOTE).findOne({ _id: 'moved' })
    const When = (at) => new Date(at).toISOString().slice(0, 16).replace('T', ' ')
    const moved = ReadFile(file)
    // Once the local database says 'done' there is no way back: whatever fails after that is only tried again at the next start
    const Remember = (at, to) => {
        try {
            WriteFile(file, { at, to })
        } catch (err) {
            Log.Error(`Database move: ${file} not written:`, err.message)
        }
    }

    // ---- the cloud, unless its data has been moved away
    if (!localUrl) {
        if (moved) throw Error(`The data was moved to the database on this machine (${When(moved.at)}): put MONGO_LOCAL back in .env`)
        for (;;) {
            const cloud = await Try('cloud', cloudUrl)
            // undefined = the connection dropped while reading it: like not being reachable, tried again
            const note = await (cloud && NoteOf(cloud).catch(err => void Log.Warn('Cloud database:', err.message)).finally(() => cloud.close()))
            if (cloud && note !== undefined) {
                if (note) throw Error(`The data of this database was moved to "${note.to}" (${When(note.at)}), the cloud only has the old one. Delete its collection ${NOTE} to use it anyway`)
                return { url: cloudUrl, where: 'cloud' }
            }
            await wait(retryMs)
        }
    }

    if (!/^mongodb:\/\/[^/]+\/[^/?]+/.test(localUrl)) throw Error('MONGO_LOCAL needs a database name, like mongodb://127.0.0.1:27017/iochi-mari')
    for (;; await wait(retryMs)) {
        const local = await Try('local', localUrl), why = problem
        let cloud = null
        try {
            const db = local?.db(), state = await db?.collection(STATE).findOne({ _id: 'move' })
            if (state?.state === 'done') {
                if (!moved) Remember(state.at, db.databaseName)
                if (!state.noted) await Tell(db, state)
                return { url: localUrl, where: 'local' }
            }
            if (moved) {
                if (local) Log.Error(`The local database is empty, but the data was moved there on ${When(moved.at)}. Restore a backup, or delete ${path.basename(file)} and restart to copy the OLD data of the cloud again`)
                continue
            }

            // Not moved yet
            if (!(cloud = await Try('cloud', cloudUrl))) continue
            const note = await NoteOf(cloud)
            if (note) {
                Log.Error(`The data was moved to "${note.to}" on ${When(note.at)}, waiting for that database. (Delete ${NOTE} in the cloud to use the old data)`)
                continue
            }
            const Stay = (why) => {
                Log.Warn(`Database not moved: ${why}. Still using the cloud, next try at the next start`)
                return { url: cloudUrl, where: 'cloud' }
            }
            // The phone was just switched on: the local server may need longer than the bot
            if (!local && Date.now() - started < localWaitMs) continue
            if (!local) return Stay(`the local one can't be used (${why})`)
            if (!state && (await db.listCollections().toArray()).length) return Stay(`"${db.databaseName}" already has other data`)

            Log.Info(`Moving the database to this machine ("${db.databaseName}")...`)
            let print
            try {
                print = await Move(cloud.db(), db, BSON, Log)
            } catch (err) {
                return Stay(err.message)
            }
            const done = { state: 'done', at: Date.now(), noted: false, documents: Count(print), collections: Object.fromEntries(Object.entries(print).map(([n, c]) => [n, c.count])) }
            await db.collection(STATE).updateOne({ _id: 'move' }, { $set: done }, { writeConcern: { w: 1, j: true } })
            Remember(done.at, db.databaseName)
            await Tell(db, done, cloud)
            Log.Info(`Database moved: ${done.documents} document(s) in ${Object.keys(print).length} collection(s), all of them checked`)
            return { url: localUrl, where: 'local' }
        } catch (err) {
            Log.Error('Database:', err.message)
        } finally {
            await Promise.all([local?.close(), cloud?.close()]).catch(() => { })
        }
    }

    // The note in the cloud. Not possible now (no internet): at the next start
    async function Tell(db, state, client = null) {
        const cloud = client ?? await Try('cloud', cloudUrl)
        try {
            if (!cloud) return
            await cloud.db().collection(NOTE).updateOne({ _id: 'moved' }, { $set: { at: state.at, to: db.databaseName, on: require('os').hostname() } }, { upsert: true })
            await db.collection(STATE).updateOne({ _id: 'move' }, { $set: { noted: true } })
        } catch (err) {
            Log.Warn('Database move: note in the cloud not written, next try at the next start:', err.message)
        } finally {
            if (!client) await cloud?.close()
        }
    }
}

module.exports = { ChooseDatabase, MarkRestored, CopyDatabase, Fingerprint, Differences, STATE, NOTE }
