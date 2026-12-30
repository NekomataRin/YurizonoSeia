const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { PickedBot } = require('../../Utils/target')
const cdSchema = require('../../Database/cooldown')
const Clock = require('../../Utils/clock')
const { WorksOn } = require('../../Handlers/commandHandler')
const { Categories, CategoryOf, Mention } = require('../../Utils/commands')
const { ActiveRestriction, UntilText } = require('../../Functions/Moderation/restrict')

// Cooldown field (Database/cooldown.js) -> the command it belongs to (several = they share it)
const Commands = {
    HowGay: ['how-gay'], Omikuji: ['omikuji'], QuickMath: ['quick-math'], Game2048: ['game-2048'], MinigameTop: ['quick-math-top', 'game-2048-top'],
    Coinflip: ['coin-flip'], Dice: ['dice'], Shiprate: ['ship-rate'], StampBook: ['stamp-book'], Rank: ['rank'], Top: ['leaderboard'], Pick: ['pick'],
    Roll: ['roll'], NumberConvert: ['number-convert'], CheckAlive: ['check-alive'], Avatar: ['avatar'], ServerInfo: ['server-info'], UserInfo: ['user-info']
}
const HOUR = 60 * 60 * 1000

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
        const All = Object.entries(Commands).flatMap(([Key, Names]) => Names.map(name => ({ command: interaction.client.commands.get(name), Until: Number(data?.[Key]) || 0 })))
            .filter(({ command }) => command && WorksOn(command, interaction.guild.id))
        //On cooldown: the one that's ready first on top. A long one also says at what time
        const Waiting = All.filter(c => c.Until > now).sort((a, b) => a.Until - b.Until), Ready = All.filter(c => c.Until <= now)
        const Time = (Until) => { const s = Math.ceil(Until / 1000); return `<t:${s}:R>${(Until - now > HOUR) ? ` (<t:${s}:t>)` : ''}` }
        //The others per category, in the order of /help
        const Folders = [...new Set([...Object.keys(Categories), ...Ready.map(c => c.command.Category)])]
        const ReadyLines = Folders.map(f => [CategoryOf(f), Ready.filter(c => c.command.Category === f)]).filter(([, list]) => list.length)
            .map(([Cat, list]) => `> ${Cat.Emoji} **${Cat[(vi) ? 'vi' : 'en']}:** ${list.map(c => Mention(c.command)).join(' · ')}`)
        const Shared = Object.values(Commands).filter(n => n.length > 1).map(n => n.map(name => `\`/${name}\``).join(vi ? ' và ' : ' and '))
        const Parts = [
            ...(Waiting.length) ? [`**${vi ? 'Đang chờ' : 'On cooldown'} · ${Waiting.length}**\n${Waiting.map(c => `> ${Mention(c.command)}: ${Time(c.Until)}`).join('\n')}`] : [],
            ...(Ready.length) ? [`**${vi ? 'Hết cooldown' : 'Ready'} · ${Ready.length}**\n${ReadyLines.join('\n')}`] : [],
            [
                ...Shared.map(names => `-# ${vi ? `${names} dùng chung một cooldown` : `${names} share one cooldown`}`),
                `-# ${vi ? 'Lệnh không có ở đây thì không có cooldown' : 'Commands that aren\'t listed have no cooldown'}${(All.some(c => c.command.Id)) ? ` · ${vi ? 'bấm vào tên lệnh để dùng' : 'click a command to use it'}` : ''}`
            ].join('\n')
        ]
        const RestrictLine = (Restricted) ? `\n<:SeiaMenacing:1244890322090201162> **${vi ? 'Đang bị cấm dùng lệnh đến' : 'Restricted from commands until'}** ${UntilText(Restricted, vi)}` : ''

        await interaction.editReply({
            embeds: [SeiaEmbed(interaction)
                .setTitle(`<a:LYG_Clock:1084322030331105370> **Command - Check Cooldown**`)
                .setDescription(`${vi ? `Cooldown các lệnh của ${user}` : `Command cooldowns of ${user}`}${RestrictLine}\n\n${Parts.join('\n\n')}`)]
        })
    }
}
