const { SlashCommandBuilder } = require('discord.js')

const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')
const Log = require('../../Utils/logger')
const { Game2048, Game2048_Modes } = require('../../Functions/Fun/Game-2048/Game-2048')
const { Setup2048, GameEmbed } = require('../../Functions/Fun/Game-2048/2048-Setup')
const { Play2048, SaveBest } = require('../../Functions/Fun/Game-2048/2048-Play')
const Game2048Db = require('../../Database/Fun/game-2048')
const Game2048Best = require('../../Database/Fun/game-2048-best')

// People setting up or playing a game: one at a time per server (they'd write over the same save). 'guild-user' -> link of the message
const Playing = new Map()

module.exports = {
    data: new SlashCommandBuilder()
        .setName('game-2048')
        .setDescription('Play 2048 in 4 modes, save your game and go on whenever you like')
        .setDescriptionLocalizations({ vi: 'Chơi 2048 với 4 chế độ, lưu ván lại rồi chơi tiếp lúc nào cũng được' })
        .addStringOption(option => option.setName('game-key')
            .setDescription('The mode picked first in the setup - Default: default')
            .setDescriptionLocalizations({ vi: 'Chế độ được chọn sẵn trong bảng thiết lập - Mặc định: default' })
            //One choice per mode of 2048-Modes.js: "[Hidden]", in Vietnamese "[Hidden] Bàn cờ ẩn"
            .addChoices(...Object.entries(Game2048_Modes).map(([value, m]) => ({ name: `[${m.name}]`, value, name_localizations: { vi: `[${m.name}] ${m.nameVi}` } })))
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
                    ? `<:SeiaMuted:1244890584276008970> Sensei đang có một ván mở sẵn rồi mà! ${(Link) ? `Nó ở đây nè: ${Link}` : 'Sensei xem lại bảng thiết lập nhé.'}\n-# Bấm **Lưu** ở ván đó là mở được ở đây.`
                    : `<:SeiaMuted:1244890584276008970> You already have a game open, Sensei! ${(Link) ? `Here it is: ${Link}` : 'Please look at its setup card.'}\n-# Press **Save** there to open it here.`, 'Red')]
            })
        }
        Playing.set(Key, '')
        try {
            //Saved game = a game with moves left that wasn't ended by the player
            const DbFilter = { guildID: interaction.guild.id, userID: interaction.user.id }
            const Stats = (await Game2048Db.findOne(DbFilter).lean())?.gameStats, Saved = (Stats?.lost === false && !Stats.ended) ? Stats : null
            //Seia may have been closed before that game could stop: its score counts now, a new game writes over the save
            if (Stats?.board?.current?.length) {
                await SaveBest(DbFilter, { mode: Stats.mode, score: Stats.scores?.current, tile: Math.max(...Stats.board.current.flat()), moves: Stats.moveCount, date: Number(Stats.timestamp) })
                    .catch(err => Log.Error('Game 2048 - cannot save best:', err))
            }
            const Best = Object.fromEntries((await Game2048Best.find(DbFilter).select('-_id mode score').lean()).map(d => [d.mode, d.score]))

            const Choice = await Setup2048(interaction, vi, { Saved, Best, mode: interaction.options.getString('game-key') || 'default' })
            if (!Choice) return
            const Game = new Game2048(Choice.mode)
            if (Choice.load) Game.Load(Saved)
            else Game.CreateGame()
            //The command ends with the game: its stamps (/stamp-book) are looked at after it
            await Play2048(interaction, vi, {
                Game, loaded: Choice.load, old: !!Saved && !Choice.load, best: Best[Choice.mode],
                OnMessage: (message) => Playing.set(Key, message.url)
            })
        } finally {
            Playing.delete(Key)
        }
    }
}
