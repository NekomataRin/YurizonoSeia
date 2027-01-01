const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const Clock = require('../../Utils/clock')
const { Persist } = require('../../Functions/Fun/running-games')
const { Game2048 } = require('../../Functions/Fun/Game-2048/Game-2048')
const { Mods, KeyOf, ModsOf } = require('../../Functions/Fun/Game-2048/2048-Mods')
const { LoadSaves, BestOf, ResultOf, FinishSave, RewardOf } = require('../../Functions/Fun/Game-2048/2048-Saves')
const { Setup2048, GameEmbed } = require('../../Functions/Fun/Game-2048/2048-Setup')
const { Play2048, Feats } = require('../../Functions/Fun/Game-2048/2048-Play')

// People setting up or playing a game: one at a time per server (they'd write over the same save). 'guild-user' -> link of the message
const Playing = new Map()

module.exports = {
    data: new SlashCommandBuilder()
        .setName('game-2048')
        .setDescription('Play 2048, with mods if you like. Save your games and go on whenever you want')
        .setDescriptionLocalizations({ vi: 'Chơi 2048, có mod để ghép vào. Lưu ván lại rồi chơi tiếp lúc nào cũng được' })
        .addStringOption(option => option.setName('mod')
            .setDescription('The mod picked first in the setup, you can add more there - Default: none')
            .setDescriptionLocalizations({ vi: 'Mod được chọn sẵn trong bảng thiết lập, vào đó thêm được nữa - Mặc định: không' })
            //One choice per mod of 2048-Mods.js: "[Hidden]", in Vietnamese "[Hidden] Bàn cờ ẩn"
            .addChoices(...Object.entries(Mods).map(([value, m]) => ({ name: `[${m.name}]`, value, name_localizations: { vi: `[${m.name}] ${m.nameVi}` } })))
            .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'Game2048', LangKey)) return

        const Key = `${interaction.guild.id}-${interaction.user.id}`
        if (Playing.has(Key)) {
            const Link = Playing.get(Key)
            return interaction.editReply({
                embeds: [GameEmbed(interaction, vi
                    ? `<:SeiaMuted:1244890584276008970> Sensei đang có một ván mở sẵn rồi mà! ${(Link) ? `Nó ở đây nè: ${Link}` : 'Sensei xem lại bảng thiết lập nhé.'}\n-# Lưu hoặc kết thúc ván đó là mở được ở đây.`
                    : `<:SeiaMuted:1244890584276008970> You already have a game open, Sensei! ${(Link) ? `Here it is: ${Link}` : 'Please look at its setup card.'}\n-# Save or end it there to open one here.`, 'Red')]
            })
        }
        Playing.set(Key, '')
        try {
            const Who = { guildID: interaction.guild.id, userID: interaction.user.id }, { Saves, unknown } = await LoadSaves(Who), Best = await BestOf(Who)
            //For the stamps (/stamp-book): every game that ends here
            const Did = []
            interaction.Did = { Game2048: Did }

            const Choice = await Setup2048(interaction, vi, {
                Saves, unknown, Best, mods: ModsOf(interaction.options.getString('mod') ?? 'default') ?? [],
                //A saved game given up in the setup
                Drop: (Game) => {
                    Game.ended = true
                    Did.push(Feats(Game))
                    //Only when Seia was killed during its last session: else everything was counted then
                    const Reward = RewardOf(Game, { guild: interaction.guild, user: interaction.user, member: interaction.member, channel: interaction.channel, Key: `${interaction.id}-${Game.mode}`, at: Clock.Now() })
                    Persist('Game 2048 EXP', Reward)
                    const Stats = Game.Save(), Result = ResultOf(Game, Clock.Now())
                    Persist('Game 2048 saved game ended', () => FinishSave(Who, Stats, Result))
                }
            })
            if (!Choice) return
            Playing.set(Key, Choice.message.url)
            const Game = Choice.Game ?? new Game2048(KeyOf(Choice.mods)).CreateGame()
            //The command ends with the game: its stamps are looked at after it
            await Play2048(interaction, vi, {
                Game, message: Choice.message, loaded: !!Choice.Game, old: !Choice.Game && Saves.some(s => s.Game.mode === Game.mode && !s.Game.ended), best: Best[Game.mode], Did
            })
        } finally {
            Playing.delete(Key)
        }
    }
}
