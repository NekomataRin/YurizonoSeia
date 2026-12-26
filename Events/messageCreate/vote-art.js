const { WasDeletedByBot } = require('../../Utils/bot-deleted')
const { VoteArt } = require('../../Functions/Server/vote-art')

// Vote reactions in the art channels. Runs after media-convey.js (files run in name order):
// a message whose link was posted again is gone by now, the new one gets the reactions
module.exports = async (client, message) => {
    if (!WasDeletedByBot(message.id)) await VoteArt(message)
}
