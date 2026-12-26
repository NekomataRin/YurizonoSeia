const RunningGame = require('../../Database/Fun/running-game')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { IsRunning } = require('./running-games')
const { SettleSolo } = require('./quick-math-solo')
const { SettleRoom } = require('./quick-math-room')

const Settlers = { solo: SettleSolo, room: SettleRoom }
// After this, nobody needs a message about the game anymore (a best score still counts)
const TOO_OLD = 24 * 60 * 60 * 1000
// Unknown channel, no access, no permission to write there: the message will never go through
const NEVER = [10003, 50001, 50013]

/*
/quick-math games Seia left in the middle (killed, or closed too fast): their result is given now, they aren't resumed.
The copy is only deleted once that is done; when it fails, the next start tries again.
clientReady also fires after a reconnect: games still being played are left alone
*/
async function SettleGames(client) {
    const docs = await RunningGame.find().sort({ SavedAt: 1 }).lean()
    let count = 0
    for (const doc of docs) {
        if (IsRunning(doc.Key)) continue
        try {
            const old = (Clock.Now() - doc.SavedAt > TOO_OLD)
            const channel = (old) ? null : await client.channels.fetch(doc.ChannelID).catch(err => { if (NEVER.includes(err.code)) return null; throw err })
            const user = await client.users.fetch(doc.UserID).catch(() => null) ?? { id: doc.UserID, username: doc.UserID, toString: () => `<@${doc.UserID}>` }
            const member = await channel?.guild?.members.fetch(doc.UserID).catch(() => null)
            await Settlers[doc.Kind]?.({ user, member }, doc, channel)
        } catch (err) {
            if (!NEVER.includes(err.code)) {
                Log.Error(`Game ${doc.Key} (${doc.Kind}) not settled, next start tries again:`, err.message)
                continue
            }
            Log.Warn(`Game ${doc.Key} (${doc.Kind}): Seia can't write in ${doc.ChannelID} anymore`)
        }
        await RunningGame.deleteOne({ Key: doc.Key })
        count++
    }
    if (count) Log.Info(`${count} game(s) that were cut short settled`)
}

module.exports = { SettleGames }
