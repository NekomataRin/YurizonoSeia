const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown, SetCooldown } = require('../../Utils/cooldown')
const Clock = require('../../Utils/clock')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { DrawCard } = require('../../Assets/Omikuji/cards')
const { SlipEmbed } = require('../../Functions/Fun/omikuji')
const { OmikujiCardImage } = require('../../Functions/Images/omikuji-card')
const { OmikujiUser, OmikujiGuild } = require('../../Database/Fun/omikuji')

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

        if (await OnCooldown(interaction, 'Omikuji', LangKey)) return
        await SetCooldown(interaction.user.id, 'Omikuji', NextReset())

        const Card = DrawCard()
        interaction.Did = { Drew: Card }      // for the stamps of /stamp-book
        Log.Debug(`Omikuji - ${interaction.user.username}: ${Card.Key} (${Card.Fortune})`)
        try {
            const [File, Ref] = await OmikujiCardImage(Card, vi)
            await interaction.editReply({ embeds: [SlipEmbed(interaction, Card, LangKey).setImage(Ref)], files: [File] })
        } catch (err) {
            //The draw counts all the same: everything on the card as text
            Log.Error('/omikuji: picture failed, text instead:', err)
            await interaction.editReply({ embeds: [SlipEmbed(interaction, Card, LangKey, { full: true })], files: [] })
        }

        //Stats: how many times each card was drawn, by this user and on the server
        const Inc = { [`Cards.${Card.Key}`]: 1 }
        await OmikujiUser.updateOne({ GuildID: interaction.guild.id, UserID: interaction.user.id }, { $inc: Inc }, { upsert: true })
        await OmikujiGuild.updateOne({ GuildID: interaction.guild.id }, { $inc: Inc }, { upsert: true })
    }
}
