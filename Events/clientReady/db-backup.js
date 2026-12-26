const { StartBackups } = require('../../Functions/Server/db-backup')

// The database in a private channel, once a day
module.exports = async (client) => StartBackups(client)
