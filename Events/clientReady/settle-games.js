const { SettleGames } = require('../../Functions/Fun/settle-games')
const Log = require('../../Utils/logger')

// Results of the /quick-math games that were running when Seia went down. Runs in the background, the bot doesn't wait for it
module.exports = async (client) => {
    SettleGames(client).catch(err => Log.Error('Games not settled:', err.message))
}
