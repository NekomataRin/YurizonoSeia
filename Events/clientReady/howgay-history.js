const { RestoreHowgay } = require('../../Functions/Fun/howgay-history')
const Log = require('../../Utils/logger')

// The old results of /how-gay, counted once from Seia's own messages. In the background: Seia doesn't wait for it
module.exports = async (client) => {
    RestoreHowgay(client).catch(err => Log.Error('/how-gay: old results not counted:', err))
}
