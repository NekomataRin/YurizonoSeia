const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown, GetCooldown, SetCooldown } = require('../../Utils/cooldown')
const { V2 } = require('../../Utils/container')
const Clock = require('../../Utils/clock')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { DrawCard } = require('../../Assets/Omikuji/cards')
const { SlipEmbed } = require('../../Functions/Fun/omikuji')
const { OmikujiCardImage } = require('../../Functions/Images/omikuji-card')
const { GiftsOf, OfferGift, GiftRow, GiftLine, CountDraws } = require('../../Functions/Fun/omikuji-gift')

// Next daily reset (22:00 UTC, Discord's clock). After 22:00 it is tomorrow's 22:00, not today's
function NextReset() {
    const now = new Date(Clock.Now())
    const reset = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), OmikujiConfig.ResetHourUTC, 0, 0, 0)
    return (reset > now.getTime()) ? reset : reset + 24 * 60 * 60 * 1000
}

module.exports = {
    MainOnly: true,      // LazyTale's world: only Lazy Gang has it (Handlers/commandHandler.js)
    data: new SlashCommandBuilder()
        .setName('omikuji')
        .setDescription('-Daily- Get your desired fate of today (Reset Time: 22:00 UTC)')
        .setDescriptionLocalizations({ vi: '-Daily- Rút quẻ may mắn của hôm nay (reset lúc 22:00 UTC)' }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const channelid = Config.Channels.Omikuji
        if (interaction.channel.id !== channelid) {
            let err_desc = vi ? `<:SeiaMuted:1244890584276008970> Oi, đây không phải là kênh để dùng lệnh này, Sensei qua <#${channelid}> để dùng giúp em nhé!` : `<:SeiaMuted:1244890584276008970> Oi, this isn't the channel for this command, Sensei, please go to <#${channelid}>!`
            if (interaction.guild.id !== process.env.GUILD_ID) err_desc = vi ? `<:SeiaMuted:1244890584276008970> Lệnh này chỉ có ở Lazy Gang thôi nhá!` : `<:SeiaMuted:1244890584276008970> This command only exists on Lazy Gang!`
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red').setTitle(vi ? 'Lỗi - Sai kênh' : 'Err - Wrong Channel').setDescription(err_desc)]
            })
        }

        //The welcome slips, once per person on every server that has /omikuji: offered under the slip of today, or alone when that one is already drawn
        const { id: GuildID } = interaction.guild, UserID = interaction.user.id
        const Gifts = await GiftsOf(GuildID, UserID).catch(err => { Log.Error('/omikuji: free slips not checked:', err); return [] }), Gift = Gifts.length > 0
        const Offer = async (Payload) => {
            const message = await interaction.editReply(Payload([GiftRow(vi, Gifts)]))
            OfferGift(interaction, message, Payload, vi).catch(err => Log.Error('/omikuji: welcome slips:', err))
        }
        const Until = (Gift) ? await GetCooldown(UserID, 'Omikuji') : 0
        if (Until > Clock.Now()) {
            const Embed = SeiaEmbed(interaction, '#ffd426').setTitle('<:LYG_Omikuji:1084322622491344937> Omikuji')
                .setDescription((vi ? `Quẻ hôm nay Sensei rút rồi, <t:${Math.floor(Until / 1000)}:R> mới có quẻ mới.` : `You already drew today's slip, Sensei. The next one comes <t:${Math.floor(Until / 1000)}:R>.`) + GiftLine(vi, Gifts))
            return Offer(components => V2({ embeds: [Embed], components }))
        }
        if (await OnCooldown(interaction, 'Omikuji', LangKey)) return
        await SetCooldown(interaction.user.id, 'Omikuji', NextReset())

        const Card = DrawCard()
        interaction.Did = { Drew: Card }      // for the stamps of /stamp-book
        Log.Debug(`Omikuji - ${interaction.user.username}: ${Card.Key} (${Card.Fortune})`)
        try {
            const [File, Ref] = await OmikujiCardImage(Card, vi), Embed = SlipEmbed(interaction, Card, LangKey).setImage(Ref)
            if (!Gift) await interaction.editReply({ embeds: [Embed], files: [File] })
            else {
                //With a button = a V2 box, the line about the gift goes away with it
                const Slip = Embed.data.description
                await Offer(components => V2({ embeds: [Embed.setDescription(Slip + ((components.length) ? GiftLine(vi, Gifts) : ''))], files: [File], attachments: [], components }))
            }
        } catch (err) {
            //The draw counts all the same: everything on the card as text
            Log.Error('/omikuji: picture failed, text instead:', err)
            await interaction.editReply({ embeds: [SlipEmbed(interaction, Card, LangKey, { full: true })], files: [] })
        }

        //Stats: how many times each card was drawn, by this user and on the server
        await CountDraws(GuildID, UserID, [Card])
    }
}
