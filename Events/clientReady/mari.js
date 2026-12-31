const { FindMari } = require('../../Functions/Fun/mari')
const Log = require('../../Utils/logger')

// Which servers have Iochi Mari too (her stamps have a tape on the others). In the background, the bot doesn't wait for it
module.exports = async (client) => {
    FindMari(client).catch(err => Log.Error('Iochi Mari not looked for:', err))
}
