/*
osu!'s 8 tiers, for the level hexagon of the /rank card and the "#rank" numbers (/rank, /leaderboard).
Names and colours are osu!'s own (osu.Game/Graphics/OsuColour.cs ForRankingTier), the limits are made for Seia: osu! changes
every 20 levels and gives Lustrous to its whole top 100, here nearly everyone would have the same colour.
Lowest tier first:
- Level: first level of the tier
- Rank: last rank of the tier (the top 3 have their own colours instead, see Top3)
- Colors: [top, bottom]
- Glow (optional): the hexagon shines in its colours
*/
const Tiers = [
    { Name: 'Iron', Level: 0, Rank: Infinity, Colors: ['#bab3ab', '#bab3ab'] },
    { Name: 'Bronze', Level: 8, Rank: 1000, Colors: ['#b88f7a', '#855c47'] },
    { Name: 'Silver', Level: 16, Rank: 500, Colors: ['#e0e0eb', '#a3a3c2'] },
    { Name: 'Gold', Level: 24, Rank: 250, Colors: ['#f0e4a8', '#e0c952'] },
    { Name: 'Platinum', Level: 32, Rank: 100, Colors: ['#a8f0ef', '#52e0df'] },
    { Name: 'Rhodium', Level: 40, Rank: 50, Colors: ['#adffb6', '#6db566'] },
    { Name: 'Radiant', Level: 48, Rank: 25, Colors: ['#97dcff', '#ed82ff'], Glow: true },
    { Name: 'Lustrous', Level: 60, Rank: 10, Colors: ['#ffe600', '#ed82ff'], Glow: true }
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

const LevelTier = (level) => Tiers.findLast(t => level >= t.Level) ?? Tiers[0]
const RankTier = (rank) => Tiers.findLast(t => rank <= t.Rank) ?? Tiers[0]

// Colours of a "#rank" number, top to bottom (3 for the top 3, 2 for the tiers)
const RankColors = (rank) => Top3[rank - 1] ?? RankTier(rank).Colors

module.exports = { Tiers, Top3, LevelTier, RankTier, RankColors }
