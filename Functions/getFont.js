const path = require('path')
const fs = require('fs')
const Log = require('../Utils/logger')

const FONT_DIR = path.join(__dirname, '..', 'Assets', 'Font')

// Bundled fonts (Termux has no system fonts): { family name, folder in Assets/Font, file names }
const Fonts = [
    { name: 'Ubuntu', folder: 'Ubuntu', variants: ['Ubuntu-Regular.ttf', 'Ubuntu-Bold.ttf', 'Ubuntu-BoldItalic.ttf'] },
    // Vietnamese: Ubuntu has no ấ ễ ặ... (static files, the variable font renders thin)
    { name: 'Noto Sans', folder: 'Noto_Sans', variants: ['NotoSans-Regular.ttf', 'NotoSans-Bold.ttf', 'NotoSans-BoldItalic.ttf'] },
    // Every Han character (Japanese, simplified + traditional Chinese), kana and Korean, in the Japanese style
    { name: 'Noto Sans CJK JP', folder: 'Noto_Sans_CJK', variants: ['NotoSansCJKjp-Bold.otf'] },
    // Fancy names: 𝓝𝓮𝓴𝓸 (Math), ꧁ ꧂ (Javanese), ༺ ༻ (Tibetan), ঔ ৣ (Bengali), ᗩᗷ (Canadian Aboriginal), Thai
    { name: 'Noto Sans Math', folder: 'Noto_Extra', variants: ['NotoSansMath-Regular.ttf'] },
    { name: 'Segoe UI Symbol', folder: 'Segoe_UI_Symbol', variants: ['Segoe-UI-Symbol.ttf'] },
    { name: 'Noto Sans Javanese', folder: 'Noto_Extra', variants: ['NotoSansJavanese-Bold.ttf'] },
    { name: 'Noto Serif Tibetan', folder: 'Noto_Extra', variants: ['NotoSerifTibetan-Bold.ttf'] },
    { name: 'Noto Sans Bengali', folder: 'Noto_Extra', variants: ['NotoSansBengali-Bold.ttf'] },
    { name: 'Noto Sans Thai', folder: 'Noto_Extra', variants: ['NotoSansThai-Bold.ttf'] },
    { name: 'Noto Sans Canadian Aboriginal', folder: 'Noto_Extra', variants: ['NotoSansCanadianAboriginal-Bold.ttf'] },
    { name: 'BIZ UDGothic', folder: 'BIZ_UDGothic', variants: ['BIZUDGothic-Regular.ttf', 'BIZUDGothic-Bold.ttf'] },
    { name: 'Arial', folder: 'Arial', variants: ['arial.ttf', 'arialbd.ttf', 'arialbi.ttf', 'ariali.ttf'] },
    { name: 'Inter Tight', folder: 'Inter_Tight', variants: ['InterTight-VariableFont_wght.ttf'] },
    // Numbers (scores, counts, rates) of the pictures in Functions/Images, like Iochi Mari's (static TTFs: a variable font renders thin)
    { name: 'Oxanium', folder: 'Oxanium', variants: ['Oxanium-Bold.ttf', 'Oxanium-ExtraBold.ttf'] },
    // Brush kanji of the /omikuji cards (name plates, seals), SIL Open Font License
    { name: 'Yuji Boku', folder: 'Yuji_Boku', variants: ['YujiBoku-Regular.ttf'] }
]

// Font list of every text in every picture: a character missing in one font is taken from the next one of the list.
// Fonts that are not in the list are never used as a fallback, so always write `700 30px ${FONT}`, not just Ubuntu
const FONT = Fonts.map(f => f.name).filter(name => !['Inter Tight', 'Oxanium', 'Yuji Boku'].includes(name)).join(', ')
const BRUSH = `Yuji Boku, ${FONT}`

let Canvas = null

// Loads @napi-rs/canvas only when an image is drawn, so a broken canvas install
// can't stop the whole bot from starting (only the image commands fail)
function GetCanvas() {
    if (Canvas) return Canvas
    Canvas = require('@napi-rs/canvas')

    for (const font of Fonts) {
        for (const variant of font.variants) {
            const file = path.join(FONT_DIR, font.folder, variant)
            if (!fs.existsSync(file) || !Canvas.GlobalFonts.registerFromPath(file, font.name)) {
                Log.Warn(`Cannot load font ${font.folder}/${variant}`)
            }
        }
    }
    return Canvas
}

// Marks in `bits` every character a font file has (reads only its cmap table, not the whole file)
function ReadCharacters(file, bits) {
    const fd = fs.openSync(file, 'r')
    try {
        const Read = (position, length) => {
            const b = Buffer.alloc(length)
            fs.readSync(fd, b, 0, length, position)
            return b
        }
        const count = Read(0, 12).readUInt16BE(4), tables = Read(12, count * 16)
        let b = null
        for (let i = 0; i < count; i++) {
            if (tables.toString('latin1', i * 16, i * 16 + 4) === 'cmap') b = Read(tables.readUInt32BE(i * 16 + 8), tables.readUInt32BE(i * 16 + 12))
        }
        if (!b) return
        for (let i = 0; i < b.readUInt16BE(2); i++) {
            const t = b.readUInt32BE(8 + i * 8), format = b.readUInt16BE(t)
            if (format === 12) {
                for (let g = 0; g < b.readUInt32BE(t + 12); g++) {
                    const o = t + 16 + g * 12, end = Math.min(b.readUInt32BE(o + 4), bits.length - 1)
                    for (let c = b.readUInt32BE(o); c <= end; c++) bits[c] = 1
                }
            } else if (format === 4) {
                const segments = b.readUInt16BE(t + 6) / 2
                for (let s = 0; s < segments; s++) {
                    const end = b.readUInt16BE(t + 14 + s * 2), start = b.readUInt16BE(t + 16 + segments * 2 + s * 2)
                    const delta = b.readUInt16BE(t + 16 + segments * 4 + s * 2), at = t + 16 + segments * 6 + s * 2, offset = b.readUInt16BE(at)
                    for (let c = start; c <= end && c !== 0xffff; c++) {
                        if ((offset) ? b.readUInt16BE(at + offset + (c - start) * 2) : (c + delta) & 0xffff) bits[c] = 1
                    }
                }
            }
        }
    } finally {
        fs.closeSync(fd)
    }
}

// Can a character be drawn with FONT? Read once, the first time a name is drawn
let Characters = null
function CanDraw(character) {
    if (!Characters) {
        Characters = new Uint8Array(0x32000)
        for (const font of Fonts.filter(f => FONT.split(', ').includes(f.name))) {
            for (const variant of font.variants) {
                try {
                    ReadCharacters(path.join(FONT_DIR, font.folder, variant), Characters)
                } catch (err) {
                    Log.Warn(`Cannot read the characters of ${font.folder}/${variant}:`, err.message)
                }
            }
        }
        // No font could be read: nothing is left out
        if (!Characters[0x41]) Characters.fill(1)
    }
    return Characters[character.codePointAt(0)] === 1
}

/*
A name (user, server) as it can be drawn, never with an empty box in it:
- emojis are left out (the fonts have none in colour), so are invisible characters and piles of accents (z̸̢a̵l̴g̶o̷)
- text symbols (★ ♥ ♪) and every character of FONT stay
- a character no font has becomes its plain form (ｎ -> n), or is left out
*/
function PlainName(name) {
    const text = String(name ?? '').normalize('NFC')
        .replace(/[\p{Emoji_Presentation}\p{Regional_Indicator}\p{Emoji_Modifier}\p{Default_Ignorable_Code_Point}\u{20E3}]/gu, '')
        .replace(/(\p{Mn}{2})\p{Mn}+/gu, '$1')
        .replace(/[\s\u{2800}]+/gu, ' ')
    const shown = [...text].map(c => {
        if (CanDraw(c)) return c
        const plain = [...c.normalize('NFKC')]
        return (plain.every(CanDraw)) ? plain.join('') : ''
    }).join('')
    return shown.replace(/\s+/g, ' ').trim() || '?'
}

module.exports = { GetCanvas, FONT, BRUSH, PlainName, CanDraw }
