const fs = require('fs')
const path = require('path')
const zlib = require('zlib')
const crypto = require('crypto')

/*
Backup files of a whole database, and back. No mongoose and no Discord here (the same file in Iochi Mari and Yurizono Seia: keep both in step): `db` = a Db of the
mongodb driver, BSON = its BSON (mongoose.mongo.BSON).
A backup is a .tar.gz laid out like the folder mongodump makes, so MongoDB's own mongorestore can read it without the bot:
  <database>/<collection>.bson            the documents exactly as the server stores them, one after the other
  <database>/<collection>.metadata.json   options + indexes
  backup.json                             { database, at, docs, collections: { name: count }, ...info }
*/
const Sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex')

// ---------- BSON <-> Map ----------
// Plain objects can't be used to copy: JavaScript sorts keys that look like small numbers ({ 3, 0 } becomes { 0, 3 }), Maps don't
const TEXT = (b, i) => 4 + b.readInt32LE(i), WHOLE = (b, i) => b.readInt32LE(i)
const REGEX = (b, i) => b.indexOf(0, b.indexOf(0, i) + 1) + 1 - i
const Sizes = {
    0x01: 8, 0x02: TEXT, 0x03: WHOLE, 0x04: WHOLE, 0x05: (b, i) => 5 + b.readInt32LE(i), 0x06: 0, 0x07: 12, 0x08: 1, 0x09: 8, 0x0A: 0,
    0x0B: REGEX, 0x0C: (b, i) => 16 + b.readInt32LE(i), 0x0D: TEXT, 0x0E: TEXT, 0x0F: WHOLE, 0x10: 4, 0x11: 8, 0x12: 8, 0x13: 16, 0x7F: 0, 0xFF: 0
}
const EXACT = { promoteValues: false, promoteLongs: false, promoteBuffers: false, bsonRegExp: true }

// Raw document -> Map (arrays stay arrays), every number keeps its type (Int32, Double, Long)
function ToMap(raw, BSON, array = false) {
    const out = (array) ? [] : new Map()
    for (let i = 4; raw[i] !== 0;) {
        const type = raw[i], end = raw.indexOf(0, i + 1), size = Sizes[type]
        if (size === undefined) throw new Error(`unknown BSON type ${type}`)
        const from = end + 1, bytes = raw.subarray(from, from + ((typeof size === 'function') ? size(raw, from) : size))
        let value
        if (type === 0x03 || type === 0x04) value = ToMap(bytes, BSON, type === 0x04)
        else {
            // Any other value: read by the driver, alone in a document { v: value }
            const one = Buffer.alloc(bytes.length + 8)
            one.writeInt32LE(one.length, 0)
            one[4] = type
            one[5] = 0x76
            Buffer.from(bytes).copy(one, 7)
            value = BSON.deserialize(one, EXACT).v
        }
        if (array) out.push(value)
        else out.set(raw.toString('utf8', i + 1, end), value)
        i = from + bytes.length
    }
    return out
}

// ---------- tar ----------
function TarHeader(name, size, at) {
    if (Buffer.byteLength(name) > 100) throw new Error(`name too long for a backup: ${name}`)
    const h = Buffer.alloc(512), Octal = (n, length, offset) => h.write(n.toString(8).padStart(length - 1, '0'), offset)
    h.write(name, 0)
    Octal(0o600, 8, 100)
    Octal(0, 8, 108)
    Octal(0, 8, 116)
    Octal(size, 12, 124)
    Octal(Math.floor(at / 1000), 12, 136)
    h.write('        0', 148)
    h.write('ustar\u000000', 257)
    h.write(`${h.reduce((n, byte) => n + byte, 0).toString(8).padStart(6, '0')}\u0000 `, 148)
    return h
}
const Padding = (size) => Buffer.alloc((512 - size % 512) % 512)

function* TarFiles(tar) {
    for (let i = 0; i + 512 <= tar.length && tar[i] !== 0;) {
        const name = tar.toString('utf8', i, tar.indexOf(0, i)), size = parseInt(tar.toString('ascii', i + 124, i + 135), 8)
        if (i + 512 + size > tar.length) throw new Error('the backup is cut short')
        yield [name, tar.subarray(i + 512, i + 512 + size)]
        i += 512 + size + Padding(size).length
    }
}

function* Documents(bson) {
    for (let i = 0; i < bson.length;) {
        const size = bson.readInt32LE(i)
        if (size < 5 || i + size > bson.length) throw new Error('a document is cut short')
        yield bson.subarray(i, i + size)
        i += size
    }
}

// ---------- backup ----------
// LocalMove / MovedToLocal = marks of the move from the cloud to a local database, they belong to one database only
const MARKS = ['LocalMove', 'MovedToLocal']
const Own = (info) => !info.name.startsWith('system.') && !MARKS.includes(info.name)

// Writes the whole database in `file` -> { file, size, sha256, database, at, docs, collections }
async function Dump(db, BSON, file, info = {}) {
    const at = Date.now(), database = db.databaseName, collections = {}
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const gzip = zlib.createGzip({ level: 9 }), out = fs.createWriteStream(file, { mode: 0o600 })
    const written = new Promise((resolve, reject) => { out.on('finish', resolve).on('error', reject); gzip.on('error', reject) })
    gzip.pipe(out)
    const Write = (data) => gzip.write(data) || new Promise(resolve => gzip.once('drain', resolve))
    const Add = async (name, parts) => {
        const size = parts.reduce((n, part) => n + part.length, 0)
        for (const part of [TarHeader(name, size, at), ...parts, Padding(size)]) await Write(part)
    }

    const list = (await db.listCollections().toArray()).filter(Own).sort((a, b) => (a.name < b.name) ? -1 : 1)
    for (const { name, type, options, info: { uuid } = {} } of list) {
        const view = (type === 'view'), parts = []
        if (!view) for await (const raw of db.collection(name).find({}, { raw: true, sort: { _id: 1 } })) parts.push(Buffer.from(raw))
        const indexes = (view) ? [] : await db.collection(name).listIndexes().toArray()
        if (!view) {
            collections[name] = parts.length
            await Add(`${database}/${name}.bson`, parts)
        }
        await Add(`${database}/${name}.metadata.json`, [Buffer.from(BSON.EJSON.stringify({ options, indexes, uuid: uuid?.toString('hex') ?? '', collectionName: name, type }, { relaxed: false }))])
    }
    const docs = Object.values(collections).reduce((n, count) => n + count, 0), summary = { database, at, docs, collections, ...info }
    await Add('backup.json', [Buffer.from(JSON.stringify(summary, null, 2))])
    gzip.end(Buffer.alloc(1024))
    await written
    const data = fs.readFileSync(file)
    return { ...summary, file, size: data.length, sha256: Sha256(data) }
}

// Reads a backup completely (Buffer of the .tar.gz) -> { summary, collections: [{ name, meta, documents: [raw] }] }. Throws when anything is wrong with it
function Read(data, BSON) {
    let summary = null
    const found = new Map(), Of = (name) => found.get(name) ?? found.set(name, { name, meta: null, documents: [] }).get(name)
    for (const [name, content] of TarFiles(zlib.gunzipSync(data))) {
        const file = path.posix.basename(name)
        if (name === 'backup.json') summary = JSON.parse(content.toString())
        else if (file.endsWith('.metadata.json')) Of(file.slice(0, -14)).meta = BSON.EJSON.parse(content.toString(), { relaxed: false })
        else if (file.endsWith('.bson')) Of(file.slice(0, -5)).documents = [...Documents(content)]
    }
    if (!summary) throw new Error('not a backup of the bot (no backup.json)')
    for (const [name, count] of Object.entries(summary.collections)) {
        const have = found.get(name)?.documents.length
        if (have !== count) throw new Error(`${name}: ${have ?? 0} documents instead of ${count}`)
    }
    return { summary, collections: [...found.values()] }
}

// ---------- restore ----------
const MAX_BATCH = 500, MAX_BYTES = 8 * 1024 * 1024

/*
Puts a backup in an EMPTY database, then reads everything again and compares it byte by byte. Nothing that exists is ever touched:
a database with anything in it is refused. -> { docs, collections }
*/
async function Restore(db, BSON, data) {
    const { summary, collections } = Read(data, BSON)
    const there = (await db.listCollections().toArray()).filter(Own)
    if (there.length) throw new Error(`the database "${db.databaseName}" isn't empty (${there.map(c => c.name).join(', ')}), nothing was written`)

    for (const { name, meta, documents } of collections) {
        await db.command({ create: name, ...meta?.options })
        for (let i = 0; i < documents.length;) {
            const batch = []
            for (let bytes = 0; i < documents.length && batch.length < MAX_BATCH && bytes < MAX_BYTES; i++) {
                batch.push(ToMap(documents[i], BSON))
                bytes += documents[i].length
            }
            const { writeErrors } = await db.command({ insert: name, documents: batch, ordered: true })
            if (writeErrors?.length) throw new Error(`${name}: ${writeErrors[0].errmsg}`)
        }
        const indexes = (meta?.indexes ?? []).filter(index => index.name !== '_id_').map(({ ns, ...index }) => index)
        if (indexes.length) await db.command({ createIndexes: name, indexes })
    }
    for (const { name, meta, documents } of collections) {
        if (meta?.type === 'view') continue
        const want = new Set(documents.map(Sha256))
        let count = 0
        for await (const raw of db.collection(name).find({}, { raw: true })) {
            if (!want.has(Sha256(Buffer.from(raw)))) throw new Error(`${name}: a restored document isn't the same as in the backup`)
            count++
        }
        if (count !== documents.length) throw new Error(`${name}: ${count} documents restored instead of ${documents.length}`)
    }
    return { docs: summary.docs, collections: summary.collections }
}

module.exports = { Dump, Read, Restore, ToMap, Sha256, MARKS }
