const { MessagePayload } = require('discord.js')

/*
discord.js puts the files of a message into the very `attachments` list it was given (MessagePayload.resolveBody). The same payload sent a second
time (a refused press -> the message itself, once more after a lost connection) then names every file twice, and Discord refuses it for good:
50035 attachments[1][ATTACHMENT_NOT_FOUND]. Every message is made from a copy of that list instead, so a payload can be sent again.
Loaded by index.js. Same fix as Iochi Mari's src/Utils/payload.js
*/
const create = MessagePayload.create
MessagePayload.create = function (target, options, extra) {
    return create.call(this, target, (Array.isArray(options?.attachments)) ? { ...options, attachments: [...options.attachments] } : options, extra)
}
