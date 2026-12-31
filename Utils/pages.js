const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const { V2 } = require('./container')

const PREV = '1086297531379613767', NEXT = '1086297678624854077'
// Pages moved by the ◀ 5 / ▶ 5 buttons (like Iochi Mari's song browser), only shown when there are more pages than that
const JUMP = 5

// [◀ 5] [◀] [| Page 1/12 |] [▶] [▶ 5], without the two outer ones on a short list
function PageButtons(current, Count, Label) {
    const Arrow = (id, emoji, disabled, label) => {
        const button = new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(ButtonStyle.Secondary).setDisabled(disabled)
        return (label) ? button.setLabel(label) : button
    }
    const first = (current === 0), last = (current === Count - 1), long = (Count > JUMP)
    return new ActionRowBuilder().addComponents(
        ...((long) ? [Arrow('back5', PREV, first, String(JUMP))] : []),
        Arrow('prev', PREV, first),
        new ButtonBuilder().setCustomId('page').setLabel(Label(current, Count)).setStyle(ButtonStyle.Secondary).setDisabled(true),
        Arrow('next', NEXT, last),
        ...((long) ? [Arrow('fwd5', NEXT, last, String(JUMP))] : [])
    )
}

// Page shown after a press (a jump stops at the first / last page)
const Steps = { back5: -JUMP, prev: -1, next: 1, fwd5: JUMP }
function PageAfter(customId, current, Count) {
    return Math.min(Math.max(current + (Steps[customId] ?? 0), 0), Count - 1)
}

/*
Shows embeds as pages with ◀ ▶ buttons (+ ◀ 5 / ▶ 5 past 5 pages) inside the box (Components V2, only the user who used
the command can flip them). Label(i, total) = text of the middle button. The buttons go away after `Time` ms.
Used by /quick-math-top, /game-2048-top, /warn-list, /background-manage-list (and /leaderboard, /how-gay-stats when their pictures can't be drawn).
*/
async function SendPages(interaction, Embeds, Label = (i, n) => `| Page ${i + 1}/${n} |`, Time = 120000) {
    const Count = Embeds.length
    const Page = (i, buttons = true) => V2({ embeds: [Embeds[i]], components: (buttons && Count > 1) ? [PageButtons(i, Count, Label)] : [] })

    let current = 0
    const message = await interaction.editReply(Page(0))
    if (Count < 2) return

    const collector = message.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id, time: Time })
    collector.on('collect', async (i) => {
        current = PageAfter(i.customId, current, Count)
        await i.update(Page(current)).catch(() => {})
    })
    collector.on('end', () => interaction.editReply(Page(current, false)).catch(() => {}))
}

/*
Same buttons, for pages with a picture (/leaderboard): Render(i) -> { embeds, files } of page i, made the first time
that page is shown (then kept). A press is acknowledged at once (drawing can take more than Discord's 3 seconds), then the
page is drawn and shown. Every edit sends the page's files again (attachments: [] drops the previous picture).
Buttons(i, total, Label) = another row than the arrows (or several), its buttons use the same IDs ('next', 'prev'): the Details button of
/how-gay-stats, or a select menu whose values are page numbers.
Sections = the pages come in groups (/stamp-book): [{ first, count, option }], first = its first page, option = its line in the menu. A menu
picks the section, the arrows only turn the pages inside it, like the collection of Iochi Mari's /song-gacha-stats: no menu gets long
*/
const SectionAt = (Sections, i) => Sections.find(s => i >= s.first && i < s.first + s.count)
function SectionRows(Sections, i, Label) {
    const now = SectionAt(Sections, i)
    return [
        new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('section')
            .addOptions(Sections.map(s => ({ ...s.option, value: String(s.first), default: s === now })))),
        ...(now.count > 1) ? [PageButtons(i - now.first, now.count, Label)] : []
    ]
}
async function SendRenderedPages(interaction, Count, Render, Label = (i, n) => `| Page ${i + 1}/${n} |`, Time = 120000, Buttons = PageButtons, Sections = null) {
    const Rendered = new Map()
    const Get = (i) => {
        if (!Rendered.has(i)) Rendered.set(i, Render(i).catch((err) => { Rendered.delete(i); throw err }))
        return Rendered.get(i)
    }
    const Page = async (i, buttons = true) => V2({ ...await Get(i), attachments: [], components: (!buttons || Count < 2) ? [] : (Sections) ? SectionRows(Sections, i, Label) : [Buttons(i, Count, Label)] })

    let current = 0
    const message = await interaction.editReply(await Page(0))
    if (Count < 2) return

    const collector = message.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id, time: Time })
    collector.on('collect', async (i) => {
        //A menu (the page number is its value) or the arrows
        const { first, count } = (Sections) ? SectionAt(Sections, current) : { first: 0, count: Count }
        current = (i.values?.length) ? Number(i.values[0]) : first + PageAfter(i.customId, current - first, count)
        const shown = current
        await i.deferUpdate().catch(() => {})
        const payload = await Page(shown).catch(() => null)
        //Pressed again while drawing: only the last page asked for is shown
        if (payload && shown === current) await interaction.editReply(payload).catch(() => {})
    })
    collector.on('end', async () => {
        const payload = await Page(current, false).catch(() => null)
        if (payload) await interaction.editReply(payload).catch(() => {})
    })
}

module.exports = { SendPages, SendRenderedPages, PageButtons, PageAfter }
