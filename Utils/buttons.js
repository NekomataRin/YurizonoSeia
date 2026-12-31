const { MessageFlags } = require('discord.js')
const { LocaleLang } = require('./language')
const Clock = require('./clock')

// Somebody else pressed a button / menu that isn't theirs: told in private
const NotYours = (i) => i.reply({
    content: (LocaleLang(i) === 'vi') ? 'Mấy nút này không phải của Sensei đâu nha~' : 'These aren\'t your buttons, Sensei~',
    flags: MessageFlags.Ephemeral
}).catch(() => {})

/*
Games on one message (/game-2048, /quick-math single player): a press is answered the moment it comes in, because Discord waits 3 seconds
for it and drawing + sending a picture can take longer on a phone ("This interaction failed"). What it changes follows as an edit: through
the press (every press has its own rate limit, edits of the message itself share one per channel), else the message itself.
- Answered(i) -> the press once Discord took the answer, null when it didn't
- Put(answered, Edit, payload) -> the edited message. Edit = EditMessage()
- TooLate(i) = it came in after those 3 seconds: they were told it failed and press again, so it must not count
*/
const TooLate = (i) => Clock.Now() - i.createdTimestamp > 3000
const Answered = (i) => i.deferUpdate().then(() => i, () => null)
const Put = async (answered, Edit, payload) => {
    const i = await answered
    return (i) ? i.editReply(payload).catch(() => Edit(payload)) : Edit(payload)
}
// Edits the message of a command: itself (the token of the command only lasts 15 minutes), through the command where Seia can't see the channel
const EditMessage = (interaction, message) => (payload) => message.edit(payload).catch(err => interaction.editReply(payload).catch(() => { throw err }))

module.exports = { NotYours, Answered, Put, TooLate, EditMessage }
