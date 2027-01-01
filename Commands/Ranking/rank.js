const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const { OnCooldown } = require('../../Utils/cooldown')
const Log = require('../../Utils/logger')
const { ReqExp, FromTotal, GlobalReqExp } = require('../../Utils/Ranking/lvlcalc')
const Level = require('../../Database/Ranking/Leveling')
const { FindCard, RankCards } = require('../../Assets/RankCards')
const { RankCard } = require('../../Functions/Images/rank-card')
const { GlobalRankOf } = require('../../Functions/Ranking/global-exp')
const { TodayOf } = require('../../Functions/Ranking/game-exp')
const { Exp } = require('../../Utils/Ranking/guilds')

// Position in the server leaderboard, like /leaderboard: higher total EXP first, same total = whoever reached it first
async function GetRank(GuildID, doc) {
    const total = doc.total || 0
    const [Ahead, Tied] = await Promise.all([
        Level.countDocuments({ GuildID, total: { $gt: total } }),
        Level.find({ GuildID, total }).sort({ ReachedAt: 1, _id: 1 }).select('-_id UserID').lean()
    ])
    return Ahead + Math.max(Tied.findIndex(d => d.UserID === doc.UserID), 0) + 1
}

// Users with an EXP penalty (/exp-penalty) get their own card colors (on that server, the global card doesn't show penalties)
const RestrictStyle = {
    'Code-1': { Color: '#222222', RankingColor: '#000000', DefaultCard: true },
    'Code-2': { Color: '#abad03', RankingColor: '#abad03' },
    'Code-3': { Color: '#ad0303', RankingColor: '#ad0303' }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Check your rank or a user\'s rank, in this server or globally')
        .setDescriptionLocalizations({ vi: 'Kiểm tra xếp hạng của bạn hoặc của người dùng, trong server này hoặc toàn cầu' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Whose rank - Default: yours')
                .setDescriptionLocalizations({ vi: 'Hạng của ai - Mặc định: của bạn' })
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('scope')
                .setDescription('The rank in this server, or the global one with the EXP of every server - Default: Server')
                .setDescriptionLocalizations({ vi: 'Hạng trong server này, hoặc hạng toàn cầu tính EXP ở mọi server - Mặc định: Server' })
                .addChoices(
                    { name: '[Server]', value: 'server', name_localizations: { vi: '[Server] Server này' } },
                    { name: '[Global]', value: 'global', name_localizations: { vi: '[Global] Toàn cầu' } })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()
        const cdtime = 10000

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const user = interaction.options.getUser('user') || interaction.user
        if (await PickedBot(interaction, LangKey, user)) return
        const Global = (interaction.options.getString('scope') === 'global')

        const FetchedLevel = (Global) ? await GlobalRankOf(user.id) : await Level.findOne({ GuildID: interaction.guild.id, UserID: user.id }).lean()
        if (!FetchedLevel) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'DarkGreen')
                    .setTitle(`<:seiaconcerned:1244128341540208793> **${vi ? `Không có thông tin xếp hạng${Global ? ' toàn cầu' : ''}` : `No ${Global ? 'global ' : ''}ranking data provided`}**`)
                    .setDescription(`<:seiaehem:1244128370669650060> ${vi ? `Không may, ${user} hiện không có thông tin xếp hạng${Global ? ' toàn cầu' : ''}, hãy thử lại sau nhé...` : `Unfortunately, ${user} has no ${Global ? 'global ' : ''}ranking data, please try again later...`}`)]
            })
        }

        if (await OnCooldown(interaction, 'Rank', LangKey, cdtime)) return

        const total = FetchedLevel.total || 0, Data = { total, ...((Global) ? { level: FetchedLevel.level, exp: FetchedLevel.exp } : FromTotal(total)) }
        const CurrentRank = (Global) ? FetchedLevel.Rank : await GetRank(interaction.guild.id, FetchedLevel)
        const Restrict = FetchedLevel.restrict || 'Code-0'
        const Style = RestrictStyle[Restrict]

        const Card = { ...(FetchedLevel.card ?? ((Style?.DefaultCard) ? RankCards[0] : FindCard(FetchedLevel.background))) }
        if (Style) {
            Card.Color = Style.Color
            Card.Title = `EXP Penalty: ${Restrict}`
        }

        let desc = vi ? `[${Card.Emoji}] Thứ Hạng ${Global ? 'Toàn Cầu ' : ''}Của ${user}` : `[${Card.Emoji}] ${user}'s ${Global ? 'Global ' : ''}Ranking`
        if (Style) desc += vi ? `\n-# ==NGƯỜI DÙNG NÀY ĐANG BỊ PHẠT EXP [${Restrict}]==` : `\n-# ==THIS USER HAS AN EXP PENALTY [${Restrict}]==`

        //What minigames gave today on this server (Iochi Mari can't show it under her /song-guess)
        const Today = (Global) ? 0 : await TodayOf(interaction.guild.id, user.id)
        if (Today) desc += `\n-# ${vi ? 'EXP từ minigame hôm nay' : 'EXP from minigames today'}: ${Today}/${Exp.Games.PerDay}`

        const Title = (Global) ? (vi ? 'Xếp Hạng Toàn Cầu' : 'Global Ranking') : (vi ? 'Xếp Hạng Server' : 'Server Ranking')
        const Req = (Global) ? GlobalReqExp(Data.level) : ReqExp(Data.level), files = []
        const embed = SeiaEmbed(interaction, Card.Color).setTitle(`**${Title}**`)
        //Global = the account (own avatar), server = the member (server avatar, with the server's icon on it)
        const member = (Global) ? null : await interaction.guild.members.fetch(user.id).catch(() => null)
        try {
            const [File, Ref] = await RankCard({
                user, Card, Data, vi, title: Title,
                guild: (Global) ? null : interaction.guild,
                avatarURL: (member || user).displayAvatarURL({ extension: 'png', forceStatic: true, size: 256 }),
                Rank: CurrentRank, ReqExp: Req, RankingColor: Style?.RankingColor
            })
            embed.setImage(Ref)
            files.push(File)
        } catch (err) {
            Log.Error('/rank: picture failed, text instead:', err)
            desc += `\n▸ **${vi ? 'Hạng' : 'Rank'}:** \`#${CurrentRank}\` • **Level:** \`${Data.level}\` • **${vi ? 'Tiến độ' : 'Progress'}:** \`${Data.exp}/${Req}\` • **${vi ? 'Tổng PP' : 'Total PP'}:** \`${Data.total}\``
        }
        await interaction.editReply({ embeds: [embed.setDescription(desc)], files })
    }
}
