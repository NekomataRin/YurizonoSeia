const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js')
const path = require('path')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const { RankCards } = require('../../Assets/RankCards')
const { UnlockedCards, UnlockedEverywhere } = require('../../Functions/Ranking/cards')
const { GlobalCardOf } = require('../../Functions/Ranking/global-exp')

/*
scope:Global = the cards of every server Seia is in (this server / only on other ones, their names aren't shown) + the card used by
the global pictures (/rank and /leaderboard scope:Global) with its art
*/
async function ShowGlobal(interaction, vi, user) {
    const [{ Here, Elsewhere }, Card] = await Promise.all([
        UnlockedEverywhere([...interaction.client.guilds.cache.keys()], interaction.guild.id, user.id),
        GlobalCardOf(user.id)
    ])
    const None = (Card.Key === 'none'), List = (Cards) => (Cards.length) ? Cards.map(c => `\`${c.Key}\``).join(', ') : (vi ? '*chưa có card nào*' : '*no card yet*')
    const Shown = (None)
        ? (vi ? 'chưa gắn card ở server nào' : 'no card equipped on any server')
        : `${Card.Emoji} \`${Card.Key}\` · ${Card.Title}`
    const Total = RankCards.length - 1, Count = Here.length + Elsewhere.length
    const embed = SeiaEmbed(interaction, Card.Color)
        .setTitle(`<:seiaheh:1244128244664504392> **${vi ? 'Rank card toàn cầu' : 'Global rank cards'}**`)
        .setDescription(vi
            ? `<:seiaehem:1244128370669650060> Rank card của ${user} ở mọi server\n> Đã nhận: **${Count}/${Total}** card\n> Card trên ảnh toàn cầu: ${Shown}\n\n**Có ở server này** (${Here.length})\n${List(Here)}\n\n**Chỉ có ở server khác** (${Elsewhere.length})\n${List(Elsewhere)}\n\n-# Ảnh toàn cầu lấy card đang gắn ở server có nhiều EXP nhất. Mỗi server có danh sách card riêng, đổi card bằng \`/background-set\``
            : `<:seiaehem:1244128370669650060> Rank cards of ${user} on every server\n> Obtained: **${Count}/${Total}** cards\n> Card on the global pictures: ${Shown}\n\n**On this server** (${Here.length})\n${List(Here)}\n\n**Only on other servers** (${Elsewhere.length})\n${List(Elsewhere)}\n\n-# Global pictures use the card equipped on the server with the most EXP. Each server has its own card list, change your card with \`/background-set\``)
    if (!None) embed.setImage(`attachment://${path.basename(Card.Background)}`)
    await interaction.editReply({ embeds: [embed], files: (None) ? [] : [new AttachmentBuilder(Card.Background)] })
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('background-owned')
        .setDescription('See the rank cards a user (or you) unlocked, on this server or on every server')
        .setDescriptionLocalizations({ vi: 'Xem các rank card một người dùng (hoặc bạn) đã mở khoá, ở server này hoặc mọi server' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Whose cards - Default: yours')
                .setDescriptionLocalizations({ vi: 'Card của ai - Mặc định: của bạn' })
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('scope')
                .setDescription('The cards of this server, or of every server with the global card - Default: Server')
                .setDescriptionLocalizations({ vi: 'Card ở server này, hoặc ở mọi server kèm card toàn cầu - Mặc định: Server' })
                .addChoices(
                    { name: '[Server]', value: 'server', name_localizations: { vi: '[Server] Server này' } },
                    { name: '[Global]', value: 'global', name_localizations: { vi: '[Global] Toàn cầu' } })
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const user = interaction.options.getUser('user') || interaction.user
        if (await PickedBot(interaction, LangKey, user)) return
        if (interaction.options.getString('scope') === 'global') return ShowGlobal(interaction, vi, user)

        //Cards unlocked on this server (each server has its own list)
        const Cards = await UnlockedCards(interaction.guild.id, user.id)

        const desc = (Cards.length === 0)
            ? (vi ? `<:seiaehem:1244128370669650060> Tiếc ghê, ${user} chưa có rank card nào ngoài \`none\` ở server này cả, heh...` : `<:seiaehem:1244128370669650060> Unfortunately, ${user} has no rank cards other than \`none\` on this server, heh...`)
            : (vi ? `<:seiaehem:1244128370669650060> Danh sách rank card của: ${user} (server này)\nRank card: \`none\`, ${Cards.map(card => `\`${card}\``).join(', ')}` : `<:seiaehem:1244128370669650060> Rank Card List Of User: ${user} (this server)\nRank Cards: \`none\`, ${Cards.map(card => `\`${card}\``).join(', ')}`)

        await interaction.editReply({
            embeds: [SeiaEmbed(interaction, 'DarkGreen')
                .setTitle((Cards.length === 0) ? `<:seiaconcerned:1244128341540208793> **${vi ? 'Không có dữ liệu' : 'No data provided'}**` : `<:seiaconcerned:1244128341540208793> **${vi ? 'Dữ liệu rank card' : 'Rank Cards Data'}**`)
                .setDescription(desc)]
        })
    }
}
