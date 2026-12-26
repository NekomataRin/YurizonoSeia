const { VoteArt } = require('../../Functions/Server/vote-art')

// The picture of a link comes a moment after the message, as an update. Partial = older than Seia's last start
module.exports = async (client, oldMessage, newMessage) => {
    if (!newMessage.partial) await VoteArt(newMessage)
}
