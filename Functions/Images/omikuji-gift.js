const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { ThumbOf } = require('./omikuji-card')
const OmikujiConfig = require('../../Assets/Omikuji/config')

/*
The pictures of several /omikuji draws at once (the welcome slips): PER cards on each, 5 per row, in the order they were drawn. Shape + text sizes of
P.SCREEN_W x SCREEN_H. A card the user never had = "new" on it, character cards = their gold / ice blue frame.
*/
const W = P.SCREEN_W, H = P.SCREEN_H, M = 44, COLS = 5, PER = 10, GAP = 16
const TILE_W = (W - M * 2 - GAP * (COLS - 1)) / COLS, ART_H = TILE_W * 7 / 9, TOP = 128, STEP = (H - P.FOOTER_H - TOP) / 2, TILE_H = STEP - 18

function drawCard(ctx, x, y, card, picture, fresh, vi) {
    const lang = (vi) ? 'vi' : 'en', fortune = OmikujiConfig.Fortunes[card.Fortune], color = P.Bright(fortune.Color, 0.45), cut = 24
    const Shape = (i) => P.polygon(ctx, [[x + i, y + i], [x + TILE_W - cut - i * 0.4, y + i], [x + TILE_W - i, y + cut + i * 0.4], [x + TILE_W - i, y + TILE_H - i], [x + cut + i * 0.4, y + TILE_H - i], [x + i, y + TILE_H - cut - i * 0.4]])
    ctx.save()
    Shape(0)
    ctx.fillStyle = P.PANEL
    ctx.fill()
    ctx.clip()
    if (picture) P.cover(ctx, picture, x, y, TILE_W, ART_H)
    ctx.fillStyle = color
    ctx.fillRect(x, y + ART_H, TILE_W, 4)
    ctx.restore()
    Shape(2)
    ctx.strokeStyle = color
    ctx.lineWidth = (card.Character) ? 8 : 4
    ctx.stroke()
    if (fresh) {
        const label = vi ? 'MỚI' : 'NEW'
        ctx.fillStyle = '#ff3b6b'
        P.polygon(ctx, [[x, y], [x + 96, y], [x + 82, y + 40], [x, y + 40]])
        ctx.fill()
        P.text(ctx, label, x + 44, y + 30, { size: 26, align: 'center', line: 3 })
    }

    const cx = x + TILE_W / 2, maxW = TILE_W - 24, place = OmikujiConfig.Places[card.Place], time = OmikujiConfig.Times[card.Time]
    P.text(ctx, `${card.Fortune}  ${fortune[lang]}`, cx, y + ART_H + 44, { size: 30, min: 16, color, align: 'center', maxW })
    P.text(ctx, (card.Character) ? card.Short : place[lang], cx, y + ART_H + 83, { size: 28, min: 16, align: 'center', maxW })
    P.text(ctx, (card.Character) ? place[lang] : time[lang], cx, y + ART_H + 117, { size: 25, min: 18, color: P.GREY, align: 'center', maxW })
}

// Pure renderer. title = what they are, cards = the cards in order, before = what the user had (Key -> times drawn). -> 1 picture per PER cards
async function RenderOmikujiGift({ cards, before = {}, vi = false, title = (vi) ? 'QUẺ CHÀO MỪNG' : 'WELCOME SLIPS' }) {
    const seen = new Set(Object.keys(before)), fresh = cards.map(({ Key }) => !seen.has(Key) && !!seen.add(Key)), Pictures = []
    for (let from = 0; from < cards.length; from += PER) {
        const part = cards.slice(from, from + PER), { canvas, ctx } = await P.NewPicture(W, H)
        const pictures = await Promise.all(part.map(c => P.LoadImage(ThumbOf(c))))
        const nw = P.number(ctx, `${from + 1} - ${from + part.length} / ${cards.length}`, W - M, 90, { size: 46, color: P.GOLD, align: 'right', line: 6 })
        P.text(ctx, title, M, 92, { size: 58, weight: 'italic 700', color: P.GOLD, line: 7, maxW: W - M * 2 - nw - 40 })
        part.forEach((card, i) => drawCard(ctx, M + (i % COLS) * (TILE_W + GAP), TOP + Math.floor(i / COLS) * STEP, card, pictures[i], fresh[from + i], vi))
        P.drawFooter(ctx, W, H, 'Omikuji', vi, M)
        Pictures.push(await P.Encode(canvas))
    }
    return Pictures
}

// -> [[attachment, image reference], ...]
async function OmikujiGiftImages(gift) {
    return (await RenderOmikujiGift(gift)).map((buffer, i) => {
        const file = `omikuji-welcome-${i + 1}.jpg`
        return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
    })
}

module.exports = { OmikujiGiftImages, RenderOmikujiGift }
