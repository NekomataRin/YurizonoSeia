const { AttachmentBuilder } = require('discord.js')
const path = require('path')

const P = require('./panels')
const { GetCanvas } = require('../getFont')
const { Groups, Colors } = require('../../Assets/Achievements/stamps')
const Icons = require('../../Assets/Achievements/icons')
const { Top3 } = require('../../Assets/RankCards/tiers')

/*
The 2 pictures of /stamp-book (v2.0.0), same size (owner's rule), one under the other in one box: every stamp as a tile (seal with
its icon, name, stars, how to get it, then the day it was given or how far the user is).
- a stamp they don't have yet: grey, a secret one shows "???"
- one stamp that can't be earned anymore (`Why` = 'over'): faint, hatched, with a small tape
- a section the user can't get (`Why` = 'exempt', Functions/Fun/stamp-book.js): its tiles are faint and hatched, behind a tape that says why (owner's
  idea: red stripes = forbidden), and they aren't counted in the numbers of the header
The details pages (menu under them): one picture per section, 2 bigger tiles per row, with what Seia says about each stamp (notes.js; a
secret one that isn't found yet only gives a hint) and how many people of the server have it.
Star = the rarity mark of Iochi Mari's /song-gacha (Arknights: Endfield), the same picture file.
*/
const W = 1486, M = 44, COLS = 6, GAP = 12, TILE_W = (W - M * 2 - GAP * (COLS - 1)) / COLS, TILE_H = 178, STEP = TILE_H + 12      // 6 per row = owner's choice
const HEADER_H = 222, TITLE_H = 54, SECTION_GAP = 12, SEAL = 80
const AssetFile = (name) => path.join(__dirname, '..', '..', 'Assets', 'Achievements', name)
// Picture of a stamp's emote, null = it has none, or it can't be loaded right now (the icon is drawn then)
const EmoteOf = ({ Emote }) => (Emote) ? P.LoadCached(P.EmojiURL(Emote) ?? AssetFile(Emote), 96) : null
const OFF = '#6b6f83'

const RARITY_H = 100, RARITY = TITLE_H + RARITY_H + SECTION_GAP      // the numbers per star, under the shorter picture
const Rows = (list) => Math.ceil(list.length / COLS)
// Sections of each picture (the first one always under the header) and which one ends with the numbers per star, shared so both
// pictures come out as low as possible (a server without /omikuji has fewer). -> { pages: [groups, groups], rarity: 0 / 1, height }
function Pages(stamps) {
    const [first, ...rest] = Groups.filter(g => stamps.some(s => s.Group === g.Key))
    const Height = (list, top) => list.reduce((h, g) => h + TITLE_H + Rows(stamps.filter(s => s.Group === g.Key)) * STEP + SECTION_GAP, top)
    let best = null
    for (let split = 0; split < 2 ** rest.length; split++) {
        const pages = [[first, ...rest.filter((_, i) => !(split >> i & 1))], rest.filter((_, i) => split >> i & 1)]
        const h = [Height(pages[0], HEADER_H), Height(pages[1], 26)], rarity = (h[0] < h[1]) ? 0 : 1
        const height = Math.max(h[rarity] + RARITY, h[1 - rarity])
        if (!best || height < best.height) best = { pages, rarity, height }
    }
    return best
}

// Colours of a stamp, top to bottom: 4 - 6 stars have Endfield's own 3 (like the top 3 of a ranking), the others one
const Shades = (stars) => Top3[6 - stars] ?? [Colors[stars - 1], Colors[stars - 1]]

function drawIcon(ctx, name, x, y, size, color) {
    const { Path2D } = GetCanvas()
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 512, size / 512)
    ctx.fillStyle = color
    ctx.fill(new Path2D(Icons[name] ?? Icons.ghost))
    ctx.restore()
}

// The seal: the colours of its stars with a dark icon pressed into it, or its emote (stamp.Picture) in a frame of those colours.
// Not owned = grey, secret = "?"
function drawSeal(ctx, x, y, s, stamp, owned) {
    const cut = s * 0.17, shape = (i) => P.polygon(ctx, [[x + i, y + i], [x + s - cut - i * 0.4, y + i], [x + s - i, y + cut + i * 0.4], [x + s - i, y + s - i], [x + cut + i * 0.4, y + s - i], [x + i, y + s - cut - i * 0.4]])
    ctx.save()
    shape(0)
    ctx.fillStyle = (owned) ? P.Fade(ctx, y, y + s, Shades(stamp.Stars), 0) : '#262934'
    ctx.fill()
    if (stamp.Picture) {
        const i = s * 0.07
        shape(i)
        ctx.fillStyle = '#191722'
        ctx.fill()
        ctx.clip()
        if (!owned) {
            ctx.globalAlpha *= 0.4
            ctx.filter = 'grayscale(1)'
        }
        //The whole emote, not cropped: some are wide
        const img = stamp.Picture, k = (s - i * 2) / Math.max(img.width, img.height)
        ctx.drawImage(img, x + (s - img.width * k) / 2, y + (s - img.height * k) / 2, img.width * k, img.height * k)
        return ctx.restore()
    }
    shape(s * 0.065)
    ctx.lineWidth = Math.max(1.6, s * 0.024)
    ctx.strokeStyle = (owned) ? 'rgba(16, 14, 22, 0.62)' : '#3d4150'
    ctx.stroke()
    const color = (owned) ? '#15131c' : OFF
    if (!owned && stamp.Secret) P.text(ctx, '?', x + s / 2, y + s * 0.68, { size: Math.round(s * 0.5), color, align: 'center', line: 0.01 })
    else drawIcon(ctx, stamp.Icon, x + s * 0.17, y + s * 0.17, s * 0.66, color)
    ctx.restore()
}

function drawStars(ctx, star, n, x, y, h, owned) {
    ctx.save()
    if (!owned) ctx.globalAlpha *= 0.35
    for (let i = 0; i < n; i++) ctx.drawImage(star, x + i * h * 0.97, y, star.width * h / star.height, h)
    ctx.restore()
}

const DayOf = (at) => P.DateTime(new Date(at)).split(' | ')[0]

// Upright like a card: seal, name, stars, how to get it, then the day it was given or how far the user is
function drawTile(ctx, x, y, stamp, star, vi) {
    const owned = !!stamp.At, color = P.Bright(Colors[stamp.Stars - 1], 0.45), hidden = stamp.Secret && !owned, cx = x + TILE_W / 2, maxW = TILE_W - 18
    const [name, how] = (hidden) ? ['???', (stamp.Why) ? '' : (vi ? 'Ấn bí mật' : 'Secret stamp')] : stamp[(vi) ? 'vi' : 'en']
    P.panel(ctx, x, y, TILE_W, TILE_H, (owned) ? color : null, 14)
    drawSeal(ctx, cx - SEAL / 2, y + 11, SEAL, stamp, owned)
    P.text(ctx, name, cx, y + 112, { size: 20, min: 13, color: (owned) ? '#ffffff' : P.GREY, align: 'center', maxW })
    const h = 16
    drawStars(ctx, star, stamp.Stars, cx - ((stamp.Stars - 1) * h * 0.97 + star.width * h / star.height) / 2, y + 119, h, owned)
    if (how) P.text(ctx, how, cx, y + 151, { size: 15, min: 11, color: P.GREY, align: 'center', line: 3, maxW })
    if (owned) return P.number(ctx, DayOf(stamp.At), cx, y + 169, { size: 14, color, align: 'center', line: 3 })
    if (hidden || stamp.Goal === 1) return
    //How far: a bar and "n / goal"
    const label = `${P.Num(Math.floor(stamp.Now))} / ${P.Num(stamp.Goal)}`, lw = P.number(ctx, label, x + TILE_W - 12, y + 169, { size: 13, color: P.GREY, align: 'right', line: 3 })
    P.bar(ctx, x + 16, y + 160, TILE_W - lw - 38, 8, stamp.Now / stamp.Goal, color)
}

// Diagonal stripes filling the current clip
function drawStripes(ctx, x, y, w, h, color, wide, step) {
    ctx.fillStyle = color
    for (let i = x - h; i < x + w; i += step) {
        P.polygon(ctx, [[i, y + h], [i + h, y], [i + h + wide, y], [i + wide, y + h]])
        ctx.fill()
    }
}
// Draw() only inside a box (cut = the cut corners of a panel)
function Clipped(ctx, x, y, w, h, Draw, cut = 0) {
    ctx.save()
    P.polygon(ctx, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h], [x + cut, y + h], [x, y + h - cut]])
    ctx.clip()
    Draw()
    ctx.restore()
}
const RED = '#ff3b3f'

// Red stripes over a tile nobody can get
const drawHatch = (ctx, x, y, w, h) => Clipped(ctx, x, y, w, h, () => {
    ctx.globalAlpha = 0.17
    drawStripes(ctx, x, y, w, h, RED, 13, 40)
}, 14)

// A stamp that can't be earned anymore: small tape across its tile
function drawOver(ctx, stamp, x, y, w, h, vi) {
    //On the small tiles over the seal, so the name can still be read
    const th = 44, ty = (w > TILE_W) ? y + (h - th) / 2 : y + 29
    drawHatch(ctx, x, y, w, h)
    ctx.fillStyle = '#120c10'
    ctx.fillRect(x, ty, w, th)
    for (const ey of [ty, ty + th - 7]) Clipped(ctx, x, ey, w, 7, () => drawStripes(ctx, x, ey, w, 7, RED, 11, 22))
    //The big tiles of the details page have room for the reason
    const over = vi ? 'ĐÃ HẾT HẠN' : 'EXPIRED', why = (w > TILE_W) ? `  ·  ${stamp[(vi) ? 'vi' : 'en'][1]}` : ''
    P.text(ctx, over + why, x + w / 2, ty + 29, { size: 19, color: P.Bright(RED, 0.45), align: 'center', line: 4 })
}
// Draws a tile, faint under that tape when its stamp is over
function Faint(ctx, stamp, x, y, w, h, vi, Draw) {
    if (stamp.Why !== 'over') return Draw()
    ctx.save()
    ctx.globalAlpha = 0.35
    Draw()
    ctx.restore()
    drawOver(ctx, stamp, x, y, w, h, vi)
}
// Stamps of a list that count for the user
const Counted = (list) => list.filter(s => !s.Why)

// Exempt from a whole section: a tape across its faint tiles, with striped edges and a ban sign
function drawTape(ctx, y, h, n, vi) {
    const [title, line] = vi
        ? ['ĐƯỢC MIỄN', `/how-gay không kiểm tra người này, nên ${n} ấn ở đây không tính vào tổng`]
        : ['EXEMPT', `/how-gay doesn't check this person: these ${n} stamps aren't counted in the total`]
    const x = M, w = W - M * 2, sh = 158, edge = 22, sy = y + (h - sh) / 2
    ctx.fillStyle = '#120c10'
    ctx.fillRect(x, sy, w, sh)
    for (const ey of [sy, sy + sh - edge]) Clipped(ctx, x, ey, w, edge, () => {
        ctx.fillStyle = '#1b0f13'
        ctx.fillRect(x, ey, w, edge)
        drawStripes(ctx, x, ey, w, edge, RED, 26, 52)
    })
    //Sign + text, centred together
    ctx.font = `700 22px ${P.FONT}`
    const icon = 78, total = icon + 28 + ctx.measureText(line).width, ix = x + (w - total) / 2, mid = sy + sh / 2
    const d = (icon / 2 - 6) * Math.SQRT1_2
    ctx.save()
    ctx.strokeStyle = RED
    ctx.lineWidth = 11
    ctx.beginPath()
    ctx.arc(ix + icon / 2, mid, icon / 2 - 6, 0, Math.PI * 2)
    ctx.moveTo(ix + icon / 2 - d, mid - d)
    ctx.lineTo(ix + icon / 2 + d, mid + d)
    ctx.stroke()
    ctx.restore()
    P.text(ctx, title, ix + icon + 28, mid - 4, { size: 36, color: P.Bright(RED, 0.45), line: 5 })
    P.text(ctx, line, ix + icon + 28, mid + 34, { size: 22, color: '#ffffff' })
}

// Stamps owned per number of stars, the end of the shorter picture
function drawRarity(ctx, y, stamps, star, vi) {
    const n = Colors.length, w = (W - M * 2 - GAP * (n - 1)) / n
    P.drawSection(ctx, y, vi ? 'TỔNG KẾT THEO SAO' : 'BY STARS', P.GOLD, W - M, M)
    Colors.forEach((hex, i) => {
        const list = stamps.filter(s => !s.Why && s.Stars === i + 1), owned = list.filter(s => s.At).length, x = M + i * (w + GAP), top = y + TITLE_H, color = P.Bright(hex, 0.45), h = 20
        P.panel(ctx, x, top, w, RARITY_H, (list.length && owned === list.length) ? color : null, 14)
        drawStars(ctx, star, i + 1, x + (w - (i * h * 0.97 + star.width * h / star.height)) / 2, top + 15, h, true)
        P.number(ctx, `${owned} / ${list.length}`, x + w / 2, top + 66, { size: 26, color, align: 'center', maxW: w - 24 })
        P.bar(ctx, x + 18, top + 78, w - 36, 9, (list.length) ? owned / list.length : 0, color)
    })
}

function drawHeader(ctx, { name, notes, avatar, stamps, vi }) {
    const can = stamps.filter(s => !s.Why), owned = can.filter(s => s.At), Sum = (list) => list.reduce((n, s) => n + s.Stars, 0)
    const best = [...owned].sort((a, b) => b.Stars - a.Stars || b.At - a.At)[0], color = (best) ? P.Bright(Colors[best.Stars - 1], 0.45) : P.GREY
    const s = 124, ay = 36, nx = M + s + 24
    P.drawAvatar(ctx, M, ay, s, avatar, name, color)
    const blocks = [
        [vi ? 'Ấn đã có' : 'Stamps', `${owned.length} / ${can.length}`, 190, P.GOLD],
        [vi ? 'Số sao' : 'Stars', `${Sum(owned)} / ${Sum(can)}`, 210, P.GOLD],
        [vi ? 'Ấn quý nhất' : 'Best stamp', best?.[(vi) ? 'vi' : 'en'][0] ?? '--', 260, color]
    ]
    let bx = W - M - blocks.reduce((n, b) => n + b[2], 0) - 28
    P.text(ctx, name, nx, ay + 46, { size: 42, min: 24, line: 6, maxW: bx - nx - 24 })
    notes.forEach((note, i) => P.text(ctx, note, nx, ay + 84 + i * 31, { size: 21, color: P.GREY, maxW: bx - nx - 24 }))
    blocks.forEach(([label, value, bw, c], i) => {
        P.panel(ctx, bx, ay + 8, bw, 108)
        P.text(ctx, label, bx + bw / 2, ay + 44, { size: 20, color: P.GREY, align: 'center', maxW: bw - 20 })
        const write = (i < 2) ? P.number : P.text
        write(ctx, value, bx + bw / 2, ay + 91, { size: (i < 2) ? 36 : 30, min: 16, color: c, align: 'center', maxW: bw - 28, line: 5 })
        bx += bw + 14
    })
    P.bar(ctx, M, ay + s + 20, W - M * 2, 14, (can.length) ? owned.length / can.length : 0, P.GOLD)
}

// Pure renderer (no Discord, no database; the emotes come from Discord's CDN): stamps = BookOf(). -> the 2 pictures
async function RenderStampBook({ stamps: Book, name, notes = [], avatar = null, vi = false }) {
    //A secret stamp that isn't found yet stays a "?"
    const stamps = await Promise.all(Book.map(async s => ({ ...s, Picture: (s.Secret && !s.At) ? null : await EmoteOf(s) })))
    const star = await P.LoadCached(AssetFile('star.png')), { pages, rarity, height } = Pages(stamps), H = height + P.FOOTER_H
    const Draw = async (page) => {
        const { canvas, ctx } = await P.NewPicture(W, H)
        let y = (page) ? 26 : HEADER_H
        if (!page) drawHeader(ctx, { name: P.PlainName(name), notes, avatar, stamps, vi })
        for (const group of pages[page]) {
            const list = stamps.filter(s => s.Group === group.Key), why = list[0]?.Why, h = Rows(list) * STEP - 14
            P.drawSection(ctx, y, `${group[(vi) ? 'vi' : 'en'].toUpperCase()}${(why) ? '' : `   ${list.filter(s => s.At).length} / ${Counted(list).length}`}`, (why) ? P.Bright(RED, 0.45) : P.GOLD, W - M, M)
            y += TITLE_H
            ctx.save()
            if (why) ctx.globalAlpha = 0.3
            list.forEach((stamp, i) => {
                const tx = M + (i % COLS) * (TILE_W + GAP), ty = y + Math.floor(i / COLS) * STEP
                Faint(ctx, stamp, tx, ty, TILE_W, TILE_H, vi, () => drawTile(ctx, tx, ty, stamp, star, vi))
            })
            ctx.restore()
            if (why) list.forEach((_, i) => drawHatch(ctx, M + (i % COLS) * (TILE_W + GAP), y + Math.floor(i / COLS) * STEP, TILE_W, TILE_H))
            if (why) drawTape(ctx, y, h, list.length, vi)
            y += h + 14 + SECTION_GAP
        }
        if (page === rarity) drawRarity(ctx, y, stamps, star, vi)
        P.drawFooter(ctx, W, H, vi ? 'Sổ Ấn' : 'Stamp Book', vi, M)
        return P.Encode(canvas)
    }
    return [await Draw(0), await Draw(1)]
}

// Text on up to `max` lines, cut between words: lines about as long as each other, no single word left alone on the last one
// (the last line is shortened when there's more)
function Wrap(ctx, value, maxW, max) {
    const Cut = (width) => {
        const lines = ['']
        for (const word of value.split(' ')) {
            const longer = (lines.at(-1)) ? `${lines.at(-1)} ${word}` : word
            if (ctx.measureText(longer).width <= width || !lines.at(-1)) lines[lines.length - 1] = longer
            else lines.push(word)
        }
        return lines
    }
    let lines = Cut(maxW)
    if (lines.length > max) return [...lines.slice(0, max - 1), P.fitText(ctx, lines.slice(max - 1).join(' '), maxW)]
    for (let width = maxW - 10; width > maxW / 2; width -= 10) {
        const tighter = Cut(width)
        if (tighter.length > lines.length) break
        lines = tighter
    }
    return lines
}

const D_COLS = 2, D_GAP = 18, D_W = (W - M * 2 - D_GAP) / D_COLS, D_H = 152, D_STEP = D_H + 14, D_TOP = 168, D_SEAL = 112

function drawDetail(ctx, x, y, stamp, owners, star, vi) {
    const lang = (vi) ? 'vi' : 'en', other = (vi) ? 'en' : 'vi', owned = !!stamp.At, hidden = stamp.Secret && !owned, color = P.Bright(Colors[stamp.Stars - 1], 0.45)
    const [name, how] = (hidden) ? ['???', vi ? 'Ấn bí mật' : 'Secret stamp'] : stamp[lang], tx = x + D_SEAL + 38, right = x + D_W - 20, maxW = right - tx
    P.panel(ctx, x, y, D_W, D_H, (owned) ? color : null, 16)
    drawSeal(ctx, x + 20, y + (D_H - D_SEAL) / 2, D_SEAL, stamp, owned)

    const h = 22, starsW = (stamp.Stars - 1) * h * 0.97 + star.width * h / star.height
    drawStars(ctx, star, stamp.Stars, right - starsW, y + 18, h, owned)
    P.text(ctx, name, tx, y + 38, { size: 26, min: 17, color: (owned) ? '#ffffff' : P.GREY, maxW: maxW - starsW - 16 })
    //The name in the other language too, the memes have only one
    P.text(ctx, (hidden || stamp[other][0] === name) ? how : `${how}  ·  ${stamp[other][0]}`, tx, y + 63, { size: 17, color: P.GREY, line: 3, maxW })

    const note = (hidden) ? ((stamp.Hint[lang]) ? `${vi ? 'Gợi ý' : 'Hint'}: ${stamp.Hint[lang]}` : '') : stamp.Note[lang]
    ctx.font = `400 18px ${P.FONT}`
    Wrap(ctx, note, maxW, 2).forEach((line, i) => P.text(ctx, line, tx, y + 90 + i * 22, { size: 18, weight: 400, line: 3, color: (owned) ? '#e6e6f0' : '#9a9db0' }))

    //Bottom line: the day it was given or how far the user is on the left, how many people have it on the right
    const by = y + D_H - 14, count = owners[stamp.Key] ?? 0
    P.text(ctx, (count) ? (vi ? `${P.Num(count)} người có` : `${P.Num(count)} ${(count === 1) ? 'person has' : 'people have'} it`) : (vi ? 'Chưa ai có' : 'Nobody has it yet'), right, by, { size: 16, color: P.GREY, align: 'right', line: 3 })
    if (owned) return P.number(ctx, DayOf(stamp.At), tx, by, { size: 18, color, line: 3 })
    if (hidden || stamp.Why || stamp.Goal === 1) return
    P.bar(ctx, tx, by - 11, 200, 10, stamp.Now / stamp.Goal, color)
    P.number(ctx, `${P.Num(Math.floor(stamp.Now))} / ${P.Num(stamp.Goal)}`, tx + 212, by, { size: 16, color: P.GREY, line: 3 })
}

// Details page of one section. stamps = BookOf(), owners = OwnersOf()
async function RenderStampDetails({ stamps: Book, group: key, owners = {}, name, avatar = null, vi = false }) {
    const group = Groups.find(g => g.Key === key), star = await P.LoadCached(AssetFile('star.png'))
    const list = await Promise.all(Book.filter(s => s.Group === key).map(async s => ({ ...s, Picture: (s.Secret && !s.At) ? null : await EmoteOf(s) })))
    const why = list[0]?.Why, owned = list.filter(s => s.At).length, rows = Math.ceil(list.length / D_COLS), H = D_TOP + rows * D_STEP + 6 + P.FOOTER_H
    const { canvas, ctx } = await P.NewPicture(W, H)

    const shown = P.PlainName(name), color = (why) ? P.Bright(RED, 0.45) : P.GOLD
    P.drawAvatar(ctx, M, 32, 104, avatar, shown, color)
    P.text(ctx, group[(vi) ? 'vi' : 'en'].toUpperCase(), M + 128, 78, { size: 40, weight: 'italic 700', color, line: 6 })
    P.text(ctx, shown, M + 128, 116, { size: 24, color: P.GREY, maxW: 620 })
    if (!why) {
        P.number(ctx, `${owned} / ${Counted(list).length}`, W - M, 84, { size: 46, color: P.GOLD, align: 'right', line: 6 })
        P.bar(ctx, W - M - 420, 104, 420, 14, owned / Counted(list).length, P.GOLD)
    }

    const at = (i) => [M + (i % D_COLS) * (D_W + D_GAP), D_TOP + Math.floor(i / D_COLS) * D_STEP]
    ctx.save()
    if (why) ctx.globalAlpha = 0.3
    list.forEach((stamp, i) => Faint(ctx, stamp, ...at(i), D_W, D_H, vi, () => drawDetail(ctx, ...at(i), stamp, owners, star, vi)))
    ctx.restore()
    if (why) {
        list.forEach((_, i) => drawHatch(ctx, ...at(i), D_W, D_H))
        drawTape(ctx, D_TOP, rows * D_STEP - 14, list.length, vi)
    }
    P.drawFooter(ctx, W, H, vi ? 'Sổ Ấn - Chi Tiết' : 'Stamp Book - Details', vi, M)
    return P.Encode(canvas)
}

// One seal alone, for the "new stamp" message (PNG: nothing behind it)
async function StampImage(stamp) {
    const S = 192, canvas = GetCanvas().createCanvas(S, S)
    drawSeal(canvas.getContext('2d'), 6, 6, S - 12, { ...stamp, Picture: await EmoteOf(stamp) }, true)
    return canvas.encode('png')
}

// -> [[attachment, image reference] x 2]
async function StampBookImages({ avatarUrl, ...book }) {
    const Pictures = await RenderStampBook({ ...book, avatar: await P.LoadImage(avatarUrl) })
    return Pictures.map((buffer, i) => {
        const file = `stamp-book-${i + 1}.jpg`
        return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
    })
}

// -> [attachment, image reference]
async function StampDetailsImage({ avatarUrl, ...book }) {
    const file = `stamp-book-${book.group}.jpg`
    return [new AttachmentBuilder(await RenderStampDetails({ ...book, avatar: await P.LoadImage(avatarUrl) }), { name: file }), `attachment://${file}`]
}

module.exports = { StampBookImages, StampDetailsImage, RenderStampBook, RenderStampDetails, StampImage }
