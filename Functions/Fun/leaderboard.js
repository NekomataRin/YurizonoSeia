const { SeiaEmbed } = require('../../Utils/embed')

const PerPage = 10
// osu! ranks instead of medals for the top 3: SS, S, A
const Medals = ['<:RankX:1367507004058501341>', '<:RankS:1367506729545371788>', '<:RankA:1367506082892615760>']

/*
Leaderboard pages (10 players each) for /leaderboard, /quick-math-top and /game-2048-top
- Entries: best first, each { UserID, Value (same Value = same rank: 1, 2, 2, 4...), Line }
- Unique: every entry gets its own rank (1, 2, 3...) in the given order (/leaderboard, /quick-math-top: same EXP / score = who reached it first)
- You(entry): line about the user's own rank, NoYou: line when they aren't on the board
*/
function LeaderboardPages(interaction, { Title, Color, Entries, Empty, You, NoYou, Unique = false }) {
    let rank = 0
    const Ranked = Entries.map((e, i) => {
        if (Unique || i === 0 || e.Value !== Entries[i - 1].Value) rank = i + 1
        return { ...e, Rank: rank }
    })

    const Me = Ranked.find(e => e.UserID === interaction.user.id)
    const MeLine = (Me) ? You(Me) : NoYou

    const Pages = []
    for (let i = 0; i < Math.max(Ranked.length, 1); i += PerPage) {
        const Lines = Ranked.slice(i, i + PerPage).map(e => `### • ${(Medals[e.Rank - 1]) ? `${Medals[e.Rank - 1]} ` : ''}#${e.Rank} <@${e.UserID}>\n${e.Line}`)
        const desc = `${(Lines.length) ? Lines.join('\n') : Empty}\n\n${MeLine}`
        Pages.push(SeiaEmbed(interaction, Color).setTitle(Title).setDescription(desc))
    }
    return Pages
}

module.exports = { LeaderboardPages }
