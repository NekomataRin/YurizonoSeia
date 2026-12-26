const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const { AttachmentBuilder, PermissionFlagsBits } = require('discord.js')

const Archive = require('../../Database/archive')
const { DbReady } = require('../../Database/connect')
const { SeiaEmbed } = require('../../Utils/embed')
const Config = require('../../Utils/config')
const BotOwner = require('../../Utils/owners')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { version } = require('../../package.json')

/*
The whole database as a file in a private Discord channel (Config.Channels.Backup), every day and with /backup: whatever happens to the
phone or to the database, the last days are still there. How to put one back: Database/restore.js.
- counted from the last backup, not from the start: restarting doesn't send one more. A failed one is tried again an hour later
- a database that is empty or lost more than half of its documents isn't sent: the owner is told in the channel instead
- the last files also stay in backups/db/ (gitignored)
*/
const DIR = path.join(__dirname, '..', '..', 'backups'), STATE = path.join(DIR, 'db-backup.json')
const HOUR = 60 * 60 * 1000, DAY = 24 * HOUR
const PART = 9 * 1024 * 1024        // a bot can send 10 MB per file
const KEEP = 3

function State() {
    try {
        return JSON.parse(fs.readFileSync(STATE, 'utf8'))
    } catch {
        return {}
    }
}
function Remember(changes) {
    fs.mkdirSync(DIR, { recursive: true })
    fs.writeFileSync(STATE, JSON.stringify({ ...State(), ...changes }, null, 2))
}

const Size = (bytes) => (bytes < 1024 * 1024) ? `${Math.max(Math.round(bytes / 1024), 1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
const Num = (n) => n.toLocaleString('en-US')

async function Make(client, force) {
    if (!DbReady()) throw new Error('the database is not connected')
    const channel = await client.channels.fetch(Config.Channels.Backup)
    const now = Clock.Now(), name = `yurizono-seia-${new Date(now).toISOString().slice(0, 19).replace(/[:T]/g, '-')}.tar.gz`
    const dump = await Archive.Dump(mongoose.connection.db, mongoose.mongo.BSON, path.join(DIR, 'db', name), { bot: 'Yurizono Seia', version })

    const last = State()
    if (!dump.docs || (!force && last.docs && dump.docs < last.docs / 2)) {
        Log.Error(`Backup: ${dump.docs} documents, ${last.docs ?? 'unknown'} last time: not sent`)
        Remember({ refusedAt: now })
        await channel.send({
            content: `<@${BotOwner[0]}>`, allowedMentions: { users: [BotOwner[0]] },
            embeds: [SeiaEmbed({ user: client.user }, 'Red').setTitle('<:seiaconcerned:1244128341540208793> • Em chưa gửi bản sao lưu')
                .setDescription(`▸ Database chỉ còn \`${Num(dump.docs)}\` document, lần trước là \`${Num(last.docs ?? 0)}\`. Có thể dữ liệu đã bị mất, bố kiểm tra giúp em nhé.\n▸ Các bản sao lưu cũ trong kênh này vẫn còn nguyên. Nếu số này là đúng thì dùng \`/backup force:True\`.`)]
        })
        return { sent: false, docs: dump.docs, before: last.docs ?? 0 }
    }

    const data = fs.readFileSync(dump.file), parts = Math.ceil(data.length / PART)
    const File = (i) => new AttachmentBuilder(data.subarray(i * PART, (i + 1) * PART), { name: (parts === 1) ? name : `${name}.${String(i + 1).padStart(3, '0')}` })
    const list = Object.entries(dump.collections).filter(([, count]) => count).sort((a, b) => b[1] - a[1]).map(([collection, count]) => `\`${collection}\` ${Num(count)}`)
    const message = await channel.send({
        embeds: [SeiaEmbed({ user: client.user }, 'Blue').setTitle('<:NoaNoted:1247028261847040050> • Sao lưu dữ liệu')
            .setDescription([
                `▸ **Yurizono Seia** \`v${version}\` • database \`${dump.database}\``,
                `▸ **Số document:** \`${Num(dump.docs)}\` • **Dung lượng:** \`${Size(dump.size)}\`${(parts > 1) ? ` • **${parts} phần**, tải hết về cùng một thư mục` : ''}`,
                `▸ **sha256:** \`${dump.sha256}\``,
                `> ${list.join(' • ')}`,
                '-# Kiểm tra / phục hồi: `node Database/restore.js check <file>`'
            ].join('\n'))],
        files: [File(0)], allowedMentions: { parse: [] }
    })
    for (let i = 1; i < parts; i++) await channel.send({ content: `-# Phần ${i + 1}/${parts}`, files: [File(i)] })

    Remember({ at: now, docs: dump.docs, sha256: dump.sha256, url: message.url, refusedAt: null })
    const files = fs.readdirSync(path.join(DIR, 'db')).filter(f => /^yurizono-seia-[\d-]+\.tar\.gz$/.test(f)).sort()
    for (const old of files.slice(0, -KEEP)) fs.unlinkSync(path.join(DIR, 'db', old))
    Log.Info(`Backup: ${dump.docs} documents, ${Size(dump.size)} sent`)
    // Warnings and user IDs are inside: only the owner should see that channel
    const open = !!channel.guild && channel.permissionsFor(channel.guild.roles.everyone)?.has(PermissionFlagsBits.ViewChannel)
    return { sent: true, docs: dump.docs, size: Size(dump.size), url: message.url, open }
}

// One at a time: asked again meanwhile = the same one. Throws when it can't be made or sent
let running = null
function Backup(client, { force = false } = {}) {
    running ??= Make(client, force).finally(() => { running = null })
    return running
}

let timer = null
function StartBackups(client) {
    if (!Config.Channels.Backup) return
    const Check = () => {
        const { at = 0, refusedAt = 0 } = State()
        if (Clock.Now() - Math.max(at, refusedAt ?? 0) < DAY) return
        Backup(client).catch(err => Log.Error('Backup failed, trying again in an hour:', err.message))
    }
    //clientReady can fire again after a reconnect, only keep one timer. The first check waits for the start to be over
    if (timer) return
    timer = setInterval(Check, HOUR)
    setTimeout(Check, 10 * 60 * 1000)
}

module.exports = { Backup, StartBackups }
