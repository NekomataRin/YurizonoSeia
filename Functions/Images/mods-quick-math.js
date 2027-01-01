const { AttachmentBuilder } = require('discord.js')
const { RenderModSelect } = require('./mods-2048')
const { Mods, Order, MAX, Fits, Times } = require('../../Assets/QuickMath/mods')

// The mod select of /quick-math (single player): the same picture as in /game-2048 with its own mods
const Kinds = [
    { vi: 'Phép tính', en: 'Equation', Color: '#2f9dff', Mods: ['find', 'chain', 'hidden'] },
    { vi: 'Đáp án', en: 'Answers', Color: '#8b63ff', Mods: ['close', 'down', 'fade'] },
    { vi: 'Sinh tồn', en: 'Survival', Color: '#ff4f8b', Mods: ['blitz', 'sudden'] },
    { vi: 'Dễ hơn', en: 'Easier', Color: '#35d07f', Mods: ['less', 'slow', 'lives', 'hint'], Band: true }
]
// A mod without a kind goes to the first one
for (const m of Order) if (!Kinds.some(k => k.Mods.includes(m))) Kinds[0].Mods.push(m)
const Game = { Kinds, Mods, Fits, Times, Title: 'QuickMath', Limit: (vi) => (vi) ? `Tối đa ${MAX} mod` : `Up to ${MAX} mods` }

// state = { mods, best (with the multiplier), vi } -> [file, its attachment:// address]
async function QuickMathSelectImage(state) {
    const file = 'mods-quick-math.jpg'
    return [new AttachmentBuilder(await RenderModSelect({ ...state, Game }), { name: file }), `attachment://${file}`]
}

module.exports = { QuickMathSelectImage, Game }
