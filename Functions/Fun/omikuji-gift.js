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
const { Persist } = require('./running-games')
const { AfterMore } = require('./stamp-book')
const { OmikujiGiftImages } = require('../Images/omikuji-gift')
const { CardTexts } = require('../Images/omikuji-card')

/*
The welcome slips of /omikuji (v2.2.0, owner's idea: a welcome for the new /omikuji that helps new people to their first stamps):
OmikujiConfig.Welcome free draws, once per person on every server that has /omikuji (owner's rule: a server that gets it later gives them
too, also to people who opened theirs somewhere else), no end date. The same chances as a daily draw, they count in the stats and for the stamps.
A button under /omikuji for whoever didn't open them yet, also when today's slip is already drawn
*/
const N = OmikujiConfig.Welcome
const HasGift = async (GuildID, UserID) => N > 0 && !(await OmikujiGift.exists({ GuildID, UserID }))

// Adds draws to the stats of the user and of the server
async function CountDraws(GuildID, UserID, cards) {
    const Inc = {}
    for (const { Key } of cards) Inc[`Cards.${Key}`] = (Inc[`Cards.${Key}`] ?? 0) + 1
    await OmikujiUser.updateOne({ GuildID, UserID }, { $inc: Inc }, { upsert: true })
    await OmikujiGuild.updateOne({ GuildID }, { $inc: Inc }, { upsert: true })
}

// Opens them. -> { cards, before (what they had: Key -> times drawn) }, null = already opened (two clicks, two messages)
async function OpenGift(GuildID, UserID) {
    const before = (await OmikujiUser.findOne({ GuildID, UserID }).select('-_id Cards').lean())?.Cards ?? {}
    const cards = Array.from({ length: N }, () => DrawCard())
    //Written down first: nobody gets them twice
    const { upsertedCount } = await OmikujiGift.updateOne({ GuildID, UserID }, { $setOnInsert: { At: Clock.Now(), Cards: cards.map(c => c.Key) } }, { upsert: true })
        .catch(err => { if (err.code !== 11000) throw err; return { upsertedCount: 0 } })
    if (!upsertedCount) return null
    await Persist('Omikuji welcome slips', () => CountDraws(GuildID, UserID, cards))
    return { cards, before }
}

const GiftRow = (vi) => new ActionRowBuilder().addComponents(new ButtonBuilder()
    .setCustomId('omikuji-gift').setEmoji('1254109761125875802').setLabel(vi ? `| Mở ${N} quẻ chào mừng` : `| Open ${N} welcome slips`).setStyle(ButtonStyle.Success))
const GiftLine = (vi) => vi
    ? `\n-# <:mikalove:1254109761125875802> Em còn để dành **${N} quẻ chào mừng** cho Sensei đó, bấm nút bên dưới để mở nhé! Chỉ có một lần thôi.`
    : `\n-# <:mikalove:1254109761125875802> I kept **${N} welcome slips** for you, Sensei! Press the button below to open them, only once.`

// What they got, under the title: the characters, else the best fortune
function GiftText(user, cards, before, vi) {
    const lang = (vi) ? 'vi' : 'en', order = Object.keys(OmikujiConfig.Fortunes), best = cards.reduce((a, b) => (order.indexOf(b.Fortune) < order.indexOf(a.Fortune)) ? b : a)
    const characters = [...new Set(cards.filter(c => c.Character))], fresh = new Set(cards.filter(c => !before[c.Key])).size, fortune = OmikujiConfig.Fortunes[best.Fortune]
    return [
        vi ? `Chào mừng ${user} Sensei tới với thế giới của **LazyTale**! Đây là ${N} quẻ em để dành cho Sensei.` : `Welcome to the world of **LazyTale**, ${user} Sensei! These are the ${N} slips I kept for you.`,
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

    const Embed = (desc) => SeiaEmbed(press, '#ffd426').setTitle(`<:LYG_Omikuji:1084322622491344937> Omikuji • ${vi ? `${N} Quẻ Chào Mừng` : `${N} Welcome Slips`}`).setDescription(desc)
    const Gift = await OpenGift(guild.id, user.id)
    if (!Gift) return press.followUp({ embeds: [Embed(vi ? 'Sensei mở quà này rồi mà, ở mỗi server chỉ có một lần thôi nha!' : 'You already opened these, Sensei. They only come once per server!')] })
    const { cards, before } = Gift, Text = GiftText(user, cards, before, vi)
    try {
        const Pictures = await OmikujiGiftImages({ cards, before, vi })
        await press.followUp(V2({ embeds: [Embed(Text)], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }))
    } catch (err) {
        //They count all the same: as text
        Log.Error('/omikuji: pictures of the welcome slips failed, text instead:', err)
        await press.followUp({ embeds: [Embed(`${Text}\n${cards.map(c => { const t = CardTexts(c, vi); return `▸ \`${c.Fortune}\` ${t.Title} • ${t.Middle.split('  ·  ')[(c.Character) ? 1 : 0]}` }).join('\n')}`)] })
    }
    await AfterMore(press, ['omikuji'], { Drew: cards[0] })
}

module.exports = { HasGift, OpenGift, OfferGift, GiftRow, GiftLine, GiftText, CountDraws }
