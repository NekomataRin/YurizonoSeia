const { GetCanvas, FONT, PlainName } = require('../getFont')
const Clock = require('../../Utils/clock')

/*
Pieces shared by the pictures drawn in the format of Iochi Mari's (/gacha-stats, /song-guess ranking), so both bots look the same:
plain black ground (owner's choice: nothing fancy behind), panels with their top right + bottom left corners cut, outlined text,
Oxanium for numbers, "<title>  ·  Yurizono Seia" + "Generated: <date>" at the bottom.
Only /rank, /leaderboard (each player's rank card) and the welcome / goodbye card (Hifumi, Noa, Hoshino) put a picture in their panels. Used by /rank, /leaderboard, the /quick-math multiplayer ranking, /omikuji-stats, /how-gay-stats and member-card.js.
*/
const NUM_FONT = 'Oxanium, Ubuntu'
// Panels are a bit lighter than the black ground so they stand out
const GROUND = '#0b0b0e', PANEL = '#1b1d27', DARK = '#14151c'
const GREY = '#aeb1c4', TRACK = 'rgba(255, 255, 255, 0.13)'
const GOLD = '#ffd84a', SILVER = '#e6ebf2'
const FOOTER_H = 70
// Size of a picture that can be read without opening it (v2.1.0, owner's wish: PC and phone). Discord on PC shows a picture inside about
// 550 x 350, so a higher one also gets narrower (1486 x 2194 was 237 px wide there). In this shape a PC shows it at 37% and a
// phone at about 25%: texts that matter from 26 px on, and more pictures / pages instead of a higher one
const SCREEN_W = 1486, SCREEN_H = 945

const Num = (n) => Math.round(n).toLocaleString('en-US')
// "25 Dec 2026 | 18:20" (Discord's clock, the phone's time zone)
const DateTime = (d) => `${String(d.getDate()).padStart(2, '0')} ${d.toDateString().split(' ')[1]} ${d.getFullYear()} | ${d.toTimeString().slice(0, 5)}`
// Name of someone in a picture: server nickname, display name, username, the first one that can be drawn
// (a nickname can be only emojis or invisible characters)
const NameOf = (member, user, id) => [member?.displayName, user?.globalName, user?.username].find(n => n && PlainName(n) !== '?') ?? id

// A colour that can be read on the dark panels: a too dark one ('#1f1e33', '#003870') is mixed with white until it can
function Bright(hex, min = 0.28) {
    let [r, g, b] = [1, 3, 5].map(i => parseInt(String(hex).slice(i, i + 2), 16))
    if ([r, g, b].some(Number.isNaN)) return hex
    const Light = () => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    for (let i = 0; i < 12 && Light() < min; i++) [r, g, b] = [r, g, b].map(v => Math.round(v + (255 - v) * 0.15))
    return `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`
}

// Vertical gradient between two heights (texts, frames): 2 colours or more from top to bottom, light enough for the dark ground
function Fade(ctx, y1, y2, colors, min = 0.45) {
    const fade = ctx.createLinearGradient(0, y1, 0, y2)
    colors.forEach((c, i) => fade.addColorStop(i / (colors.length - 1), Bright(c, min)))
    return fade
}

// Picture of a custom emoji ('<:name:id>' / '<a:name:id>'), static
const EmojiURL = (emoji, size = 96) => {
    const id = String(emoji ?? '').match(/:(\d+)>$/)?.[1]
    return (id) ? `https://cdn.discordapp.com/emojis/${id}.png?size=${size}` : null
}

function polygon(ctx, points) {
    ctx.beginPath()
    points.forEach(([px, py]) => ctx.lineTo(px, py))
    ctx.closePath()
}
const CutShape = (ctx, x, y, w, h, cut) => polygon(ctx, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h], [x + cut, y + h], [x, y + h - cut]])

// Picture covering the whole box (cropped, centred; focusY = which height is kept, 0.5 = the middle)
function cover(ctx, img, x, y, w, h, focusY = 0.5) {
    const k = Math.max(w / img.width, h / img.height)
    const sw = w / k, sh = h / k
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * focusY, sw, sh, x, y, w, h)
}

// Panel with its top right and bottom left corners cut. picture = an image shown darkened inside it (rank card background)
function panel(ctx, x, y, w, h, color = null, cut = 16, picture = null) {
    CutShape(ctx, x, y, w, h, cut)
    ctx.fillStyle = PANEL
    ctx.fill()
    if (picture) {
        ctx.save()
        CutShape(ctx, x, y, w, h, cut)
        ctx.clip()
        cover(ctx, picture, x, y, w, h, 0.4)
        // Darker where the names are, the picture shows more on the right
        const shade = ctx.createLinearGradient(x, 0, x + w, 0)
        shade.addColorStop(0, 'rgba(17, 18, 26, 0.9)')
        shade.addColorStop(0.55, 'rgba(17, 18, 26, 0.74)')
        shade.addColorStop(1, 'rgba(17, 18, 26, 0.58)')
        ctx.fillStyle = shade
        ctx.fillRect(x, y, w, h)
        ctx.restore()
    }
    if (!color) return
    CutShape(ctx, x, y, w, h, cut)
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()
}

// Text with a dark border (stroke first so the fill stays crisp)
function outlinedText(ctx, value, x, y, font, color, width = 4, stroke = '#0b0a10') {
    ctx.save()
    ctx.font = font
    ctx.lineJoin = 'round'
    ctx.lineWidth = width
    ctx.strokeStyle = stroke
    ctx.strokeText(value, x, y)
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
    ctx.restore()
}

// Cuts a text with an ellipsis until it fits maxW
function fitText(ctx, value, maxW) {
    if (ctx.measureText(value).width <= maxW) return value
    // Whole characters: rare Han and 𝓝𝓮𝓴𝓸 take 2 JavaScript units, half of one would be drawn as a box
    const t = [...value]
    while (t.length > 1 && ctx.measureText(t.join('') + '…').width > maxW) t.pop()
    return t.join('').trimEnd() + '…'
}

// Text that shrinks until it fits maxW (then it gets cut). Returns its width
function text(ctx, value, x, y, { size = 20, min = 14, color = '#ffffff', font = FONT, weight = 700, align = 'left', maxW = Infinity, line = 4 } = {}) {
    value = String(value)
    ctx.textAlign = align
    ctx.font = `${weight} ${size}px ${font}`
    while (size > min && ctx.measureText(value).width > maxW) ctx.font = `${weight} ${--size}px ${font}`
    const shown = fitText(ctx, value, maxW), width = ctx.measureText(shown).width
    outlinedText(ctx, shown, x, y, `${weight} ${size}px ${font}`, color, line)
    return width
}
const number = (ctx, value, x, y, o = {}) => text(ctx, value, x, y, { font: NUM_FONT, weight: 800, ...o })

// Bar from x, `ratio` (0 - 1) of it filled
function bar(ctx, x, y, w, h, ratio, color) {
    ctx.fillStyle = TRACK
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = color
    ctx.fillRect(x, y, w * Math.min(Math.max(ratio || 0, 0), 1), h)
}

// Avatar / server icon filling a frame with cut corners, in `color`. The first letter of the name stands for a missing picture
function drawAvatar(ctx, x, y, s, avatar, name, color) {
    const k = s / 124, c = 24 * k     // drawn for 124 px, scaled to any size
    const shape = (i, cut) => polygon(ctx, [[x + i, y + i], [x + s - i - cut, y + i], [x + s - i, y + i + cut], [x + s - i, y + s - i], [x + i + cut, y + s - i], [x + i, y + s - i - cut]])
    ctx.save()
    shape(0, c)
    ctx.fillStyle = DARK
    ctx.fill()
    ctx.save()
    ctx.clip()
    if (avatar) {
        const side = Math.min(avatar.width, avatar.height)
        ctx.drawImage(avatar, (avatar.width - side) / 2, (avatar.height - side) / 2, side, side, x, y, s, s)
    } else text(ctx, (PlainName(name).match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase(), x + s / 2, y + s / 2 + 22 * k, { size: Math.round(64 * k), align: 'center' })
    ctx.restore()
    shape(2.5, c - 1.5)
    ctx.strokeStyle = color
    ctx.lineWidth = 5
    ctx.stroke()
    polygon(ctx, [[x + s - 15 * k, y], [x + s, y], [x + s, y + 15 * k]])
    ctx.fillStyle = color
    ctx.fill()
    ctx.restore()
}

// A picture from a file or a URL (avatar, emoji); null when there is none or it can't be loaded
async function LoadImage(src) {
    if (!src) return null
    const Canvas = GetCanvas()
    try {
        if (!/^https?:\/\//.test(src)) return await Canvas.loadImage(src)
        const res = await fetch(src, { signal: AbortSignal.timeout(8000) })
        return (res.ok) ? await Canvas.loadImage(Buffer.from(await res.arrayBuffer())) : null
    } catch {
        return null
    }
}

// Small pictures used again and again (emojis, card pictures), kept decoded. Avatars and rank cards are loaded per picture
const Cache = new Map()
async function LoadCached(src, max = 48) {
    if (Cache.has(src)) {
        const img = Cache.get(src)
        Cache.delete(src)
        Cache.set(src, img)
        return img
    }
    const img = await LoadImage(src)
    if (!img) return null
    Cache.set(src, img)
    if (Cache.size > max) Cache.delete(Cache.keys().next().value)
    return img
}

// New canvas on the plain black ground
async function NewPicture(w, h) {
    const canvas = GetCanvas().createCanvas(w, h), ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.fillStyle = GROUND
    ctx.fillRect(0, 0, w, h)
    return { canvas, ctx }
}

// Section title with a thin rule after it, e.g. "SPECIAL CARDS", from margin to right
function drawSection(ctx, y, title, color, right, margin, size = 28) {
    const font = `italic 700 ${size}px ${FONT}`, base = y + 32 + (size - 28) * 0.7
    ctx.save()
    ctx.textAlign = 'left'
    outlinedText(ctx, title, margin + 4, base, font, color, 5)
    ctx.font = font
    const tw = ctx.measureText(title).width
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(margin + tw + 24, base - size * 0.36)
    ctx.lineTo(right, base - size * 0.36)
    ctx.stroke()
    ctx.restore()
}

// Top of a SCREEN picture (/stamp-book, /omikuji-stats): avatar, name, up to 2 small lines, numbers on the right
// (blocks: [label, value, width, colour, a text instead of a number]). Ends at HEADER_END
const HEADER_END = 184
function drawHeader(ctx, { w, margin, name, notes, avatar, color, blocks }) {
    const s = 148, y = 30, nx = margin + s + 26, gap = 12
    drawAvatar(ctx, margin, y, s, avatar, name, color)
    let x = w - margin - blocks.reduce((n, b) => n + b[2] + gap, -gap)
    const maxW = x - nx - 22
    text(ctx, name, nx, y + ((notes.length > 1) ? 52 : 68), { size: 54, min: 24, line: 6, maxW })
    notes.forEach((note, i) => text(ctx, note, nx, y + ((notes.length > 1) ? 96 : 114) + i * 37, { size: 28, min: 21, color: GREY, maxW }))
    for (const [label, value, bw, c, words] of blocks) {
        panel(ctx, x, y + 6, bw, 136)
        text(ctx, label, x + bw / 2, y + 52, { size: 27, color: GREY, align: 'center', maxW: bw - 20 })
        const write = (words) ? text : number
        write(ctx, value, x + bw / 2, y + 113, { size: (words) ? 40 : 48, min: 22, color: c, align: 'center', maxW: bw - 26, line: 6 })
        x += bw + gap
    }
}

// "<title>  ·  Yurizono Seia" on the left, "Generated: <date>" on the right
function drawFooter(ctx, w, h, title, vi, margin) {
    const fy = h - FOOTER_H + 44
    ctx.textAlign = 'left'
    ctx.font = `700 28px ${FONT}`
    ctx.fillStyle = '#fb8bff'
    ctx.fillText(`${title}  ·  Yurizono Seia`, margin + 4, fy)
    ctx.textAlign = 'right'
    ctx.font = `400 24px ${FONT}`
    ctx.fillStyle = '#d8d8e6'
    ctx.fillText(`${vi ? 'Tạo lúc' : 'Generated'}: ${DateTime(new Date(Clock.Now()))}`, w - margin - 4, fy)
}

// Async + JPEG: encoding doesn't block the bot (the phone), and is much smaller than a PNG
const Encode = (canvas) => canvas.encode('jpeg', 90)

module.exports = {
    FONT, NUM_FONT, GROUND, GREY, TRACK, PANEL, DARK, GOLD, SILVER, FOOTER_H, SCREEN_W, SCREEN_H, HEADER_END,
    Num, DateTime, PlainName, NameOf, Bright, Fade, EmojiURL, polygon, cover, panel, outlinedText, fitText, text, number, bar,
    drawAvatar, LoadImage, LoadCached, NewPicture, drawSection, drawHeader, drawFooter, Encode
}
