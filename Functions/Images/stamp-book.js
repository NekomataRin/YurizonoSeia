const { AttachmentBuilder } = require('discord.js')
const path = require('path')

const P = require('./panels')
const { GetCanvas } = require('../getFont')
const { Groups, Colors } = require('../../Assets/Achievements/stamps')
const Icons = require('../../Assets/Achievements/icons')
const { Top3 } = require('../../Assets/RankCards/tiers')

/*
The pictures of /stamp-book. All of them have the shape of P.SCREEN_W x SCREEN_H, so they can be read on PC and phone without opening them:
1. the whole book: 4 pages (Parts) of one picture each (owner, v2.5.0: several under each other were too much to scroll), the first with the header + the numbers per star. Only the seals, as big as they
   fit (their names can't be big enough to read there): in colour = theirs, grey = not yet, a chain link = it waits for the stamp before it
   (`Chained`), "?" = a secret one or a character of /omikuji the user hasn't met (`Face`)
2. the details (menu under them): PER_PAGE stamps of one section on 2 pictures, 2 per row, with the name, how to get it, what Seia says
   about it (notes.js; a secret one that isn't found yet only gives a hint), how far the user is and how many people of the server have it
- one stamp that can't be earned anymore (`Why` = 'over') or not on this server (`Why` = 'away', no Iochi Mari): faint, hatched, with a small tape
- a section the user can't get (all of it 'exempt' or 'away', Functions/Fun/stamp-book.js): its stamps are faint and hatched, behind a tape that says why (owner's
  idea: red stripes = forbidden), and they aren't counted in the numbers of the header
Star = the rarity mark of Iochi Mari's /song-gacha (Arknights: Endfield), the same picture file.
*/
const W = P.SCREEN_W, H = P.SCREEN_H, M = 44, INNER = W - M * 2, BOTTOM = H - P.FOOTER_H
const AssetFile = (name) => path.join(__dirname, '..', '..', 'Assets', 'Achievements', name)
// Picture of a stamp's emote, null = it has none, or it can't be loaded right now (the icon is drawn then). 240 = every stamp stays in memory
// (about 15 MB): with fewer, each turned page downloads its emotes again
const EmoteOf = ({ Emote }) => (Emote) ? P.LoadCached(P.EmojiURL(Emote, 128) ?? AssetFile(Emote), 240) : null
const OFF = '#6b6f83', RED = '#ff3b3f'

// Colours of a stamp, top to bottom: 4 - 6 stars have Endfield's own 3 (like the top 3 of a ranking), the others one
const Shades = (stars) => Top3[6 - stars] ?? [Colors[stars - 1], Colors[stars - 1]]
// Stamps of a list that count for the user / that they have
const Counted = (list) => list.filter(s => !s.Why), Owned = (list) => list.filter(s => s.At).length
// Nothing of a section can be earned (and nothing of it is theirs): why, else null
const Closed = (list) => ['exempt', 'away'].find(why => list.length && list.every(s => s.Why === why)) ?? null
// The small tape of one stamp
const SmallTapes = { over: { vi: 'ĐÃ HẾT HẠN', en: 'EXPIRED' }, away: { vi: 'VẮNG MARI', en: 'NO MARI HERE' } }
// Where the stamps of a section are earned (`Shared` in stamps.js)
const ScopeOf = (group, vi) => (group.Shared) ? (vi ? 'Tính chung mọi server' : 'Counted over every server') : (vi ? 'Riêng server này' : 'This server only')
const TagColor = (group) => (group.Shared) ? '#8fd3ff' : P.GREY
const DayOf = (at) => P.DateTime(new Date(at)).split(' | ')[0]

function drawIcon(ctx, name, x, y, size, color) {
    const { Path2D } = GetCanvas()
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 512, size / 512)
    ctx.fillStyle = color
    ctx.fill(new Path2D(Icons[name] ?? Icons.ghost))
    ctx.restore()
}

// The shape of a seal: its top right + bottom left corners cut, i = how far inside
function SealShape(ctx, x, y, s, i = 0) {
    const cut = s * 0.17
    P.polygon(ctx, [[x + i, y + i], [x + s - cut - i * 0.4, y + i], [x + s - i, y + cut + i * 0.4], [x + s - i, y + s - i], [x + cut + i * 0.4, y + s - i], [x + i, y + s - cut - i * 0.4]])
}

// One chain link in the middle of a seal: lying, flat, in the colour and the line width of the "?" (owner: no texture, nothing raised)
function drawLink(ctx, x, y, s, color) {
    const r = s * 0.12, end = s * 0.15
    ctx.save()
    ctx.translate(x + s / 2, y + s / 2)
    ctx.strokeStyle = color
    ctx.lineWidth = s * 0.075
    for (const side of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(side * s * 0.075, -r)
        ctx.lineTo(side * end, -r)
        ctx.arc(side * end, 0, r, -Math.PI / 2, Math.PI / 2, side < 0)
        ctx.lineTo(side * s * 0.075, r)
        ctx.stroke()
    }
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-s * 0.1, 0)
    ctx.lineTo(s * 0.1, 0)
    ctx.stroke()
    ctx.restore()
}

// The seal: the colours of its stars with a dark icon pressed into it, or its emote (stamp.Picture) in a frame of those colours.
// Not owned = grey, secret = "?", chain link = the stamp before it comes first
function drawSeal(ctx, x, y, s, stamp, owned) {
    ctx.save()
    SealShape(ctx, x, y, s)
    ctx.fillStyle = (owned) ? P.Fade(ctx, y, y + s, Shades(stamp.Stars), 0) : '#262934'
    ctx.fill()
    if (stamp.Picture) {
        const i = s * 0.07
        SealShape(ctx, x, y, s, i)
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
    SealShape(ctx, x, y, s, s * 0.065)
    ctx.lineWidth = Math.max(1.6, s * 0.024)
    ctx.strokeStyle = (owned) ? 'rgba(16, 14, 22, 0.62)' : '#3d4150'
    ctx.stroke()
    const color = (owned) ? '#15131c' : OFF
    if (stamp.Chained && (stamp.Veil || !owned)) drawLink(ctx, x, y, s, color)
    else if (stamp.Veil || (!owned && (stamp.Secret || stamp.Face))) P.text(ctx, '?', x + s / 2, y + s * 0.68, { size: Math.round(s * 0.5), color, align: 'center', line: 0.01 })
    else drawIcon(ctx, stamp.Icon, x + s * 0.17, y + s * 0.17, s * 0.66, color)
    ctx.restore()
}

const StarsWidth = (star, n, h) => (n - 1) * h * 0.97 + star.width * h / star.height
function drawStars(ctx, star, n, x, y, h, owned) {
    ctx.save()
    if (!owned) ctx.globalAlpha *= 0.35
    for (let i = 0; i < n; i++) ctx.drawImage(star, x + i * h * 0.97, y, star.width * h / star.height, h)
    ctx.restore()
}

// Diagonal stripes filling the current clip
function drawStripes(ctx, x, y, w, h, color, wide, step) {
    ctx.fillStyle = color
    for (let i = x - h; i < x + w; i += step) {
        P.polygon(ctx, [[i, y + h], [i + h, y], [i + h + wide, y], [i + wide, y + h]])
        ctx.fill()
    }
}
// Draw() only inside what Shape() draws the outline of
function Clipped(ctx, Shape, Draw) {
    ctx.save()
    Shape()
    ctx.clip()
    Draw()
    ctx.restore()
}
const Box = (ctx, x, y, w, h, cut = 0) => () => P.polygon(ctx, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h], [x + cut, y + h], [x, y + h - cut]])

// Red stripes over something nobody can get
const drawHatch = (ctx, x, y, w, h, Shape) => Clipped(ctx, Shape, () => {
    ctx.globalAlpha = 0.17
    drawStripes(ctx, x, y, w, h, RED, 13, 40)
})

// Dark band with striped edges
function drawBand(ctx, x, y, w, h, edge, wide) {
    ctx.fillStyle = '#120c10'
    ctx.fillRect(x, y, w, h)
    for (const ey of [y, y + h - edge]) Clipped(ctx, Box(ctx, x, ey, w, edge), () => drawStripes(ctx, x, ey, w, edge, RED, wide, wide * 2))
}

// Something of a stamp that can't be earned (SmallTapes): faint, hatched, under a small band (with the reason when there's room for it)
function Faint(ctx, stamp, [x, y, w, h], Shape, reason, Draw) {
    if (!SmallTapes[stamp.Why]) return Draw()
    ctx.save()
    ctx.globalAlpha = 0.35
    Draw()
    ctx.restore()
    drawHatch(ctx, x, y, w, h, Shape)
    const bh = (reason) ? 68 : h * 0.3, by = y + (h - bh) / 2
    drawBand(ctx, x, by, w, bh, bh * 0.15, (reason) ? 14 : 9)
    if (reason) P.text(ctx, reason, x + w / 2, by + 44, { size: 28, min: 20, color: P.Bright(RED, 0.45), align: 'center', maxW: w - 30 })
}

// Nobody gets anything of a whole section (Closed): a tape across its faint stamps, with striped edges and a ban sign
function drawTape(ctx, y, h, n, vi, why) {
    const [title, line] = (why === 'away')
        ? (vi ? ['VẮNG MARI', `Server này không có Iochi Mari, ${n} ấn ở đây không tính vào tổng`]
            : ['NO MARI HERE', `Iochi Mari isn't on this server: these ${n} stamps aren't counted`])
        : (vi ? ['ĐƯỢC MIỄN', `/how-gay không kiểm tra người này, ${n} ấn ở đây không tính vào tổng`]
            : ['EXEMPT', `/how-gay doesn't check this person: these ${n} stamps aren't counted`])
    const sh = Math.max(Math.min(180, h * 0.78), 146), sy = y + (h - sh) / 2, mid = sy + sh / 2
    drawBand(ctx, M, sy, INNER, sh, sh * 0.12, 26)
    //Sign + text, centred together
    ctx.font = `700 30px ${P.FONT}`
    const icon = 92, x = M + (INNER - icon - 30 - ctx.measureText(line).width) / 2, r = icon / 2 - 6, d = r * Math.SQRT1_2
    ctx.save()
    ctx.strokeStyle = RED
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(x + icon / 2, mid, r, 0, Math.PI * 2)
    ctx.moveTo(x + icon / 2 - d, mid - d)
    ctx.lineTo(x + icon / 2 + d, mid + d)
    ctx.stroke()
    ctx.restore()
    P.text(ctx, title, x + icon + 30, mid - 6, { size: 46, color: P.Bright(RED, 0.45), line: 5 })
    P.text(ctx, line, x + icon + 30, mid + 40, { size: 30 })
}

/* ---- The whole book ---- */

// Sections of each picture, about as many seals on every one. A section that isn't here gets a picture at the end
const Parts = [['level', 'global', 'uses'], ['games', 'howgay'], ['omikuji'], ['mari', 'guess'], ['game2048']]
const BAR_Y = P.HEADER_END + 12, RARITY_Y = BAR_Y + 36, RARITY_H = 98, TITLE_H = 54, SECTION_GAP = 12

// The biggest seals with which all sections fit in a height. -> { cols, seal, step (height of a row), left (height nobody uses) }
function Grid(sections, room) {
    for (let cols = 8; ; cols++) {
        const seal = Math.min(Math.floor(INNER / cols) - 14, 126), step = seal + 12
        const left = room - sections.reduce((h, list) => h + TITLE_H + Math.ceil(list.length / cols) * step, SECTION_GAP * (sections.length - 1))
        if (left >= 0 || seal < 30) return { cols, seal, step, left }
    }
}

// What a number seal stands for, in its corner: a level, "2.5K" commands
const Short = (n) => (n >= 1000) ? `${n / 1000}K` : String(n)
const Numbered = ['level', 'global', 'uses']

function drawSections(ctx, stamps, groups, top, vi) {
    const lists = groups.map(g => stamps.filter(s => s.Group === g.Key)), { cols, seal, step, left } = Grid(lists, BOTTOM - top - 4)
    //From the left margin to the right one, also when no section fills a row
    const gap = (INNER - seal) / (Math.min(cols, Math.max(...lists.map(l => l.length))) - 1), extra = Math.min(left / groups.length, 26)
    let y = top
    groups.forEach((group, g) => {
        const list = lists[g], why = Closed(list), h = Math.ceil(list.length / cols) * step
        const tw = P.text(ctx, ScopeOf(group, vi), W - M - 4, y + 36, { size: 28, color: TagColor(group), align: 'right' })
        P.drawSection(ctx, y, `${group[(vi) ? 'vi' : 'en'].toUpperCase()}${(why) ? '' : `   ${Owned(list)} / ${Counted(list).length}`}`, (why) ? P.Bright(RED, 0.45) : P.GOLD, W - M - tw - 22, M, 36)
        y += TITLE_H
        list.forEach((stamp, i) => {
            const x = M + (i % cols) * gap, sy = y + Math.floor(i / cols) * step, Shape = () => SealShape(ctx, x, sy, seal)
            ctx.save()
            if (why) ctx.globalAlpha = 0.3
            const Draw = () => {
                drawSeal(ctx, x, sy, seal, stamp, !!stamp.At)
                if (Numbered.includes(group.Key) || stamp.Number) P.number(ctx, Short(stamp.Goal), x + seal - 5, sy + seal - 7, { size: 32, color: (stamp.At) ? '#ffffff' : P.GREY, align: 'right', line: 8 })
            }
            if (why) Draw()
            else Faint(ctx, stamp, [x, sy, seal, seal], Shape, null, Draw)
            ctx.restore()
            if (why) drawHatch(ctx, x, sy, seal, seal, Shape)
        })
        if (why) drawTape(ctx, y, h - 12, list.length, vi, why)
        y += h + SECTION_GAP + extra
    })
}

// Stamps owned per number of stars
function drawRarity(ctx, stamps, star) {
    const n = Colors.length, gap = 12, w = (INNER - gap * (n - 1)) / n, h = 28
    Colors.forEach((hex, i) => {
        const list = Counted(stamps).filter(s => s.Stars === i + 1), owned = Owned(list), x = M + i * (w + gap), color = P.Bright(hex, 0.45)
        P.panel(ctx, x, RARITY_Y, w, RARITY_H, (list.length && owned === list.length) ? color : null, 14)
        drawStars(ctx, star, i + 1, x + (w - StarsWidth(star, i + 1, h)) / 2, RARITY_Y + 11, h, true)
        P.number(ctx, `${owned} / ${list.length}`, x + w / 2, RARITY_Y + 80, { size: 40, color, align: 'center', maxW: w - 24, line: 5 })
    })
}

function drawBookHeader(ctx, { name, notes, avatar, stamps, vi }) {
    const can = Counted(stamps), owned = can.filter(s => s.At), Sum = (list) => list.reduce((n, s) => n + s.Stars, 0)
    const best = [...owned].sort((a, b) => b.Stars - a.Stars || b.At - a.At)[0], color = (best) ? P.Bright(Colors[best.Stars - 1], 0.45) : P.GREY
    P.drawHeader(ctx, {
        w: W, margin: M, name, notes, avatar, color, blocks: [
            [vi ? 'Ấn đã có' : 'Stamps', `${owned.length} / ${can.length}`, 210, P.GOLD],
            [vi ? 'Số sao' : 'Stars', `${Sum(owned)} / ${Sum(can)}`, 240, P.GOLD],
            [vi ? 'Ấn quý nhất' : 'Best stamp', best?.[(vi) ? 'vi' : 'en'][0] ?? '--', 280, color, true]
        ]
    })
    P.bar(ctx, M, BAR_Y, INNER, 18, (can.length) ? owned.length / can.length : 0, P.GOLD)
}

// A secret stamp that isn't found yet stays a "?", so does the face of a character they haven't met. Veil = somebody else's book: they have it,
// the one who looks doesn't
const WithPictures = (list) => Promise.all(list.map(async s => ({ ...s, Picture: (s.Veil || ((s.Secret || s.Face) && !s.At)) ? null : await EmoteOf(s) })))

// The sections of each page of the whole book, only the ones this book has
function BookPages(stamps) {
    const groups = Groups.filter(g => stamps.some(s => s.Group === g.Key)), Rest = groups.filter(g => !Parts.flat().includes(g.Key)).map(g => [g.Key])
    return [...Parts, ...Rest].map(part => groups.filter(g => part.includes(g.Key))).filter((list, i) => !i || list.length)
}

// Pure renderer (no Discord, no database; the emotes come from Discord's CDN): stamps = BookOf(), page = one of BookPages (null = all).
// -> its pictures
async function RenderStampBook({ stamps: Book, name, notes = [], avatar = null, vi = false, page = null }) {
    const star = await P.LoadCached(AssetFile('star.png')), pages = BookPages(Book)
    const Draw = async (Content) => {
        const { canvas, ctx } = await P.NewPicture(W, H)
        Content(ctx)
        P.drawFooter(ctx, W, H, vi ? 'Sổ Ấn' : 'Stamp Book', vi, M)
        return P.Encode(canvas)
    }
    const Pictures = []
    for (const [i, groups] of pages.entries()) {
        if (page !== null && page !== i) continue
        const shown = await WithPictures(Book.filter(s => groups.some(g => g.Key === s.Group)))
        Pictures.push(await Draw(ctx => {
            if (!i) {
                drawBookHeader(ctx, { name: P.PlainName(name), notes, avatar, stamps: Book, vi })
                drawRarity(ctx, Book, star)
            }
            drawSections(ctx, shown, groups, (i) ? 24 : RARITY_Y + RARITY_H + 14, vi)
        }))
    }
    return Pictures
}

/* ---- The details of one section ---- */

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

// 2 stamps per row: 2 rows under the header of picture 1, 3 rows on picture 2
const COLS = 2, GAP = 18, TILE_W = (INNER - GAP) / COLS, STEP = 283, TILE_H = STEP - 16, SEAL = 172, ON_FIRST = 4, PER_PAGE = 10
// Stamps of a section -> its pages. A closed section only has one picture: nothing to read there
const StampPages = (list) => (Closed(list)) ? [list.slice(0, ON_FIRST)]
    : Array.from({ length: Math.ceil(list.length / PER_PAGE) }, (_, i) => list.slice(i * PER_PAGE, (i + 1) * PER_PAGE))

function drawTile(ctx, x, y, stamp, owners, star, vi) {
    const lang = (vi) ? 'vi' : 'en', other = (vi) ? 'en' : 'vi', owned = !!stamp.At, hidden = stamp.Secret && !owned, color = P.Bright(Colors[stamp.Stars - 1], 0.45)
    const chained = stamp.Chained && (hidden || stamp.Veil)
    const [name, how] = (chained) ? (vi ? ['Đang khoá', (stamp.Veil) ? stamp[lang][1] : 'Cần có ấn trước nó'] : ['Locked', (stamp.Veil) ? stamp[lang][1] : 'Needs the stamp before it'])
        : (hidden) ? ['???', vi ? 'Ấn bí mật' : 'Secret stamp'] : stamp[lang], tx = x + SEAL + 42, right = x + TILE_W - 22, maxW = right - tx
    P.panel(ctx, x, y, TILE_W, TILE_H, (owned) ? color : null, 20)
    drawSeal(ctx, x + 20, y + 18, SEAL, stamp, owned)
    drawStars(ctx, star, stamp.Stars, x + 20 + (SEAL - StarsWidth(star, stamp.Stars, 28)) / 2, y + SEAL + 40, 28, owned)

    P.text(ctx, name, tx, y + 48, { size: 38, min: 26, color: (owned) ? '#ffffff' : P.GREY, maxW, line: 5 })
    //The name in the other language too, the memes have only one
    //... when both can still be read
    const both = `${how}  ·  ${stamp[other][0]}`
    ctx.font = `700 20px ${P.FONT}`
    P.text(ctx, (hidden || chained || stamp.More || stamp[other][0] === name || ctx.measureText(both).width > maxW) ? how : both, tx, y + 86, { size: 26, min: 16, color: P.GREY, maxW })

    //What opens a chained one is no riddle: a plain sentence
    const Plain = (text) => text.replace(/^(Gợi ý|Hint): /, '').replace(/^./u, (letter) => letter.toUpperCase())
    const note = (hidden) ? ((!stamp.Hint[lang]) ? '' : (chained) ? Plain(stamp.Hint[lang]) : `${vi ? 'Gợi ý' : 'Hint'}: ${stamp.Hint[lang]}`) : (chained) ? Plain(stamp.Note[lang]) : stamp.Note[lang]
    ctx.font = `400 27px ${P.FONT}`
    //When it was earned again (More): first, what Seia says only when it still fits
    const again = (stamp.More ?? []).map(m => m[lang]), lines = Wrap(ctx, note, maxW, 3)
    again.forEach((line, i) => P.text(ctx, line, tx, y + 119 + i * 33, { size: 26, min: 16, color: P.GREY, maxW }))
    if (again.length + lines.length <= 3) lines.forEach((line, i) => P.text(ctx, line, tx, y + 129 + (again.length + i) * 33, { size: 27, weight: 400, color: (owned) ? '#f0f0f8' : '#a4a7ba' }))

    //Bottom line: the day it was given or how far the user is on the left, how many people have it on the right
    const by = y + TILE_H - 19, count = owners[stamp.Key] ?? 0
    const cw = P.text(ctx, (count) ? (vi ? `${P.Num(count)} người có` : `${P.Num(count)} ${(count === 1) ? 'has' : 'have'} it`) : (vi ? 'Chưa ai có' : 'Nobody yet'), right, by, { size: 24, color: P.GREY, align: 'right' })
    if (owned) return P.number(ctx, DayOf(stamp.At), tx, by, { size: 27, color })
    if (hidden || stamp.Why || stamp.Goal === 1) return
    //Long numbers take their room from the bar
    const room = maxW - cw - 18, nw = P.number(ctx, `${P.Num(Math.floor(stamp.Now))} / ${P.Num(stamp.Goal)}`, tx + room, by, { size: 25, min: 18, color: P.GREY, align: 'right', maxW: room - 60 })
    P.bar(ctx, tx, by - 16, room - nw - 12, 14, stamp.Now / stamp.Goal, color)
}

function drawDetailsHeader(ctx, { group, list, pages, page, name, avatar, vi }) {
    const why = Closed(list), color = (why) ? P.Bright(RED, 0.45) : P.GOLD, x = M + 214, owned = Owned(list), can = Counted(list).length
    P.drawAvatar(ctx, M, 36, 186, avatar, name, color)
    P.text(ctx, group[(vi) ? 'vi' : 'en'].toUpperCase(), x, 102, { size: 66, weight: 'italic 700', color, line: 7, maxW: 740 })
    P.text(ctx, name, x, 156, { size: 36, maxW: 740 })
    P.text(ctx, ScopeOf(group, vi), x, 206, { size: 30, color: TagColor(group) })
    if (why) return
    P.number(ctx, `${owned} / ${can}`, W - M, 112, { size: 88, color: P.GOLD, align: 'right', line: 8 })
    if (pages.length > 1) {
        const from = page * PER_PAGE + 1, to = from + pages[page].length - 1
        P.text(ctx, vi ? `Trang này: ấn ${from} - ${to}` : `This page: stamps ${from} - ${to}`, W - M, 176, { size: 30, color: P.GREY, align: 'right' })
    }
    P.bar(ctx, M, 250, INNER, 20, owned / can, P.GOLD)
}

// One page of the details of a section. stamps = BookOf(), owners = OwnersOf(). -> its 1 or 2 pictures
async function RenderStampDetails({ stamps: Book, group: key, page = 0, owners = {}, name, avatar = null, vi = false }) {
    const group = Groups.find(g => g.Key === key), list = Book.filter(s => s.Group === key), pages = StampPages(list)
    const shown = await WithPictures(pages[page]), star = await P.LoadCached(AssetFile('star.png')), why = Closed(list), lang = (vi) ? 'vi' : 'en'

    const Pictures = []
    for (const part of [shown.slice(0, ON_FIRST), shown.slice(ON_FIRST)].filter(p => p.length)) {
        const { canvas, ctx } = await P.NewPicture(W, H), first = !Pictures.length, room = (first) ? 2 : 3, rows = Math.ceil(part.length / COLS)
        if (first) drawDetailsHeader(ctx, { group, list, pages, page, name: P.PlainName(name), avatar, vi })
        //Fewer rows than there's room for: in the middle
        const top = BOTTOM - room * STEP + ((first) ? 0 : (room - rows) * STEP / 2)
        part.forEach((stamp, i) => {
            const x = M + (i % COLS) * (TILE_W + GAP), y = top + Math.floor(i / COLS) * STEP, Shape = Box(ctx, x, y, TILE_W, TILE_H, 20)
            ctx.save()
            if (why) ctx.globalAlpha = 0.3
            const Draw = () => drawTile(ctx, x, y, stamp, owners, star, vi)
            //A secret one stays a secret under its tape
            if (why) Draw()
            else Faint(ctx, stamp, [x, y, TILE_W, TILE_H], Shape, [SmallTapes[stamp.Why]?.[lang], ...(stamp.Secret && !stamp.At) ? [] : [stamp[lang][1]]].join('  ·  '), Draw)
            ctx.restore()
            if (why) drawHatch(ctx, x, y, TILE_W, TILE_H, Shape)
        })
        if (why) drawTape(ctx, top, rows * STEP - 16, list.length, vi, why)
        P.drawFooter(ctx, W, H, vi ? 'Sổ Ấn - Chi Tiết' : 'Stamp Book - Details', vi, M)
        Pictures.push(await P.Encode(canvas))
    }
    return Pictures
}

// One seal alone, for the "new stamp" message (PNG: nothing behind it)
async function StampImage(stamp) {
    const S = 192, canvas = GetCanvas().createCanvas(S, S)
    drawSeal(canvas.getContext('2d'), 6, 6, S - 12, { ...stamp, Picture: await EmoteOf(stamp) }, true)
    return canvas.encode('png')
}

// Pictures of the book / of one page of the details -> [[attachment, image reference], ...]
const Attach = (Pictures, name) => Pictures.map((buffer, i) => {
    const file = `${name}-${i + 1}.jpg`
    return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
})
const StampBookImages = async ({ avatarUrl, ...book }) => Attach(await RenderStampBook({ ...book, avatar: (book.page) ? null : await P.LoadImage(avatarUrl) }), `stamp-book-page-${(book.page ?? 0) + 1}`)
const StampDetailsImages = async ({ avatarUrl, ...book }) => Attach(await RenderStampDetails({ ...book, avatar: await P.LoadImage(avatarUrl) }), `stamp-book-${book.group}`)

module.exports = { StampBookImages, StampDetailsImages, RenderStampBook, RenderStampDetails, BookPages, StampPages, StampImage, Closed }
