const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const { V2 } = require('./container')

/*
Shows embeds as pages with ◀ ▶ buttons inside the box (Components V2, only the user who used the command can flip them).
Label(i, total) = text of the middle button. The buttons go away after `Time` ms.
Used by /quick-math-top, /game-2048-top, /warn-list, /background-manage-list (and /leaderboard, /howgay-stats when their pictures can't be drawn).
*/
async function SendPages(interaction, Embeds, Label = (i, n) => `| Page ${i + 1}/${n} |`, Time = 120000) {
    const Buttons = (i) => new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('prev').setEmoji('1086297531379613767').setStyle(ButtonStyle.Secondary).setDisabled(i === 0),
        new ButtonBuilder().setCustomId('page').setLabel(Label(i, Embeds.length)).setStyle(ButtonStyle.Secondary).setDisabled(true),
        new ButtonBuilder().setCustomId('next').setEmoji('1086297678624854077').setStyle(ButtonStyle.Secondary).setDisabled(i === Embeds.length - 1)
    )
    const Page = (i, buttons = true) => V2({ embeds: [Embeds[i]], components: (buttons && Embeds.length > 1) ? [Buttons(i)] : [] })

    let current = 0
    const message = await interaction.editReply(Page(0))
    if (Embeds.length < 2) return

    const collector = message.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id, time: Time })
    collector.on('collect', async (i) => {
        current = (i.customId === 'next') ? Math.min(current + 1, Embeds.length - 1) : Math.max(current - 1, 0)
        await i.update(Page(current)).catch(() => {})
    })
    collector.on('end', () => interaction.editReply(Page(current, false)).catch(() => {}))
}

/*
Same ◀ ▶ pages, for pages with a picture (/leaderboard): Render(i) -> { embeds, files } of page i, made the first time
that page is shown (then kept). A press is acknowledged at once (drawing can take more than Discord's 3 seconds), then the
page is drawn and shown. Every edit sends the page's files again (attachments: [] drops the previous picture).
*/
async function SendRenderedPages(interaction, Count, Render, Label = (i, n) => `| Page ${i + 1}/${n} |`, Time = 120000) {
    const Rendered = new Map()
    const Get = (i) => {
        if (!Rendered.has(i)) Rendered.set(i, Render(i).catch((err) => { Rendered.delete(i); throw err }))
        return Rendered.get(i)
    }
    const Buttons = (i) => new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('prev').setEmoji('1086297531379613767').setStyle(ButtonStyle.Secondary).setDisabled(i === 0),
        new ButtonBuilder().setCustomId('page').setLabel(Label(i, Count)).setStyle(ButtonStyle.Secondary).setDisabled(true),
        new ButtonBuilder().setCustomId('next').setEmoji('1086297678624854077').setStyle(ButtonStyle.Secondary).setDisabled(i === Count - 1)
    )
    const Page = async (i, buttons = true) => V2({ ...await Get(i), attachments: [], components: (buttons && Count > 1) ? [Buttons(i)] : [] })

    let current = 0
    const message = await interaction.editReply(await Page(0))
    if (Count < 2) return

    const collector = message.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id, time: Time })
    collector.on('collect', async (i) => {
        current = (i.customId === 'next') ? Math.min(current + 1, Count - 1) : Math.max(current - 1, 0)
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

module.exports = { SendPages, SendRenderedPages }
