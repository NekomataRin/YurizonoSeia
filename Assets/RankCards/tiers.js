/*
osu!'s 8 tiers, for the level hexagon of the /rank card and the "#rank" numbers (/rank, /leaderboard).
Names and colours are osu!'s own (osu.Game/Graphics/OsuColour.cs ForRankingTier), the limits are made for Seia: osu! changes
every 20 levels and gives Lustrous to its whole top 100, here nearly everyone would have the same colour.
Lowest tier first:
- Level: first level of the tier
- Rank: last rank of the tier (the top 3 have their medal instead, see RankColors)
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

// Gold, silver, bronze of the top 3
const Medals = ['#ffd84a', '#d5dce8', '#e0935a']

const LevelTier = (level) => Tiers.findLast(t => level >= t.Level) ?? Tiers[0]
const RankTier = (rank) => Tiers.findLast(t => rank <= t.Rank) ?? Tiers[0]

// [top, bottom] colours of a "#rank" number
const RankColors = (rank) => (Medals[rank - 1]) ? [Medals[rank - 1], Medals[rank - 1]] : RankTier(rank).Colors

module.exports = { Tiers, Medals, LevelTier, RankTier, RankColors }
