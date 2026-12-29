const { SeiaEmbed } = require('../../Utils/embed')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { CardTexts } = require('../Images/omikuji-card')

/*
The slip under an /omikuji card (v2.0.0, owner's choice: as short as possible, free sentences instead of a poem):
its number like on real slips (第二十九番), a title, one saying and TopicsShown of its 8 verdicts (others every time, so a card drawn
again reads differently). Fortune, place and line are on the picture.
*/
const Slips = {
    'en-US': require('../../Assets/Omikuji/Texts/cases'),
    'vi': require('../../Assets/Omikuji/Texts/cases-vn')
}

// 29 -> 二十九 (1 - 99)
function KanjiNumber(n) {
    const Digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'], tens = Math.floor(n / 10)
    return `${(tens > 1) ? Digits[tens] : ''}${(tens) ? '十' : ''}${Digits[n % 10]}`
}
// 番外 = outside of the numbered ones: the character cards
const NumberOf = (card) => (card.Character) ? `番外・其の${KanjiNumber(card.No)}` : `第${KanjiNumber(card.No)}番`

// `count` different whole numbers under `max`, in order
function PickSome(max, count, random = Math.random) {
    const left = Array.from({ length: max }, (_, i) => i)
    while (left.length > count) left.splice(Math.floor(random() * left.length), 1)
    return left
}

// Text of the slip. full = everything that is on the picture too (when the picture can't be drawn)
function SlipText(card, LangKey, { full = false, random = Math.random } = {}) {
    const vi = (LangKey === 'vi'), [Japanese, Title, Saying, Verdicts] = Slips[LangKey]?.[card.Key] ?? Slips['en-US'][card.Key]
    const Lines = PickSome(Verdicts.length, OmikujiConfig.TopicsShown, random)
        .map(i => `▸ **${OmikujiConfig.Topics[i][(vi) ? 'vi' : 'en']}:** ${Verdicts[i]}`)
    const On = (full) ? CardTexts(card, vi) : null
    return [
        `### ${Japanese} • ${Title}`,
        ...(On) ? [`**${On.Title}** \`${card.Fortune}\``, On.Middle, `-# ${On.Small}`] : [],
        `*${Saying}*`,
        ...Lines
    ].join('\n')
}

function SlipEmbed(interaction, card, LangKey, options) {
    return SeiaEmbed(interaction, OmikujiConfig.Fortunes[card.Fortune].Color)
        .setTitle(`<:LYG_Omikuji:1084322622491344937> Omikuji • ${NumberOf(card)}`)
        .setDescription(SlipText(card, LangKey, options))
}

module.exports = { SlipEmbed, SlipText, NumberOf, KanjiNumber }
