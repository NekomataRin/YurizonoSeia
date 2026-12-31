const path = require('path')
const { AttachmentBuilder } = require('discord.js')

const Lore = require('../../Assets/Lore/lore')
const { Places } = require('../../Assets/Omikuji/config')
const { FindCard } = require('../../Assets/Omikuji/cards')
const { OmikujiUser } = require('../../Database/Fun/omikuji')
const Log = require('../../Utils/logger')

/*
The pages of /lore (texts: Assets/Lore/lore.js). Nothing is drawn here: the pictures are the finished scenes of /omikuji + the map.
*/
const ASSETS = path.join(__dirname, '../../Assets')
const Scene = (name) => path.join(ASSETS, 'Omikuji/Scenes', `${name}.jpg`)

// Under every page (owner's wish): how the pictures were made
const Disclaimer = (vi) => (vi)
    ? '-# Tranh vẽ bằng AI (ComfyUI) vì server không có kinh phí, xin Sensei đừng ném đá ạ~'
    : '-# The pictures are made with AI (ComfyUI) because the server has no budget, please go easy on us, Sensei~'

// The characters (keys of /omikuji) somebody wrote: they are theirs, so the portrait and its stamp don't have to be drawn (owner, v2.12.1)
const OwnCharacters = (UserID) => Lore.flatMap(s => s.Pages).filter(page => page.Card && page.By?.includes(UserID)).map(page => page.Card)

// -> met(key): 'own' = the user wrote that character, true = met in /omikuji. Only those show their face. The database doesn't answer = only
// their own ones, the texts are there either way
async function MetBy(GuildID, UserID) {
    const doc = await OmikujiUser.findOne({ GuildID, UserID }).select('-_id Cards').lean().catch(err => void Log.Error('/lore: characters not checked:', err))
    const own = OwnCharacters(UserID)
    return (key) => (own.includes(key)) ? 'own' : doc?.Cards?.[key] > 0
}

// One page -> { title, text, color, file }
function LorePage(page, vi, met) {
    const { Title, Sub, Text } = page[(vi) ? 'vi' : 'en'], card = (page.Card) ? FindCard(page.Card) : null, place = Places[page.Place]
    const kanji = page.Kanji ?? card?.Kanji ?? place?.Kanji, name = Title ?? card?.Name ?? ((vi) ? place.vi : place.en)
    //Under the title: the Japanese reading of a place, what a character is
    const sub = [place?.Reading, Sub, card?.[(vi) ? 'vi' : 'en']].filter(Boolean).join(' · ')
    const face = card && met(page.Card)
    const text = [
        ...(sub) ? [`-# ${sub}`] : [], Text, '',
        ...(card && !face) ? [`-# ${(vi) ? 'Sensei chưa gặp nhân vật này trong `/omikuji`, nên em giấu chân dung lại nhé.' : 'You haven\'t met this character in `/omikuji` yet, so I\'m keeping the portrait hidden.'}`] : [],
        ...(face === 'own') ? [`-# ${(vi) ? 'Nhân vật của chính Sensei đây mà, nên em cho xem chân dung luôn, khỏi cần rút quẻ.' : 'This one is your own character, Sensei, so you see the portrait without drawing it.'}`] : [],
        ...(page.By) ? [`-# ${(vi) ? 'Người viết' : 'Written by'}: ${page.By.map(id => `<@${id}>`).join(', ')}`] : [],
        Disclaimer(vi)
    ].join('\n')
    return {
        title: `${(kanji) ? `${kanji} · ` : ''}${name}`, text, color: page.Color,
        file: (page.Scene === 'map') ? path.join(ASSETS, `Lore/map-${(vi) ? 'vi' : 'en'}.jpg`) : Scene((face) ? page.Card : page.Scene)
    }
}

// Everything /lore shows. met(key) = did the user meet that character (MetBy)? -> { pages, sections (SendRenderedPages) }
function LoreBook(vi, met) {
    let first = 0
    const sections = Lore.map(s => {
        const [label, description] = s[(vi) ? 'vi' : 'en'], section = { first, count: s.Pages.length, option: { label, description, emoji: s.Emoji } }
        first += s.Pages.length
        return section
    })
    return { sections, pages: Lore.flatMap(s => s.Pages.map(page => LorePage(page, vi, met))) }
}

const PageFile = (page) => new AttachmentBuilder(page.file, { name: 'lore.jpg' })

module.exports = { OwnCharacters, MetBy, LoreBook, PageFile }
