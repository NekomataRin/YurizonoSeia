/*
osu!'s 8 tiers, for the level hexagon of the /rank card and the "#rank" numbers (/rank, /leaderboard).
Names and colours are osu!'s own (osu.Game/Graphics/OsuColour.cs ForRankingTier).
Levels (owner's choice, v2.0.0): counted in level roles (one every 4 levels up to 100), from the top down 1 Lustrous, 2 Radiant, 2 Rhodium,
3 Platinum, 3 Gold, 4 Silver, 5 Bronze, 5 Iron: the higher the tier, the fewer. (osu! itself: a tier every 20 levels up to 110.)
Ranks have limits made for Seia: osu! gives Lustrous to its whole top 100, here nearly everyone would have the same colour.
Lowest tier first:
- Level: first level of the tier on a server, Global: of the global level (its top is level 50, owner's choice)
- Rank: last rank of the tier (the top 3 have their own colours instead, see Top3)
- Colors: [top, bottom]
- Glow (optional): the hexagon shines in its colours
- Role (optional): colour of its level role when there is only one, a role can't have 2 colours
*/
const Tiers = [
    { Name: 'Iron', Level: 0, Global: 0, Rank: Infinity, Colors: ['#bab3ab', '#bab3ab'] },
    { Name: 'Bronze', Level: 24, Global: 5, Rank: 1000, Colors: ['#b88f7a', '#855c47'] },
    { Name: 'Silver', Level: 44, Global: 10, Rank: 500, Colors: ['#e0e0eb', '#a3a3c2'] },
    { Name: 'Gold', Level: 60, Global: 15, Rank: 250, Colors: ['#f0e4a8', '#e0c952'] },
    { Name: 'Platinum', Level: 72, Global: 20, Rank: 100, Colors: ['#a8f0ef', '#52e0df'] },
    { Name: 'Rhodium', Level: 84, Global: 30, Rank: 50, Colors: ['#adffb6', '#6db566'] },
    { Name: 'Radiant', Level: 92, Global: 40, Rank: 25, Colors: ['#97dcff', '#ed82ff'], Role: '#ed82ff', Glow: true },
    { Name: 'Lustrous', Level: 100, Global: 50, Rank: 10, Colors: ['#ffe600', '#ed82ff'], Role: '#ffe600', Glow: true }
]

/*
The top 3 (owner's choice): rarity colours of Arknights: Endfield, 6 stars (orange red), 5 stars (gold), 4 stars (purple).
[top, middle, bottom] of the "#rank", the score and the frames, the middle one alone for bars and small texts.
Not gold / silver / bronze: those are the tiers of #101 - 1000 above. 3 colours, so they stand out more than the tiers' 2
*/
const Top3 = [
    ['#ffe27a', '#ff7a14', '#ff2f4e'],
    ['#fffbd1', '#ffc61f', '#ff9a1f'],
    ['#f0d6ff', '#b07aff', '#6f6bff']
]

const LevelTier = (level, global = false) => Tiers.findLast(t => level >= ((global) ? t.Global : t.Level)) ?? Tiers[0]
const RankTier = (rank) => Tiers.findLast(t => rank <= t.Rank) ?? Tiers[0]

// Colours of a "#rank" number, top to bottom (3 for the top 3, 2 for the tiers)
const RankColors = (rank) => Top3[rank - 1] ?? RankTier(rank).Colors

/*
Colour of a level role (Utils/Ranking/guilds.js): the colours of its tier, from the darker one at the first role of the tier to the
lighter one at the last (Iron has only one grey: it starts darker). A colour too dark for Discord's dark theme (Bronze) starts further
on, where it can be read. levels = levels of all the roles of the server
*/
const Rgb = (hex) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const Hex = (rgb) => `#${rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const Mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const Light = (rgb) => rgb.map(v => (v / 255 <= 0.03928) ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0)
const Readable = (rgb) => (Light(rgb) + 0.05) / (Light(Rgb('#313338')) + 0.05) >= 3.3

function LevelRoleColor(level, levels) {
    const tier = LevelTier(level), same = levels.filter(l => LevelTier(l) === tier).sort((a, b) => a - b)
    if (same.length < 2) return tier.Role ?? tier.Colors[0]
    const [top, bottom] = tier.Colors.map(Rgb), one = tier.Colors[0] === tier.Colors[1]
    const [from, to] = (tier.Glow) ? [top, bottom] : [(one) ? Mix(top, [0, 0, 0], 0.3) : bottom, top]
    let start = 0
    while (start < 1 && !Readable(Mix(from, to, start))) start += 0.05
    return Hex(Mix(from, to, Math.min(start + (1 - start) * same.indexOf(level) / (same.length - 1), 1)))
}

module.exports = { Tiers, Top3, LevelTier, RankTier, RankColors, LevelRoleColor }
