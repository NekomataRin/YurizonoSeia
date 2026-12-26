const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendPages, SendRenderedPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const { ReqExp, GlobalReqExp } = require('../../Utils/Ranking/lvlcalc')
const { LeaderboardPages } = require('../../Functions/Fun/leaderboard')
const { GlobalRanking } = require('../../Functions/Ranking/global-exp')
const { RankingImage, PlayersOf } = require('../../Functions/Images/ranking')
const { Num, PlainName } = require('../../Functions/Images/panels')
const Level = require('../../Database/Ranking/Leveling')
const { FindCard } = require('../../Assets/RankCards')

const PerPage = 10
const Penalties = ['Code-1', 'Code-2', 'Code-3']

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Show the EXP leaderboard of the server, or of every server together')
        .setDescriptionLocalizations({ vi: 'Hiển thị bảng xếp hạng EXP của server, hoặc của mọi server gộp lại' })
        .addStringOption(option =>
            option.setName('scope')
                .setDescription('This server, or everyone\'s EXP of all servers together - Default: Server')
                .setDescriptionLocalizations({ vi: 'Server này, hoặc EXP của mỗi người ở mọi server gộp lại - Mặc định: Server' })
                .addChoices(
                    { name: '[Server]', value: 'server', name_localizations: { vi: '[Server] Server này' } },
                    { name: '[Global]', value: 'global', name_localizations: { vi: '[Global] Mọi server' } })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'Top', LangKey, 30000)) return

        //Higher total EXP first, same total = whoever reached it first (no shared ranks). Server: same order as /rank
        const Global = (interaction.options.getString('scope') === 'global')
        const Users = (Global)
            ? await GlobalRanking()
            : await Level.find({ GuildID: interaction.guild.id }).sort({ total: -1, ReachedAt: 1, _id: 1 }).lean()
        const Req = (Global) ? GlobalReqExp : ReqExp
        const Ranked = Users.map((u, i) => ({ ...u, Rank: i + 1 }))

        const Name = (Global) ? (vi ? 'Bảng Xếp Hạng Toàn Cầu' : 'Global Leaderboard') : (vi ? 'Bảng Xếp Hạng Server' : 'Server Leaderboard')
        const Title = `<:seiaheh:1244128244664504392> **${Name}**${(Global) ? '' : ` - ${interaction.guild.name}`}`
        const About = (Global)
            ? (vi ? 'Xếp hạng theo **Tổng PP** ở mọi server gộp lại, level toàn cầu có công thức riêng' : 'Ranked by the **Total PP** of every server together, global levels have their own formula')
            : (vi ? 'Xếp hạng theo **Tổng PP** ở server này' : 'Ranked by **Total PP** on this server')
        const Me = Ranked.find(u => u.UserID === interaction.user.id)
        const MeLine = (Me)
            ? (vi ? `-# Hạng của Sensei: **#${Me.Rank}** • Level \`${Me.level}\` • Tổng PP \`${Num(Me.total)}\`` : `-# Your rank: **#${Me.Rank}** • Level \`${Me.level}\` • Total PP \`${Num(Me.total)}\``)
            : (Global)
                ? (vi ? '-# Sensei chưa có EXP ở server nào cả, chat để lên bảng nhé!' : '-# You have no EXP on any server yet, chat to get on the board!')
                : (vi ? '-# Sensei chưa có EXP ở server này, chat để lên bảng nhé!' : '-# You have no EXP on this server yet, chat to get on the board!')
        const Label = (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`

        // Global board: where the EXP comes from, "Lazy Gang 45,000  ·  All Factor 7,200" (only the name when it's one server)
        const ServerName = (id) => PlainName(interaction.client.guilds.cache.get(id)?.name ?? '?')
        const Sources = (u) => (u.Servers.length === 1) ? ServerName(u.Servers[0].GuildID) : u.Servers.map(s => `${ServerName(s.GuildID)} ${Num(s.total)}`).join('  ·  ')
        // EXP penalties belong to one server, so the global board doesn't show them
        const Penalty = (u) => !Global && Penalties.includes(u.restrict)

        //Text pages: when the board is empty, or when a picture can't be drawn
        let Texts = null
        const TextPages = () => Texts ??= LeaderboardPages(interaction, {
            Title,
            Color: 'Yellow',
            Unique: true,
            Entries: Ranked.map(u => ({
                UserID: u.UserID,
                Value: u.total,
                Line: `• [${FindCard(u.background).Emoji}] **${vi ? 'Tổng PP' : 'Total PP'}:** \`${u.total}\` • **Level:** \`${u.level}\` • **${vi ? 'Tiến độ' : 'Progress'}:** \`[${(u.exp / Req(u.level) * 100).toFixed(2)}%] ${u.exp}/${Req(u.level)}\``
                    + ((Penalty(u)) ? `\n-# ${vi ? 'Người dùng này đang bị phạt EXP' : 'This user has an EXP penalty'} (\`${u.restrict}\`)` : '')
                    + ((Global) ? `\n-# ${Sources(u)}` : '')
            })),
            Empty: vi ? '<:seiaconcerned:1244128341540208793> Hmm... bảng xếp hạng vẫn còn trống trơn... Chắc thời gian sẽ trả lời thôi?' : '<:seiaconcerned:1244128341540208793> Hmm... looks like the leaderboard\'s so empty right now... Maybe time will tell the answer?',
            You: () => MeLine,
            NoYou: MeLine
        })
        if (!Ranked.length) return SendPages(interaction, TextPages(), Label)

        //One picture per page: 10 players, each on their rank card background (global: the one of their best server)
        const Render = async (i) => {
            try {
                const docs = Ranked.slice(i * PerPage, (i + 1) * PerPage)
                const Players = await PlayersOf(interaction.guild, docs.map(d => d.UserID), docs)
                const rows = docs.map(d => {
                    const p = Players.get(d.UserID)
                    return {
                        rank: d.Rank, name: p.name, avatarUrl: p.avatarUrl, card: p.card, color: p.card.Color,
                        sub: (Global) ? Sources(d) : (Penalty(d)) ? (vi ? `Đang bị phạt EXP (${d.restrict})` : `EXP penalty (${d.restrict})`) : p.card.Title,
                        subColor: (Penalty(d)) ? '#ff6b6b' : undefined,
                        stat: { label: `Level ${d.level}`, value: `${Num(d.exp)} / ${Num(Req(d.level))}`, ratio: d.exp / Req(d.level) },
                        score: Num(d.total)
                    }
                })
                const [File, Ref] = await RankingImage({ rows, title: Name, vi, file: `leaderboard-${i + 1}.jpg` })
                return {
                    embeds: [SeiaEmbed(interaction, 'Yellow').setTitle(Title).setDescription(`${About}\n${MeLine}`).setImage(Ref)],
                    files: [File]
                }
            } catch (err) {
                Log.Error(`/leaderboard: page ${i + 1} picture failed, text page instead:`, err)
                return { embeds: [TextPages()[i]], files: [] }
            }
        }
        await SendRenderedPages(interaction, Math.ceil(Ranked.length / PerPage), Render, Label)
    }
}
