const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const { V2 } = require('../../Utils/container')
const Log = require('../../Utils/logger')
const Config = require('../../Utils/config')
const { SetupGame } = require('../../Functions/Fun/quick-math-setup')
const { PlaySolo } = require('../../Functions/Fun/quick-math-solo')
const { PlayRoom } = require('../../Functions/Fun/quick-math-room')

// Users setting up or playing a game: one at a time (the cooldown only starts at the end). id -> { multi, channel }
const Playing = new Map()
// Channels with a multiplayer game running
const Rooms = new Set()

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quick-math')
        .setDescription('Test your mental calculating skills, alone or with everyone in the channel')
        .setDescriptionLocalizations({ vi: 'Kiểm tra khả năng tính nhẩm của bạn, chơi một mình hoặc với cả kênh' })
        .addStringOption(option =>
            option.setName('mode')
                .setDescription('Play alone, or host a game for the whole channel')
                .setDescriptionLocalizations({ vi: 'Chơi một mình, hoặc mở phòng cho cả kênh cùng chơi' })
                .addChoices(
                    { name: '[Single Player]', value: 'single', name_localizations: { vi: '[Chơi Đơn]' } },
                    { name: '[Multiplayer]', value: 'multi', name_localizations: { vi: '[Nhiều Người]' } })
                .setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const { user, channel } = interaction, multi = (interaction.options.getString('mode') === 'multi')
        const Err = (desc) => SeiaEmbed(interaction, 'Red').setTitle('<:seiaheh:1244128244664504392> **Minigame - QuickMath**').setDescription(desc)
        const RoomTaken = () => Err(vi
            ? `<:SeiaMuted:1244890584276008970> ${user} Sensei ơi, kênh này đang có một phòng chơi nhiều người rồi! Sensei cứ gõ đáp án vào chat để chơi cùng nhé.`
            : `<:SeiaMuted:1244890584276008970> ${user} Sensei, a multiplayer game is already running in this channel! Just type your answers in the chat to join it.`)

        if (!Config.Channels.QuickMath.includes(channel.id)) {
            return interaction.editReply(vi ? `<:SeiaMuted:1244890584276008970> Oi! Sensei không dùng lệnh này ở đây được đâu!` : `<:SeiaMuted:1244890584276008970> Oi! You can't use this command here!`)
        }
        if (await OnCooldown(interaction, 'QuickMath', LangKey)) return
        if (Playing.has(user.id)) {
            return interaction.editReply({
                embeds: [Err(vi
                    ? `<:SeiaMuted:1244890584276008970> ${user} Sensei đang có một ván chưa xong mà! Chơi xong ván đó rồi mở ván mới nhé.`
                    : `<:SeiaMuted:1244890584276008970> ${user} Sensei, you already have a game running! Please finish it before starting another one.`)]
            })
        }
        if (multi && Rooms.has(channel.id)) return interaction.editReply({ embeds: [RoomTaken()] })

        let room = false
        Playing.set(user.id, { multi, channel: channel.id })
        try {
            const setup = await SetupGame(interaction, LangKey, multi)
            if (!setup) return
            if (!multi) return await PlaySolo(interaction, LangKey, setup.difficulty)

            //Someone else may have opened one while this host was choosing (the setup card is V2: this edit too)
            if (Rooms.has(channel.id)) return void await interaction.editReply(V2({ embeds: [RoomTaken()] }))
            Rooms.add(channel.id)
            room = true
            //The answers of a single player game in the same channel aren't answers of this one
            await PlayRoom(interaction, LangKey, setup, (id) => {
                const p = Playing.get(id)
                return !!p && !p.multi && p.channel === channel.id
            })
        } catch (err) {
            //commandrun would write the error on the first message of the game, far up the channel: tell the player down here
            Log.Error('/quick-math stopped:', err)
            await channel.send({
                embeds: [Err(vi
                    ? `${user} Em xin lỗi Sensei... ván này em không chơi tiếp được nữa. Ván này không tính là thua đâu, Sensei cứ mở ván mới khi sẵn sàng nhé!`
                    : `${user} I'm so sorry, Sensei... I couldn't go on with this game. It doesn't count as a game over, so start a new one whenever you're ready!`)]
            }).catch(e => Log.Error('/quick-math: could not tell the player:', e.message))
        } finally {
            Playing.delete(user.id)
            if (room) Rooms.delete(channel.id)
        }
    }
}
