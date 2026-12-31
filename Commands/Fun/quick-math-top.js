const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendPages } = require('../../Utils/pages')
const { LeaderboardPages } = require('../../Functions/Fun/leaderboard')
const QM = require('../../Assets/QuickMath/config')
const QuickMathDb = require('../../Database/Fun/quickmath')

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quick-math-top')
        .setDescription('Show the best /quick-math scores of the server')
        .setDescriptionLocalizations({ vi: 'Bảng xếp hạng điểm cao nhất /quick-math của server' })
        .addStringOption(option =>
            option.setName('difficulty')
                .setDescription('The difficulty of the leaderboard - Default: Easy')
                .setDescriptionLocalizations({ vi: 'Độ khó của bảng xếp hạng - Mặc định: Easy' })
                //One choice per difficulty of Assets/QuickMath/config.js: "[Easy]", in Vietnamese "[Easy] Dễ" (value = GameKey)
                .addChoices(...QM.Difficulties.map((d, i) => {
                    const Key = d[0].toUpperCase() + d.slice(1)
                    return { name: `[${Key}]`, value: Key, name_localizations: { vi: `[${Key}] ${QM.NamesVi[i]}` } }
                }))
                .setRequired(false))
        //Never mixed (owner's rule, v2.4.1). Nobody can get on the typed one anymore, it stays as it was
        .addStringOption(option =>
            option.setName('board')
                .setDescription('Multiple choice, or the old scores with typed answers - Default: Multiple Choice')
                .setDescriptionLocalizations({ vi: 'Trắc nghiệm, hay điểm cũ thời gõ đáp án - Mặc định: Trắc Nghiệm' })
                .addChoices(
                    { name: '[Multiple Choice]', value: 'choice', name_localizations: { vi: '[Trắc Nghiệm]' } },
                    { name: '[Typed]', value: 'typed', name_localizations: { vi: '[Tự Luận]' } })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'MinigameTop', LangKey, 10000)) return

        const GameKey = interaction.options.getString('difficulty') || 'Easy'
        const idx = QM.Difficulties.indexOf(GameKey.toLowerCase()), typed = (interaction.options.getString('board') === 'typed')
        const Board = (typed) ? (vi ? 'Tự Luận' : 'Typed') : (vi ? 'Trắc Nghiệm' : 'Multiple Choice')

        //Best scores of this difficulty on this server. No shared ranks: same score = whoever reached it first (Date only changes on a new best,
        //old records without one count as earlier), like the EXP ranking
        const Records = await QuickMathDb.find({ GuildID: interaction.guild.id, GameKey, Mode: (typed) ? null : 'choice', Score: { $gt: 0 } }).sort({ Score: -1, Date: 1, _id: 1 }).lean()
        const Entries = Records.map(r => ({
            UserID: r.UserID,
            Value: r.Score,
            Line: `• **${vi ? 'Điểm' : 'Score'}:** \`${r.Score}\` • **Level:** \`${r.Level}\`${(r.Date) ? ` • <t:${Math.floor(r.Date / 1000)}:R>` : ''}`
        }))

        const Pages = LeaderboardPages(interaction, {
            Title: `${QM.Emojis[idx]} **${vi ? 'Bảng Xếp Hạng' : 'Leaderboard'} - QuickMath** \`(${GameKey} • ${Board})\``,
            Color: QM.Colors[idx],
            Entries,
            Unique: true,
            Empty: (typed)
                ? (vi ? `<:seiaconcerned:1244128341540208793> Thời gõ đáp án chưa ai có điểm ở độ khó \`${GameKey}\` cả.` : `<:seiaconcerned:1244128341540208793> Nobody had a score in \`${GameKey}\` when the answers were typed.`)
                : (vi ? `<:seiaconcerned:1244128341540208793> Chưa ai có điểm trắc nghiệm ở độ khó \`${GameKey}\` cả... Thử \`/quick-math\` đi nào!` : `<:seiaconcerned:1244128341540208793> Nobody has a multiple choice score in \`${GameKey}\` yet... Try \`/quick-math\`!`),
            You: (e) => vi ? `-# Hạng của Sensei: **#${e.Rank}** • Điểm \`${e.Value}\`` : `-# Your rank: **#${e.Rank}** • Score \`${e.Value}\``,
            NoYou: (typed)
                ? (vi ? '-# Bảng này đã đóng, giữ lại điểm từ trước v2.4.0' : '-# This board is closed, it keeps the scores from before v2.4.0')
                : (vi ? '-# Sensei chưa có điểm ở độ khó này' : '-# You don\'t have a score in this difficulty yet')
        })
        await SendPages(interaction, Pages, (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`)
    }
}
