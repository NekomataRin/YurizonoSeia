const { UpdateBio } = require('../../Functions/Server/bio')
const Log = require('../../Utils/logger')

// Current version in the bot's bio, checked on every start. Runs in the background, the bot doesn't wait for it
module.exports = async (client) => {
    UpdateBio(client).catch(err => Log.Error('Bio not updated:', err.message))
}
