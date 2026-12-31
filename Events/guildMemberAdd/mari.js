const { SetMari } = require('../../Functions/Fun/mari')
const Config = require('../../Utils/config')

// Iochi Mari joined: her stamps in /stamp-book
module.exports = async (client, member) => {
    if (member.id === Config.Mari.ID) SetMari(member.guild.id, true)
}
