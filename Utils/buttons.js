const { MessageFlags } = require('discord.js')
const { LocaleLang } = require('./language')

// Somebody else pressed a button / menu that isn't theirs: told in private
const NotYours = (i) => i.reply({
    content: (LocaleLang(i) === 'vi') ? 'Mấy nút này không phải của Sensei đâu nha~' : 'These aren\'t your buttons, Sensei~',
    flags: MessageFlags.Ephemeral
}).catch(() => {})

module.exports = { NotYours }
