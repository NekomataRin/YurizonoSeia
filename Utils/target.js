const { SeiaEmbed } = require('./embed')

/*
For commands about members (rank, cards, EXP, cooldowns, ship...): bots have no data there, nothing is read or saved for them.
Discord can't hide bots in a user option, so it's checked once the command is sent (after deferReply).
true = one of the users is a bot, already replied. Picking yourself is fine: it's the same as leaving the option empty.
Not for Commands/Moderation (TargetProblem: not yourself, raid bots can be banned / kicked), /avatar and /user-info (bots have those)
*/
async function PickedBot(interaction, LangKey, ...users) {
    const Bot = users.find(user => user?.bot)
    if (!Bot) return false
    const vi = (LangKey === 'vi'), Me = (Bot.id === interaction.client.user.id)
    const Why = (Me)
        ? (vi ? 'Sensei chọn em ạ? Em là bot nên không dùng lệnh này cho em được đâu...' : 'Me, Sensei? I\'m a bot, this command doesn\'t work on me...')
        : (vi ? `${Bot} là bot mà Sensei, lệnh này chỉ dành cho người thôi.` : `${Bot} is a bot, Sensei, this command is only for people.`)
    await interaction.editReply({
        embeds: [SeiaEmbed(interaction, 'DarkButNotBlack')
            .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Không chọn bot được' : 'Bots can\'t be picked'}`)
            .setDescription(`<:seiaehem:1244128370669650060> • ${Why} ${vi ? 'Sensei chọn người khác giúp em nhé!' : 'Please pick someone else!'}`)]
    })
    return true
}

module.exports = { PickedBot }
