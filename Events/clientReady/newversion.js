const { StartAnnouncer } = require('../../Functions/Server/announce')
const Log = require('../../Utils/logger')

// A new version announces itself right at its first start. In the background: Seia doesn't wait for it
module.exports = async (client) => {
    StartAnnouncer(client).catch(err => Log.Error('Changelog not announced:', err))
}
