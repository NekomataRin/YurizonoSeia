const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const cdSchema = require('../../Database/cooldown')
const Clock = require('../../Utils/clock')
const { WorksOn } = require('../../Handlers/commandHandler')
const { ActiveRestriction, UntilText } = require('../../Functions/Moderation/restrict')

// Cooldown field (Database/cooldown.js) -> commands it belongs to
const Commands = [
    ['HowGay', '/how-gay'], ['Omikuji', '/omikuji'], ['QuickMath', '/quick-math'], ['Game2048', '/game-2048'],
    ['MinigameTop', '/quick-math-top • /game-2048-top'], ['Coinflip', '/coin-flip'], ['Dice', '/dice'], ['Shiprate', '/ship-rate'], ['StampBook', '/stamp-book'],
    ['Rank', '/rank'], ['Top', '/leaderboard'], ['Pick', '/pick'], ['Roll', '/roll'], ['NumberConvert', '/number-convert'],
    ['CheckAlive', '/check-alive'], ['Avatar', '/avatar'], ['ServerInfo', '/server-info'], ['UserInfo', '/user-info']
]

module.exports = {
    data: new SlashCommandBuilder()
        .setName('check-cooldown')
        .setDescription('Check the cooldowns of the commands for you (or someone else)')
        .setDescriptionLocalizations({ vi: 'Kiểm tra cooldown các lệnh của bạn (hoặc của người khác)' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Whose cooldowns - Default: yours')
                .setDescriptionLocalizations({ vi: 'Người bạn muốn xem cooldown - Mặc định: bạn' })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const user = interaction.options.getUser('user') || interaction.user
        if (await PickedBot(interaction, LangKey, user)) return
        const [data, Restricted] = await Promise.all([
            cdSchema.findOne({ UserID: user.id }).lean(),
            ActiveRestriction(interaction.guild.id, user.id)
        ])
        const now = Clock.Now()

        //Without the commands this server doesn't have (MainOnly: /omikuji)
        const Here = Commands.filter(([, Name]) => WorksOn(interaction.client.commands.get(Name.slice(1)) ?? {}, interaction.guild.id))
        const Lines = Here.map(([Key, Name]) => {
            const Until = Number(data?.[Key]) || 0
            return `> **${Name}:** ${(Until > now) ? `<t:${Math.floor(Until / 1000)}:R>` : (vi ? 'Có thể dùng' : 'Ready')}`
        })
        const RestrictLine = (Restricted) ? `\n\n<:SeiaMenacing:1244890322090201162> **${vi ? 'Đang bị cấm dùng lệnh đến' : 'Restricted from commands until'}** ${UntilText(Restricted, vi)}` : ''

        await interaction.editReply({
            embeds: [SeiaEmbed(interaction)
                .setTitle(`<a:LYG_Clock:1084322030331105370> **Command - Check Cooldown**`)
                .setDescription(`${vi ? `Cooldown các lệnh của ${user}` : `Command cooldowns of ${user}`}\n\n${Lines.join('\n')}${RestrictLine}`)]
        })
    }
}
