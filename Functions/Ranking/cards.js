const UserCards = require('../../Database/Ranking/usercards')
const { RankCards } = require('../../Assets/RankCards')

const Keys = new Set(RankCards.map(card => card.Key))

// Card keys a user unlocked on a server (each server has its own list; 'none' and removed cards not included)
async function UnlockedCards(GuildID, UserID) {
    const data = await UserCards.findOne({ GuildID, UserID }).select('-_id Cards').lean()
    return (data?.Cards || []).filter(key => key !== 'none' && Keys.has(key))
}

// Every server of `GuildIDs` together -> { Here: cards unlocked on GuildID, Elsewhere: cards only unlocked on other servers }, in the order of RankCards
async function UnlockedEverywhere(GuildIDs, GuildID, UserID) {
    const docs = await UserCards.find({ GuildID: { $in: GuildIDs }, UserID }).select('-_id GuildID Cards').lean()
    const Here = new Set(docs.filter(d => d.GuildID === GuildID).flatMap(d => d.Cards || [])), All = new Set(docs.flatMap(d => d.Cards || []))
    const Cards = RankCards.filter(c => c.Key !== 'none' && All.has(c.Key))
    return { Here: Cards.filter(c => Here.has(c.Key)), Elsewhere: Cards.filter(c => !Here.has(c.Key)) }
}

module.exports = { UnlockedCards, UnlockedEverywhere }
