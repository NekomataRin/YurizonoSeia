const Config = require('../../Utils/config')
const Clock = require('../../Utils/clock')

// Not bugs: the message is already deleted (10008), its author blocked Seia (90001)
const Fine = [10008, 90001]
// Discord adds the picture of a link a few seconds after the message. Changes of older messages are ignored
const Fresh = 5 * 60 * 1000

// Message IDs: already voted on / links posted again by Seia (media-convey.js). Forgotten when the message is too old anyway
const Voted = new Set(), Reposts = new Set()
const Remember = (set, id) => {
    set.add(id)
    setTimeout(() => set.delete(id), Fresh + 60000).unref()
}

// Uploaded pictures, or a link that shows one (pixiv, fixupx, a direct image link...). Videos and GIFs of Tenor aren't art
const HasPicture = ({ attachments, embeds }) =>
    attachments.some(file => file.contentType?.startsWith('image/')) || embeds.some(e => !e.video && (e.image || e.thumbnail))

// Art channels (Utils/config.js Gallery): people chat and post as they like, Seia adds the two vote reactions
// to messages with pictures (forwarded ones too). Nothing is deleted
async function VoteArt(message) {
    if (!Config.Channels.Gallery.includes(message.channelId)) return
    if (message.author.bot && !Reposts.has(message.id)) return
    if (Voted.has(message.id) || Clock.Now() - message.createdTimestamp > Fresh) return
    if (![message, ...(message.messageSnapshots?.values() ?? [])].some(HasPicture)) return

    Remember(Voted, message.id)
    try {
        await message.react(Config.Emojis.GalleryUpvote)
        await message.react(Config.Emojis.GalleryDownvote)
    } catch (err) {
        if (!Fine.includes(err.code)) throw err
    }
}

// A link someone posted, sent again by Seia: it's still their art
async function VoteRepost(message) {
    Remember(Reposts, message.id)
    await VoteArt(message)
}

module.exports = { VoteArt, VoteRepost }
