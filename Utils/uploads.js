const path = require('path')
const { MessagePayload, REST, Routes } = require('discord.js')

// Files people upload in a form (FileUploadBuilder), posted again by Seia
const MB = 1024 * 1024
// Biggest file a bot can send, by boost level of the server
const PerFile = (guild) => ({ 2: 50, 3: 100 }[guild.premiumTier] ?? 10) * MB
// All files of one message: they are kept in the phone's memory while they are sent
const Total = 50 * MB

// Pictures Discord can show in a gallery. Anything else (heic, svg, videos, pdf...) stays a file to download
const Pictures = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }

// "attachment://name" only works with plain names: "Ảnh đẹp.png" -> "Anh_dep.png", "写真.png" -> "file.png", never the same one twice
const Plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._]+/, '')
function PlainFileName(name, Used) {
    const { name: base, ext } = path.parse(String(name ?? ''))
    const plain = `${Plain(base).slice(0, 80) || 'file'}${(Plain(ext)) ? `.${Plain(ext).slice(0, 10)}` : ''}`
    let unique = plain
    for (let i = 2; Used.has(unique); i++) unique = `${i}-${plain}`
    Used.add(unique)
    return unique
}

// Files Seia couldn't send there: [] = all fine. Checked before anything is downloaded
function TooBig(uploads, guild) {
    const big = uploads.filter(f => f.size > PerFile(guild))
    if (big.length) return big
    return (uploads.reduce((n, f) => n + f.size, 0) > Total) ? uploads : []
}

// Downloads them all -> [{ attachment, name, picture }], throws when one can't be
async function Download(uploads) {
    const Used = new Set(), named = uploads.map(f => ({ url: f.url, name: PlainFileName(f.name, Used), picture: Boolean(Pictures[f.contentType?.split(';')[0]]) }))
    return Promise.all(named.map(async ({ url, name, picture }) => {
        const res = await fetch(url, { signal: AbortSignal.timeout(120000) })
        if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
        return { attachment: Buffer.from(await res.arrayBuffer()), name, picture }
    }))
}

// channel.send() gives up after 15 seconds and tries again: too short for big files on the phone's network.
// Here: 3 minutes, one try only (so it's never posted twice)
async function SendFiles(channel, payload) {
    const { body, files } = await MessagePayload.create(channel, payload).resolveBody().resolveFiles()
    const rest = new REST({ version: '10', timeout: 180000, retries: 0 }).setToken(channel.client.token)
    return rest.post(Routes.channelMessages(channel.id), { body, files })
}

module.exports = { PerFile, Total, MB, TooBig, Download, SendFiles, PlainFileName }
