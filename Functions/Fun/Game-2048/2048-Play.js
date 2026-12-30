const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SetCooldown } = require('../../../Utils/cooldown')
const { V2 } = require('../../../Utils/container')
const { NotYours } = require('../../../Utils/buttons')
const Clock = require('../../../Utils/clock')
const Log = require('../../../Utils/logger')
const Game2048Db = require('../../../Database/Fun/game-2048')
const Game2048Best = require('../../../Database/Fun/game-2048-best')
const { Track, Untrack, Writer, Persist } = require('../running-games')
const { Game2048Image } = require('../../Images/game-2048')
const { GameEmbed, Num } = require('./2048-Setup')

/*
One running game of /game-2048 (v2.2.0): a picture of the board + the buttons.
- [Save] keeps the game for later, as long as there are moves left. [End] gives it up for good (pressed twice). No move left = over
- saved after every move, so a crash loses nothing; a new game without a single move saves nothing and leaves an older save alone
*/
const IDLE_MS = 180000, COOLDOWN_MS = 20000
const BLANK = '1097172753985056859'

function Buttons(vi, Undo, sure) {
    const Icon = (id, emoji, style = ButtonStyle.Secondary) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(style)
    const Arrow = (id, emoji) => Icon(id, emoji, ButtonStyle.Primary)
    return [
        new ActionRowBuilder().addComponents(Icon('blank1', BLANK).setDisabled(true), Arrow('up', '1086297338961739896'), Icon('undo', '1390076263951237240').setDisabled(!Undo)),
        new ActionRowBuilder().addComponents(Arrow('left', '1086297531379613767'), Arrow('down', '1086297356011585697'), Arrow('right', '1086297678624854077')),
        new ActionRowBuilder().addComponents(
            Icon('save', '1416618251047272558', ButtonStyle.Success).setLabel(vi ? '| Lưu, chơi sau' : '| Save for later'),
            (sure)
                ? Icon('end', '911168125289005166', ButtonStyle.Danger).setLabel(vi ? '| Bấm lần nữa để kết thúc' : '| Press again to end it')
                : Icon('end', '911168125289005166').setLabel(vi ? '| Kết thúc ván' : '| End the game')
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

// What Seia says at the end. kept = the game is saved and can go on, old = an older save is still there
function EndText(vi, reason, { Game, kept, old, record }) {
    const Line = (v, e) => (vi) ? v : e
    const Result = Line(`**${Num(Game.score)}** điểm sau **${Num(Game.moveCount)}** nước, ô lớn nhất là **${Game.MaxTile()}**`, `**${Num(Game.score)}** points after **${Num(Game.moveCount)}** moves, biggest tile **${Game.MaxTile()}**`)
    const Resume = Line('Lần tới Sensei mở `/game-2048` rồi bấm **Chơi tiếp** nhé.', 'Next time, use `/game-2048` and press **Go on**.')
    if (Game.over && (kept || Game.moveCount)) return [
        (Game.lost) ? Line(`Hết nước đi rồi... Ván này Sensei được ${Result}.`, `No moves left... You got ${Result}.`) : Line(`Em khép ván này lại nha. Sensei được ${Result}.`, `This game ends here. You got ${Result}.`),
        ...(record) ? [`<a:LYG_Star:1084085189174632538> **${Line('Kỷ lục mới!', 'New best score!')}** ${Line('Xem bảng xếp hạng bằng `/game-2048-top`', 'See the leaderboard with `/game-2048-top`')}`] : []
    ].join('\n')
    if (!kept) return Line('Sensei chưa đi nước nào nên em không lưu gì cả.', 'You didn\'t make a move, so I saved nothing.') + ((old) ? Line(' Ván đang lưu trước đó vẫn còn nguyên.', ' Your older saved game is still there.') : '')
    return [
        (reason === 'closed') ? Line('Em bị tắt giữa chừng, nhưng ván này em lưu lại rồi.', 'I\'m being closed, but I saved this game.')
            : (reason === 'save') ? Line('Em lưu ván này rồi nha, nghỉ tay xíu đi Sensei!', 'I saved this game. Take a break, Sensei!')
                : Line('Lâu quá Sensei không bấm gì nên em lưu ván lại rồi.', 'You were away for a while, so I saved the game.'),
        Resume,
        ...(record) ? [`<a:LYG_Star:1084085189174632538> ${Line('Điểm này đang là kỷ lục của Sensei đó, đi tiếp để nâng lên nhé!', 'This is your best score so far. Go on and raise it!')}`] : []
    ].join('\n')
}

// Plays Game until it's saved / over. loaded = it was a saved game, old = another saved game exists that this one replaces with its first
// move, best = best score of the mode, OnMessage(message) = the message of the game
async function Play2048(interaction, vi, { Game, loaded, old, best = 0, OnMessage }) {
    const { user } = interaction, DbFilter = { guildID: interaction.guild.id, userID: user.id }
    const Saver = Writer('Game 2048', (gameStats) => Game2048Db.updateOne(DbFilter, { $set: { gameStats } }, { upsert: true }))
    let touched = loaded, sure = false, drawn = true

    //The message with the newest board. No picture = the board as emojis
    const Payload = async (desc, { color, end = null, rows = [] } = {}) => {
        const Embed = GameEmbed(interaction, desc, color, Game.mode, vi)
        try {
            const [File, Ref] = await Game2048Image({ view: Game.View(), best, end, vi })
            return V2({ embeds: [Embed], stacked: [Ref], files: [File], attachments: [], components: rows })
        } catch (err) {
            if (drawn) Log.Error('/game-2048: picture failed, emojis instead:', err)
            drawn = false
            Embed.addFields({ name: `▸ ${vi ? 'Điểm' : 'Score'}: ${Num(Game.score)} ▸ ${vi ? 'Số nước' : 'Moves'}: ${Num(Game.moveCount)}`, value: Game.ToString() })
            return V2({ embeds: [Embed], files: [], attachments: [], components: rows })
        }
    }
    const Hint = vi ? '-# **Lưu** để hôm khác chơi tiếp, **Kết thúc ván** là dừng hẳn.' : '-# **Save** to go on another day, **End the game** stops it for good.'
    const Board = () => Payload(Hint, { rows: Buttons(vi, Game.View().undo, sure) })

    const message = await interaction.editReply(await Board())
    OnMessage?.(message)
    //The token of the command only lasts 15 minutes, long games edit the message itself
    let direct = false
    const Edit = async (payload) => {
        if (!direct) {
            try {
                return await interaction.editReply(payload)
            } catch {
                direct = true
            }
        }
        return message.edit(payload)
    }

    /*
    One picture at a time. Moves are counted right when their button is pressed; while a picture is drawn or sent, further clicks are only
    answered and the newest board is shown after it: fast clicking never piles up, and no click waits longer than Discord's 3 seconds
    */
    let busy = null, again = false
    const Show = (i) => {
        if (busy) {
            again = true
            return void i.deferUpdate().catch(() => {})
        }
        const Run = async () => {
            const payload = await Board()
            await i.update(payload).catch(() => Edit(payload))
            while (again) {
                again = false
                await Edit(await Board())
            }
        }
        busy = Run().catch(err => Log.Warn('Game 2048: board not shown:', err.message)).finally(() => { busy = null })
    }

    const collector = message.createMessageComponentCollector({ time: IDLE_MS })
    collector.on('collect', (i) => {
        if (i.user.id !== user.id) return void NotYours(i)
        const Quiet = () => void i.deferUpdate().catch(() => {})
        if (collector.ended || Game.over) return Quiet()
        if (i.customId === 'save') {
            Quiet()
            return collector.stop('save')
        }
        if (i.customId === 'end' && sure) {
            Quiet()
            Game.ended = true
            return collector.stop('ended')
        }

        const moved = (i.customId === 'end') ? false : (i.customId === 'undo') ? Game.Undo() : Game.Move(i.customId), asked = sure
        sure = (i.customId === 'end')
        //Nothing moved and no question to show or take back
        if (!moved && !sure && !asked) return Quiet()
        collector.resetTimer()
        if (moved) {
            touched = true
            //In the background: a slow database doesn't make the buttons wait
            Saver.Save(Game.Save())
        }
        //The last board comes with the result
        if (Game.lost) {
            Quiet()
            return collector.stop('lost')
        }
        Show(i)
    })

    //Seia is being closed: the game stops like with [Save]
    const Key = interaction.id
    const Done = new Promise(resolve => collector.once('end', (_, reason) => resolve(reason))).then(async (reason) => {
        await busy
        const record = Game.score > best, kept = touched && !Game.over
        if (Game.settings.hidden) Game.showOnce = true
        const payload = await Payload(EndText(vi, reason, { Game, kept, old, record: record && touched }), { color: 'Grey', end: (Game.lost) ? 'lost' : (Game.ended) ? 'ended' : (kept) ? 'saved' : null })
        //The result first, the database after
        await Edit(payload).catch(() => {})
        if (!touched) return

        Saver.Save(Game.Save())
        const Result = { mode: Game.mode, score: Game.score, tile: Game.MaxTile(), moves: Game.moveCount, date: Clock.Now() }
        await Promise.all([
            Persist('Game 2048 best score', () => SaveBest(DbFilter, Result)),
            (reason === 'closed') ? Saver.Idle() : SetCooldown(user.id, 'Game2048', Clock.Now() + COOLDOWN_MS).catch(() => {})
        ])
        //For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
        interaction.Did = { Game2048: { mode: Game.mode, tile: Result.tile, score: Game.score, lost: Game.lost, over: Game.over, undos: Game.undos, reachedAt: Game.reachedAt } }
    }).finally(() => Untrack(Key))
    Track(Key, async () => {
        collector.stop('closed')
        await Done
    })
    await Done
}

module.exports = { Play2048, SaveBest }
