const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const wait = require('node:timers/promises').setTimeout

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown, SetCooldown } = require('../../Utils/cooldown')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { Game2048, Game2048_Modes } = require('../../Functions/Fun/Game-2048/Game-2048')
const Game2048Db = require('../../Database/Fun/game-2048')
const Game2048Best = require('../../Database/Fun/game-2048-best')
const { Track, Untrack, Writer, Persist } = require('../../Functions/Fun/running-games')
const { V2 } = require('../../Utils/container')

const BLANK = '1097172753985056859'

function createDefaultMenu(noSaved = true, vi = false) {
    return [
        new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('new-game').setLabel(vi ? '[Ván mới]' : '[New Game]').setEmoji('1254109761125875802').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('load-game').setLabel(vi ? '[Chơi tiếp]' : '[Load Game]').setEmoji('1254109782592327783').setStyle(ButtonStyle.Secondary).setDisabled(noSaved)
        )
    ]
}

// 3x5 arrow pad, the empty spots are disabled blank buttons
function createGameButtons(UndoUsed = true) {
    const Blank = (n) => new ButtonBuilder().setCustomId(`blank${n}`).setEmoji(BLANK).setStyle(ButtonStyle.Secondary).setDisabled(true)
    const Arrow = (id, emoji) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(ButtonStyle.Primary)
    return [
        new ActionRowBuilder().addComponents(Blank(1), Blank(2), Arrow('up', '1086297338961739896'), Blank(3), Blank(4)),
        new ActionRowBuilder().addComponents(Blank(5), Arrow('left', '1086297531379613767'), Arrow('down', '1086297356011585697'), Arrow('right', '1086297678624854077'), Blank(6)),
        new ActionRowBuilder().addComponents(
            Blank(7),
            new ButtonBuilder().setCustomId('undo').setEmoji('1390076263951237240').setStyle(ButtonStyle.Secondary).setDisabled(UndoUsed),
            Blank(8),
            new ButtonBuilder().setCustomId('quit').setEmoji('<a:LYG_Declined:911168125289005166>').setStyle(ButtonStyle.Secondary),
            Blank(9)
        )
    ]
}

// Best game of a mode (for /game-2048-top). true = new best score. Safe to run twice with the same game
async function SaveBest({ guildID, userID }, { mode, score, tile, moves, date }) {
    if (!(score > 0)) return false
    const filter = { guildID, userID, mode }
    const best = await Game2048Best.findOne(filter).lean()
    if (best && best.score >= score) return false
    await Game2048Best.updateOne(filter, { $set: { score, tile, moves, date } }, { upsert: true })
    return true
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('game-2048')
        .setDescription('Play 2048 with various modes (your game is saved when you stop)')
        .setDescriptionLocalizations({ vi: 'Chơi 2048 với một vài chế độ (dừng giữa chừng thì ván được lưu lại)' })
        .addStringOption(option => option.setName('game-key')
            .setDescription('The game mode you wanted to play - Default: default')
            .setDescriptionLocalizations({ vi: 'Chế độ game mà bạn muốn chơi - Mặc định: default' })
            //One choice per mode of 2048-Modes.js: "[Hidden]", in Vietnamese "[Hidden] Bàn cờ ẩn"
            .addChoices(...Object.entries(Game2048_Modes).map(([value, m]) => ({ name: `[${m.name}]`, value, name_localizations: { vi: `[${m.name}] ${m.nameVi}` } })))
            .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()
        const cdtime = 20000

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (await OnCooldown(interaction, 'Game2048', LangKey)) return

        //Saved game = a game that isn't lost yet
        const DbFilter = { guildID: interaction.guild.id, userID: interaction.user.id }
        const GameData = await Game2048Db.findOne(DbFilter).lean()
        const Saved = (GameData?.gameStats?.lost === false) ? GameData.gameStats : null
        //Seia may have been closed before that game could end: its score counts now, [New Game] writes over the save
        if (GameData?.gameStats?.board?.current?.length) {
            const { mode, scores, board, moveCount, timestamp } = GameData.gameStats
            await SaveBest(DbFilter, { mode, score: scores?.current, tile: Math.max(...board.current.flat()), moves: moveCount, date: Number(timestamp) })
                .catch(err => Log.Error('Game 2048 - cannot save best:', err))
        }
        const SavedTime = (Saved) ? `<t:${Math.floor(Saved.timestamp / 1000)}> | <t:${Math.floor(Saved.timestamp / 1000)}:R>` : ''

        const MenuEmbed = SeiaEmbed(interaction, 'Grey')
            .setTitle('**2048 Game - Menu**')
            .setDescription((Saved)
                ? (vi
                    ? `Chào mừng trở lại, ${interaction.user}! Bạn có muốn chơi tiếp ván đang lưu không?\n> **Chế độ:** \`${Saved.mode}\`\n▸ **Điểm:** \`${Saved.scores?.current}\` ▸ **Số bước:** \`${Saved.moveCount}\`\n> Lưu lúc: ${SavedTime}`
                    : `Welcome back, ${interaction.user}! Would you like to Load The Current Game?\n> **Mode:** \`${Saved.mode}\`\n▸ **Score:** \`${Saved.scores?.current}\` ▸ **Moves:** \`${Saved.moveCount}\`\n> Saved Date: ${SavedTime}`)
                : (vi ? `Chào mừng ${interaction.user} đến với game 2048, bấm nút bên dưới để bắt đầu nhé!` : `Welcome ${interaction.user} to 2048 game, please select button below to Start The Game!`))

        //Components V2 box: buttons inside it, every later edit of this message is V2 too
        const Menu = await interaction.editReply(V2({ embeds: [MenuEmbed], components: createDefaultMenu(!Saved, vi) }))
        const choice = await Menu.awaitMessageComponent({ filter: i => i.user.id === interaction.user.id, time: 30000 }).catch(() => null)
        if (!choice) return interaction.editReply(V2({ embeds: [MenuEmbed] }))

        //New game (mode from the option) or the saved one
        const Load = (choice.customId === 'load-game' && Saved)
        const gameKey = (Load) ? Saved.mode : (interaction.options.getString('game-key') || 'default')
        const Game = new Game2048(gameKey)
        if (Load) Game.Load(Saved)
        else Game.CreateGame()
        const Modeinfo = Game.settings
        const ModeDesc = (vi) ? (Game2048_Modes[gameKey]?.descVi || Modeinfo.desc) : Modeinfo.desc

        await choice.update(V2({
            embeds: [SeiaEmbed(interaction)
                .setTitle(`**Game 2048** (Mode: \`${Modeinfo.name}\`)`)
                .setDescription(vi
                    ? `Dùng các **nút mũi tên** để **di chuyển**, <:undo:1390076263951237240> để **Undo**, và **<a:LYG_Declined:911168125289005166>** để thoát\n${ModeDesc}`
                    : `Please use the **Arrow Buttons** to **Move**, <:undo:1390076263951237240> to **Undo**, and **<a:LYG_Declined:911168125289005166>** to quit\n${ModeDesc}`)]
        }))
        await wait(5000)

        const Controls = vi ? 'Dùng mũi tên để di chuyển, <:undo:1390076263951237240> để Undo, <a:LYG_Declined:911168125289005166> để thoát.' : 'Use arrows to move, <:undo:1390076263951237240> to Undo, <a:LYG_Declined:911168125289005166> to Quit.'
        const BoardEmbed = (color = 'Yellow', desc = Controls) => SeiaEmbed(interaction, color)
            .setTitle(`**Game 2048** (Mode: \`${Modeinfo.name}\`)`)
            .setDescription(desc)
            .addFields({
                name: `► **${vi ? 'Điểm' : 'Score'}:** \`${Game.score}\` ► **${vi ? 'Số bước' : 'Moves'}:** \`${Game.moveCount}\``,
                value: Game.ToString()
            })
        const Saver = Writer('Game 2048', (gameStats) => Game2048Db.updateOne(DbFilter, { $set: { gameStats } }, { upsert: true }))

        const InputMessage = await interaction.editReply(V2({ embeds: [BoardEmbed()], components: createGameButtons(true) }))
        const collector = InputMessage.createMessageComponentCollector({
            filter: i => i.user.id === interaction.user.id,
            time: 180000
        })

        //Clicks are handled one by one, so fast clicking can't mix up the board
        let queue = Promise.resolve()
        collector.on('collect', (i) => {
            queue = queue.then(async () => {
                if (collector.ended) return i.deferUpdate().catch(() => {})
                if (i.customId === 'quit') {
                    await i.deferUpdate().catch(() => {})
                    return collector.stop('quit')
                }

                const moved = (i.customId === 'undo') ? Game.Undo() : Game.Move(i.customId)
                if (!moved) return i.deferUpdate().catch(() => {})

                collector.resetTimer()
                //Saved in the background: a refused edit doesn't lose the move, a slow database doesn't make the buttons wait
                Saver.Save(Game.Save())
                const Board = V2({ embeds: [BoardEmbed()], components: createGameButtons(Game.undoUsed) })
                await i.update(Board).catch(() => InputMessage.edit(Board)).catch(err => Log.Error('Game 2048: edit refused:', err))
                if (Game.lost) collector.stop('lose')
            }).catch(err => Log.Error('Game 2048:', err))
        })

        //Seia is being closed: the game stops like with the quit button (it's saved after each move, [Load Game] goes on)
        const Key = interaction.id
        let Finished
        const Done = new Promise(resolve => { Finished = resolve })
        Track(Key, async () => {
            collector.stop('closed')
            await Done
        })

        collector.on('end', async (_, reason) => {
            await queue

            let reasonText
            switch (reason) {
                case 'quit': {
                    if (Modeinfo.hidden) Game.showOnce = true
                    reasonText = vi ? 'Đã lưu ván! Đây là bàn cờ trước khi bạn rời đi.\n> Bạn đã tự thoát game.' : 'Game Saved! Here is the saved board before you left.\n> You manually quit the game.'
                    break
                }
                case 'lose': {
                    reasonText = vi ? 'Trò chơi kết thúc! Đây là kết quả ván của bạn\n> Hết nước đi rồi!' : 'Game Over! Here is your result of the game\n> No more valid moves!'
                    break
                }
                case 'closed': {
                    if (Modeinfo.hidden) Game.showOnce = true
                    reasonText = vi ? 'Đã lưu ván! Em bị tắt giữa chừng nên ván dừng ở đây.\n> Khi em quay lại, bạn mở `/game-2048` rồi bấm **[Chơi tiếp]** nhé.' : 'Game Saved! I\'m being closed, so the game stops here.\n> When I\'m back, use `/game-2048` and press **[Load Game]**.'
                    break
                }
                default: {
                    if (Modeinfo.hidden) Game.showOnce = true
                    reasonText = vi ? 'Đã lưu ván! Đây là bàn cờ trước khi bạn rời đi.\n> Bạn đã không bấm gì quá lâu.' : 'Game Saved! Here is the saved board before you left.\n> You took too long to respond.'
                }
            }

            //The result first, the database after. The interaction token only lasts 15 minutes, long games edit the message directly
            const GameOver = async (Note = '') => {
                const payload = V2({ embeds: [BoardEmbed('Grey', reasonText + Note)] })
                await interaction.editReply(payload).catch(() => InputMessage.edit(payload)).catch(() => {})
            }
            await GameOver()
            Saver.Save(Game.Save())
            const Result = { mode: Game.mode, score: Game.score, tile: Game.MaxTile(), moves: Game.moveCount, date: Clock.Now() }
            const [saved] = await Promise.all([
                Persist('Game 2048 best score', () => SaveBest(DbFilter, Result)),
                (reason === 'closed') ? Saver.Idle() : null,
                (reason === 'closed') ? null : SetCooldown(interaction.user.id, 'Game2048', Clock.Now() + cdtime).catch(() => {})
            ])
            if (saved?.value) await GameOver(vi ? '\n> <a:LYG_Star:1084085189174632538> **Kỷ lục mới!** Xem bảng xếp hạng bằng `/game-2048-top`' : '\n> <a:LYG_Star:1084085189174632538> **New best score!** See the leaderboard with `/game-2048-top`')
            Untrack(Key)
            //For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
            interaction.Did = { Game2048: { mode: Game.mode, tile: Game.MaxTile(), score: Game.score, lost: Game.lost, undos: Game.undos, reachedAt: Game.reachedAt } }
            Finished()
        })
        //The command ends with the game: its stamps (/stamp-book) are looked at after it
        await Done
    }
}
