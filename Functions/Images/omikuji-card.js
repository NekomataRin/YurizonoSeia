const path = require('path')
const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const { drawPlate, drawSeal } = require('./omikuji-plates')
const OmikujiConfig = require('../../Assets/Omikuji/config')

/*
The picture of one /omikuji card (v2.0.0): the scene with its name plate, in a frame coloured by the time of day (gold / ice blue + a thin
second line for the characters), and a strip below: red seal of the fortune, fortune or name, place, one line, number of the card.
The scenes are finished pictures (Assets/Omikuji/Scenes, 1152 x 896, drawn on the owner's PC); every text is written here.
*/
const M = 24, W = 1200, ART_W = W - M * 2, ART_H = 896, GAP = 14, STRIP = 172
const STRIP_Y = M + ART_H + GAP, H = STRIP_Y + STRIP + P.FOOTER_H
// Frames of the character cards
const Frames = { '奇縁': ['#fff0b0', '#e9a93a', '#ffe08a'], '神託': ['#ffffff', '#8fdcff', '#8f8cff'] }

const ART = path.join(__dirname, '..', '..', 'Assets', 'Omikuji')
const SceneOf = (card) => path.join(ART, 'Scenes', `${card.Key}.jpg`)
const ThumbOf = (card) => path.join(ART, 'Thumbs', `${card.Key}.jpg`)

const CutShape = (ctx, x, y, w, h, cut) => P.polygon(ctx, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h], [x + cut, y + h], [x, y + h - cut]])

// Everything written on a card, in one language
function CardTexts(card, vi) {
    const lang = (vi) ? 'vi' : 'en', place = OmikujiConfig.Places[card.Place], fortune = OmikujiConfig.Fortunes[card.Fortune][lang]
    if (card.Character) return {
        Title: card.Name,
        Middle: `${fortune}  ·  ${card[lang]}`,
        Small: [`${vi ? 'Khu' : 'Region'} ${parseInt(card.Place)}`, `${place.Kanji} ${place[lang]}`, card.Note?.[lang]].filter(Boolean).join('  ·  '),
        Of: `${vi ? 'đặc biệt' : 'special'} ${card.No} / ${card.Of}`
    }
    const time = OmikujiConfig.Times[card.Time]
    return {
        Title: fortune,
        Middle: `${place[lang]}  ·  ${place.Reading}`,
        Small: `${time.Kanji} ${time[lang]}  ·  ${card[lang]}`,
        Of: `${vi ? 'thẻ' : 'card'} ${card.No} / ${card.Of}`
    }
}

// Title of the strip; hidden characters (■) become solid blocks, drawn by hand so that they all have the same size
function drawTitle(ctx, title, x, y, maxW, color) {
    const hidden = title.match(/^■*/)[0].length, size = 34, step = size + 5
    ctx.fillStyle = '#8a7340'
    for (let i = 0; i < hidden; i++) ctx.fillRect(x + 2 + i * step, y - size, size, size)
    const start = (hidden) ? hidden * step + 14 : 0
    P.text(ctx, title.slice(hidden).trim(), x + start, y, { size: 48, color, maxW: maxW - start, line: 6 })
}

// Pure renderer (no Discord, no database) -> JPEG buffer. card = one of Assets/Omikuji/cards.js
async function RenderOmikujiCard(card, vi = false) {
    const scene = await P.LoadImage(SceneOf(card))
    if (!scene) throw new Error(`Omikuji card ${card.Key}: its picture is missing`)
    const place = OmikujiConfig.Places[card.Place], plate = card.Plate ?? place.Plate
    const colors = Frames[card.Fortune] ?? OmikujiConfig.Times[card.Time].Frame, texts = CardTexts(card, vi)
    const { canvas, ctx } = await P.NewPicture(W, H)

    // Scene + plate, inside of the cut corners
    ctx.save()
    CutShape(ctx, M, M, ART_W, ART_H, 46)
    ctx.clip()
    ctx.translate(M, M)
    P.cover(ctx, scene, 0, 0, ART_W, ART_H)
    drawPlate(ctx, card.Kanji ?? place.Kanji, plate)
    ctx.restore()

    const frame = ctx.createLinearGradient(M, M, W - M, M + ART_H)
    colors.forEach((c, i) => frame.addColorStop(i / (colors.length - 1), c))
    CutShape(ctx, M + 4, M + 4, ART_W - 8, ART_H - 8, 44)
    ctx.strokeStyle = frame
    ctx.lineWidth = (card.Character) ? 9 : 6
    ctx.stroke()
    if (card.Character) {
        CutShape(ctx, M + 16, M + 16, ART_W - 32, ART_H - 32, 40)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
        ctx.lineWidth = 2.4
        ctx.stroke()
    }

    // Strip
    const x = M + 176, nx = W - M - 88, maxW = W - M - 176 - x
    P.panel(ctx, M, STRIP_Y, ART_W, STRIP, colors[1], 26)
    drawSeal(ctx, M + 24, STRIP_Y + 20, 132, card.Fortune, plate)
    drawTitle(ctx, texts.Title, x, STRIP_Y + 62, maxW, P.Bright(colors[0], 0.6))
    P.text(ctx, texts.Middle, x, STRIP_Y + 108, { size: 32, maxW, line: 5 })
    P.text(ctx, texts.Small, x, STRIP_Y + 146, { size: 25, color: P.GREY, maxW })
    P.number(ctx, String(card.No).padStart(2, '0'), nx, STRIP_Y + 100, { size: 74, align: 'center', color: P.Bright(colors[1], 0.5), line: 7 })
    P.text(ctx, texts.Of, nx, STRIP_Y + 140, { size: 22, align: 'center', color: P.GREY })

    P.drawFooter(ctx, W, H, 'Omikuji', vi, M)
    return P.Encode(canvas)
}

// -> [attachment, image reference]
async function OmikujiCardImage(card, vi = false) {
    const name = `omikuji-${card.Key}.jpg`
    return [new AttachmentBuilder(await RenderOmikujiCard(card, vi), { name }), `attachment://${name}`]
}

module.exports = { OmikujiCardImage, RenderOmikujiCard, CardTexts, ThumbOf }
