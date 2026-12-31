const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { V2 } = require('../../Utils/container')
const { NotYours } = require('../../Utils/buttons')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { DrawCard } = require('../../Assets/Omikuji/cards')
const { OmikujiUser, OmikujiGuild } = require('../../Database/Fun/omikuji')
const OmikujiGift = require('../../Database/Fun/omikuji-gift')
const OmikujiEvent = require('../../Database/Fun/omikuji-event')
const { Persist } = require('./running-games')
const { AfterMore } = require('./stamp-book')
const { OmikujiGiftImages } = require('../Images/omikuji-gift')
const { CardTexts } = require('../Images/omikuji-card')

/*
The welcome slips of /omikuji (v2.2.0, owner's idea: a welcome for the new /omikuji that helps new people to their first stamps):
OmikujiConfig.Welcome free draws, once per person on every server that has /omikuji (owner's rule: a server that gets it later gives them
too, also to people who opened theirs somewhere else), no end date. The same chances as a daily draw, they count in the stats and for the stamps.
A button under /omikuji for whoever didn't open them yet, also when today's slip is already drawn.
OmikujiConfig.Gifts = gifts for an occasion (New Year 2027, owner's idea): the same button opens everything that is still closed at once
*/
const Welcome = { Key: 'welcome', Draws: OmikujiConfig.Welcome, vi: 'quẻ chào mừng', en: 'welcome slips' }
const EventID = (Key, GuildID, UserID) => `${Key}:${GuildID}:${UserID}`
// What somebody can still open: [Welcome, ...Gifts]
async function GiftsOf(GuildID, UserID) {
    const now = Clock.Now(), Open = (GuildID === process.env.GUILD_ID) ? OmikujiConfig.Gifts.filter(g => now >= g.From && now < g.Until) : []
    const [had, opened] = await Promise.all([OmikujiGift.exists({ GuildID, UserID }), (Open.length) ? OmikujiEvent.find({ _id: { $in: Open.map(g => EventID(g.Key, GuildID, UserID)) } }).lean() : []])
    return [...(Welcome.Draws > 0 && !had) ? [Welcome] : [], ...Open.filter(g => !opened.some(d => d.Key === g.Key))]
}
const DrawsOf = (gifts) => gifts.reduce((n, g) => n + g.Draws, 0)
// "20 quẻ chào mừng", several at once = "30 quẻ miễn phí"
const GiftName = (gifts, vi) => `${DrawsOf(gifts)} ${(gifts.length === 1) ? gifts[0][(vi) ? 'vi' : 'en'] : (vi) ? 'quẻ miễn phí' : 'free slips'}`

// Adds draws to the stats of the user and of the server
async function CountDraws(GuildID, UserID, cards) {
    const Inc = {}
    for (const { Key } of cards) Inc[`Cards.${Key}`] = (Inc[`Cards.${Key}`] ?? 0) + 1
    await OmikujiUser.updateOne({ GuildID, UserID }, { $inc: Inc }, { upsert: true })
    await OmikujiGuild.updateOne({ GuildID }, { $inc: Inc }, { upsert: true })
}

// Opens all of them. -> { cards, before (what they had: Key -> times drawn), gifts }, null = already opened (two clicks, two messages)
async function OpenGift(GuildID, UserID) {
    const before = (await OmikujiUser.findOne({ GuildID, UserID }).select('-_id Cards').lean())?.Cards ?? {}
    const cards = [], gifts = []
    for (const gift of await GiftsOf(GuildID, UserID)) {
        const drawn = Array.from({ length: gift.Draws }, () => DrawCard()), Note = { $setOnInsert: { At: Clock.Now(), Cards: drawn.map(c => c.Key) } }
        try {
            //Written down first: nobody gets them twice
            const { upsertedCount } = (gift === Welcome) ? await OmikujiGift.updateOne({ GuildID, UserID }, Note, { upsert: true })
                : await OmikujiEvent.updateOne({ _id: EventID(gift.Key, GuildID, UserID) }, { $setOnInsert: { Key: gift.Key, GuildID, UserID, ...Note.$setOnInsert } }, { upsert: true })
            if (!upsertedCount) continue
        } catch (err) {
            if (err.code === 11000) continue
            //The ones before it are already written down: they get those, this one stays closed for the next time
            if (!cards.length) throw err
            Log.Error('/omikuji: a gift not opened:', err)
            break
        }
        cards.push(...drawn)
        gifts.push(gift)
    }
    if (!cards.length) return null
    await Persist('Omikuji free slips', () => CountDraws(GuildID, UserID, cards))
    return { cards, before, gifts }
}

const GiftRow = (vi, gifts = [Welcome]) => new ActionRowBuilder().addComponents(new ButtonBuilder()
    .setCustomId('omikuji-gift').setEmoji('1254109761125875802').setLabel(`| ${vi ? 'Mở' : 'Open'} ${GiftName(gifts, vi)}`).setStyle(ButtonStyle.Success))
const GiftLine = (vi, gifts = [Welcome]) => {
    const All = gifts.map(g => `**${GiftName([g], vi)}**`).join((vi) ? ' và ' : ' and ')
    return vi
        ? `\n-# <:mikalove:1254109761125875802> Em còn để dành ${All} cho Sensei đó, bấm nút bên dưới để mở nhé! Chỉ có một lần thôi.`
        : `\n-# <:mikalove:1254109761125875802> I kept ${All} for you, Sensei! Press the button below to open them, only once.`
}

// "30 quẻ miễn phí" -> "30 Quẻ Miễn Phí"
const Titled = (name) => name.replace(/(^|\s)(\p{L})/gu, (_, space, letter) => space + letter.toUpperCase())

// What they got, under the title: the characters, else the best fortune
function GiftText(user, cards, before, vi, gifts = [Welcome]) {
    const lang = (vi) ? 'vi' : 'en', order = Object.keys(OmikujiConfig.Fortunes), best = cards.reduce((a, b) => (order.indexOf(b.Fortune) < order.indexOf(a.Fortune)) ? b : a)
    const characters = [...new Set(cards.filter(c => c.Character))], fresh = new Set(cards.filter(c => !before[c.Key])).size, fortune = OmikujiConfig.Fortunes[best.Fortune]
    const NewYear = gifts.some(g => g.Key === 'newyear-2027'), first = gifts.includes(Welcome)
    return [
        ...(NewYear) ? [vi ? `Chúc mừng năm mới 2027, ${user} Sensei! Đây là quà của **Yukizora Rin** gửi tặng mọi người.` : `Happy New Year 2027, ${user} Sensei! This is a gift from **Yukizora Rin** to everybody.`] : [],
        ...(first) ? [vi ? `Chào mừng ${user} Sensei tới với thế giới của **LazyTale**! Đây là ${cards.length} quẻ em để dành cho Sensei.` : `Welcome to the world of **LazyTale**, ${user} Sensei! These are the ${cards.length} slips I kept for you.`] : [],
        (characters.length)
            ? `▸ **${vi ? 'Nhân vật' : 'Characters'}:** ${characters.map(c => `**${CardTexts(c, vi).Title}**`).join(', ')}`
            : `▸ **${vi ? 'Vận cao nhất' : 'Best fortune'}:** \`${best.Fortune}\` **${fortune[lang]}**`,
        `▸ **${vi ? 'Thẻ mới' : 'New cards'}:** \`${fresh}\``,
        vi ? '-# Xem bộ sưu tập bằng `/omikuji-stats`, mỗi ngày Sensei vẫn rút thêm được một quẻ nha.' : '-# See your collection with `/omikuji-stats`. You can still draw one slip every day.'
    ].join('\n')
}

/*
Waits for the button under `message` (sent with Payload(GiftRow)), then shows the slips as a new message. In the background: the command is
done (its own stamps are looked at right away). Payload(rows) = the message with / without the button
*/
async function OfferGift(interaction, message, Payload, vi) {
    const { user, guild } = interaction
    const press = await new Promise(resolve => {
        const collector = message.createMessageComponentCollector({ time: 180000 })
        collector.on('collect', (i) => {
            if (i.user.id !== user.id) return void NotYours(i)
            resolve(i)
            collector.stop('open')
        })
        collector.on('end', () => resolve(null))
    })
    if (press) await press.deferUpdate().catch(() => {})
    await interaction.editReply(Payload([])).catch(() => {})
    if (!press) return

    const Embed = (desc) => SeiaEmbed(press, '#ffd426').setTitle(`<:LYG_Omikuji:1084322622491344937> Omikuji${title}`).setDescription(desc)
    let title = ''
    const Gift = await OpenGift(guild.id, user.id)
    if (!Gift) return press.followUp({ embeds: [Embed(vi ? 'Sensei mở quà này rồi mà, ở mỗi server chỉ có một lần thôi nha!' : 'You already opened these, Sensei. They only come once per server!')] })
    const { cards, before, gifts } = Gift, Text = GiftText(user, cards, before, vi, gifts)
    title = ` • ${Titled(GiftName(gifts, vi))}`
    try {
        const Pictures = await OmikujiGiftImages({ cards, before, vi, title: GiftName(gifts, vi).replace(/^\d+ /, '').toUpperCase() })
        await press.followUp(V2({ embeds: [Embed(Text)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }))
    } catch (err) {
        //They count all the same: as text
        Log.Error('/omikuji: pictures of the welcome slips failed, text instead:', err)
        await press.followUp({ embeds: [Embed(`${Text}\n${cards.map(c => { const t = CardTexts(c, vi); return `▸ \`${c.Fortune}\` ${t.Title} • ${t.Middle.split('  ·  ')[(c.Character) ? 1 : 0]}` }).join('\n')}`)] })
    }
    await AfterMore(press, ['omikuji'], { Drew: cards[0] })
}

module.exports = { GiftsOf, OpenGift, OfferGift, GiftRow, GiftLine, GiftText, CountDraws }
