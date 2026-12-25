const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendPages, SendRenderedPages } = require('../../Utils/pages')
const Log = require('../../Utils/logger')
const { ReqExp } = require('../../Utils/Ranking/lvlcalc')
const { LeaderboardPages } = require('../../Functions/Fun/leaderboard')
const { RankingImage, PlayersOf } = require('../../Functions/Images/ranking')
const { Num } = require('../../Functions/Images/panels')
const Level = require('../../Database/Ranking/Leveling')
const { FindCard } = require('../../Assets/RankCards')

const PerPage = 10
const Penalties = ['Code-1', 'Code-2', 'Code-3']

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Show the EXP leaderboard of the server')
        .setDescriptionLocalizations({ vi: 'Hiển thị bảng xếp hạng EXP của server' }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'Top', LangKey, 30000)) return

        //Everyone of this server: higher total EXP first, same total = whoever reached it first (no shared ranks, same order as /rank)
        const Users = await Level.find({ GuildID: interaction.guild.id }).sort({ total: -1, ReachedAt: 1, _id: 1 }).lean()
        const Ranked = Users.map((u, i) => ({ ...u, Rank: i + 1 }))

        const Title = `<:seiaheh:1244128244664504392> **${vi ? 'Bảng Xếp Hạng Server' : 'Server Leaderboard'}** - ${interaction.guild.name}`
        const Me = Ranked.find(u => u.UserID === interaction.user.id)
        const MeLine = (Me)
            ? (vi ? `-# Hạng của Sensei: **#${Me.Rank}** • Tổng PP \`${Me.total}\`` : `-# Your rank: **#${Me.Rank}** • Total PP \`${Me.total}\``)
            : (vi ? '-# Sensei chưa có EXP ở server này, chat để lên bảng nhé!' : '-# You have no EXP on this server yet, chat to get on the board!')
        const Label = (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`

        //Text pages: when the board is empty, or when a picture can't be drawn
        let Texts = null
        const TextPages = () => Texts ??= LeaderboardPages(interaction, {
            Title,
            Color: 'Yellow',
            Unique: true,
            Entries: Ranked.map(u => {
                const Req = ReqExp(u.level)
                return {
                    UserID: u.UserID,
                    Value: u.total,
                    Line: `• [${FindCard(u.background).Emoji}] **${vi ? 'Tổng PP' : 'Total PP'}:** \`${u.total}\` • **Level:** \`${u.level}\` • **${vi ? 'Tiến độ' : 'Progress'}:** \`[${(u.exp / Req * 100).toFixed(2)}%] ${u.exp}/${Req}\``
                        + ((Penalties.includes(u.restrict)) ? `\n-# ${vi ? 'Người dùng này đang bị phạt EXP' : 'This user has an EXP penalty'} (\`${u.restrict}\`)` : '')
                }
            }),
            Empty: vi ? '<:seiaconcerned:1244128341540208793> Hmm... bảng xếp hạng vẫn còn trống trơn... Chắc thời gian sẽ trả lời thôi?' : '<:seiaconcerned:1244128341540208793> Hmm... looks like the leaderboard\'s so empty right now... Maybe time will tell the answer?',
            You: () => MeLine,
            NoYou: MeLine
        })
        if (!Ranked.length) return SendPages(interaction, TextPages(), Label)

        //One picture per page: 10 players, each on their rank card background
        const Render = async (i) => {
            try {
                const docs = Ranked.slice(i * PerPage, (i + 1) * PerPage)
                const Players = await PlayersOf(interaction.guild, docs.map(d => d.UserID), docs)
                const rows = docs.map(d => {
                    const p = Players.get(d.UserID), Req = ReqExp(d.level), Penalty = Penalties.includes(d.restrict)
                    return {
                        rank: d.Rank, name: p.name, avatarUrl: p.avatarUrl, card: p.card, color: p.card.Color,
                        sub: (Penalty) ? (vi ? `Đang bị phạt EXP (${d.restrict})` : `EXP penalty (${d.restrict})`) : p.card.Title,
                        subColor: (Penalty) ? '#ff6b6b' : undefined,
                        stat: { label: `Level ${d.level}`, value: `${Num(d.exp)} / ${Num(Req)}`, ratio: d.exp / Req },
                        score: Num(d.total)
                    }
                })
                const [File, Ref] = await RankingImage({ rows, title: vi ? 'Bảng Xếp Hạng Server' : 'Server Leaderboard', vi, file: `leaderboard-${i + 1}.jpg` })
                return {
                    embeds: [SeiaEmbed(interaction, 'Yellow').setTitle(Title)
                        .setDescription(`${vi ? 'Xếp hạng theo **Tổng PP** ở server này' : 'Ranked by **Total PP** on this server'}\n${MeLine}`)
                        .setImage(Ref)],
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
