const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const { SendPages } = require('../../Utils/pages')
const { LeaderboardPages } = require('../../Functions/Fun/leaderboard')
const { Mods, ModsOf, IsEasy, Points, Names, Times } = require('../../Functions/Fun/Game-2048/2048-Mods')
const EmojisGame_2048 = require('../../Assets/Game-2048/game-emojis')
const Game2048Best = require('../../Database/Fun/game-2048-best')

/*
Boards of /game-2048 (v2.3.0): everybody's best game, by points = raw score x the multiplier of its mods.
all = whatever the mods, default = without mods, a mod = every game that has it, anomaly = Hidden + Swap.
A game with a mod that makes it easier is on none of them (owner, v2.15.1)
*/
const Boards = {
    all: { name: 'All', nameVi: 'Mọi mod', Test: () => true },
    default: { name: 'No mod', nameVi: 'Không mod', Test: mods => !mods.length },
    ...Object.fromEntries(Object.entries(Mods).filter(([, m]) => !m.Easy).map(([key, m]) => [key, { name: m.name, nameVi: m.nameVi, Test: mods => mods.includes(key) }])),
    anomaly: { name: 'Hidden + Swap', nameVi: 'Bàn cờ ẩn + Đổi chỗ', Test: mods => ['hidden', 'swap'].every(m => mods.includes(m)) }
}
const Num = (n) => Math.round(n || 0).toLocaleString('en-US')

module.exports = {
    data: new SlashCommandBuilder()
        .setName('game-2048-top')
        .setDescription('Show the best /game-2048 scores of the server')
        .setDescriptionLocalizations({ vi: 'Bảng xếp hạng điểm cao nhất /game-2048 của server' })
        .addStringOption(option => option.setName('mod')
            .setDescription('Only the games with this mod - Default: every game, scores with their multiplier')
            .setDescriptionLocalizations({ vi: 'Chỉ xem ván có mod này - Mặc định: mọi ván, điểm đã nhân hệ số' })
            .addChoices(...Object.entries(Boards).map(([value, b]) => ({ name: `[${b.name}]`, value, name_localizations: { vi: `[${b.name}] ${b.nameVi}` } })))
            .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'MinigameTop', LangKey, 10000)) return

        const Board = Boards[interaction.options.getString('mod')] ?? Boards.all, Name = (vi) ? Board.nameVi : Board.name

        //The best game of each player on this board. Same points = whoever got them first
        const Games = (await Game2048Best.find({ guildID: interaction.guild.id, score: { $gt: 0 } }).lean())
            .map(r => ({ ...r, mods: ModsOf(r.mode) })).filter(r => r.mods && !IsEasy(r.mods) && Board.Test(r.mods)).map(r => ({ ...r, points: Points(r.score, r.mods) }))
            .sort((a, b) => b.points - a.points || (a.date || 0) - (b.date || 0))
        const First = new Map()
        for (const game of Games) if (!First.has(game.userID)) First.set(game.userID, game)
        const Entries = [...First.values()].map(r => ({
            UserID: r.userID,
            Value: r.points,
            Line: `• **${vi ? 'Điểm' : 'Score'}:** \`${Num(r.points)}\`${(r.mods.length) ? ` • **${(r.mods.length > 1) ? (vi ? 'Mod' : 'Mods') : 'Mod'}:** ${Names(r.mods, vi)} \`${Times(r.mods)}\`` : ''} • **${vi ? 'Ô Lớn Nhất' : 'Best Tile'}:** ${EmojisGame_2048[r.tile] || ''} \`${r.tile}\` • **${vi ? 'Số Nước' : 'Moves'}:** \`${Num(r.moves)}\`${(r.date) ? ` • <t:${Math.floor(r.date / 1000)}:R>` : ''}`
        }))

        const Pages = LeaderboardPages(interaction, {
            Title: `**${vi ? 'Bảng Xếp Hạng' : 'Leaderboard'} - Game 2048** \`(${Name})\``,
            Color: 'Yellow',
            Entries,
            Unique: true,
            Empty: vi ? `<:seiaconcerned:1244128341540208793> Chưa ai có điểm ở bảng \`${Name}\` của server này cả... Thử \`/game-2048\` đi nào!` : `<:seiaconcerned:1244128341540208793> Nobody has a score on the \`${Name}\` board of this server yet... Try \`/game-2048\`!`,
            You: (e) => vi ? `-# Hạng của Sensei: **#${e.Rank}** • Điểm \`${Num(e.Value)}\`` : `-# Your rank: **#${e.Rank}** • Score \`${Num(e.Value)}\``,
            NoYou: vi ? `-# Sensei chưa có điểm ở bảng này` : `-# You don't have a score on this board yet`
        })
        await SendPages(interaction, Pages, (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`)
    }
}
