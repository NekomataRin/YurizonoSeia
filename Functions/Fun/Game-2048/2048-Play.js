const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SetCooldown } = require('../../../Utils/cooldown')
const { V2 } = require('../../../Utils/container')
const { NotYours } = require('../../../Utils/buttons')
const Clock = require('../../../Utils/clock')
const Log = require('../../../Utils/logger')
const { Track, Untrack, Writer, Persist } = require('../running-games')
const { Game2048Image } = require('../../Images/game-2048')
const { EditGame, GameEmbed, Num } = require('./2048-Setup')
const { SaveBest, ResultOf, WriteSave, FinishSave } = require('./2048-Saves')

/*
One running game of /game-2048 (v2.2.0): a picture of the board + the buttons.
- [Save] keeps the game for later, as long as there are moves left. [End] gives it up for good (pressed twice). No move left / the bomb /
  the clock = over. A game with a real clock can't be saved: leaving it ends it
- saved after every move, so a crash loses nothing; a new game without a single move saves nothing and leaves an older save alone
- real time (Blitz, True Time Bomb) = Discord's clock, from the moment the board was shown to the press of a button: a wrong clock of the
  phone, a slow drawing or a slow upload never costs time. Pressing while the board is still drawn counts from the press before
*/
const IDLE_MS = 180000, COOLDOWN_MS = 20000
// A press can arrive a bit later than it was made: this long after the end the game still waits for it
const LATE_MS = 1500
const BLANK = '1097172753985056859'

function Buttons(vi, Game, sure) {
    const Icon = (id, emoji, style = ButtonStyle.Secondary) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(style)
    const Arrow = (id, emoji) => Icon(id, emoji, ButtonStyle.Primary)
    return [
        new ActionRowBuilder().addComponents(Icon('blank1', BLANK).setDisabled(true), Arrow('up', '1086297338961739896'), Icon('undo', '1390076263951237240').setDisabled(!Game.canUndo)),
        new ActionRowBuilder().addComponents(Arrow('left', '1086297531379613767'), Arrow('down', '1086297356011585697'), Arrow('right', '1086297678624854077')),
        new ActionRowBuilder().addComponents(
            ...(Game.timed) ? [] : [Icon('save', '1416618251047272558', ButtonStyle.Success).setLabel(vi ? '| Lưu, chơi sau' : '| Save for later')],
            (sure)
                ? Icon('end', '911168125289005166', ButtonStyle.Danger).setLabel(vi ? '| Bấm lần nữa để kết thúc' : '| Press again to end it')
                : Icon('end', '911168125289005166').setLabel(vi ? '| Kết thúc ván' : '| End the game')
        )
    ]
}

/*
Lines above the board while it's played: the clocks as Discord timestamps (they count by themselves), and what a hidden board doesn't show:
only the number of the cell (1 - 16, from the top left), never its value (owner's rule). from = when the clocks go on
*/
function LiveLines(view, vi, from) {
    const Line = (v, e) => (vi) ? v : e, At = (ms) => `<t:${Math.round((from + ms) / 1000)}:R>`
    const Cell = (at) => Line(`**ô ${at}** (hàng ${Math.ceil(at / 4)}, cột ${(at - 1) % 4 + 1})`, `**cell ${at}** (row ${Math.ceil(at / 4)}, column ${(at - 1) % 4 + 1})`)
    const { clock, fuse, bomb, ice, bonus } = view, lines = []
    if (clock !== null) lines.push(`<a:LYG_Clock:1084322030331105370> **${Line('Hết giờ', 'Time is up')}** ${At(clock)}${(bonus) ? ` • **+${bonus}s**` : ''}`)
    if (bomb && !bomb.shown) lines.push(`<:momoishock:1230898036205682778> ${Line('Bom ở', 'Bomb in')} ${Cell(bomb.at)}${(fuse === null) ? Line(`, còn **${bomb.left} nước**`, `, **${bomb.left}** move${(bomb.left === 1) ? '' : 's'} left`) : ''}`)
    if (fuse !== null) lines.push(`<:hoshinooops:1230898513186000996> **${(bomb) ? Line('Bom nổ', 'It blows') : Line('Bom kế tiếp', 'Next bomb')}** ${At(fuse)}`)
    if (ice && !ice.shown) lines.push(`-# ${Line('Đang đóng băng:', 'Frozen:')} ${Cell(ice.at)}, ${Line(`còn ${ice.left} nước`, `${ice.left} move${(ice.left === 1) ? '' : 's'} left`)}`)
    return lines
}

// What Seia says at the end. kept = the game is saved and can go on
function EndText(vi, reason, { Game, kept, old, record }) {
    const Line = (v, e) => (vi) ? v : e
    const Result = Line(`**${Num(Game.points)}** điểm sau **${Num(Game.moveCount)}** nước, ô lớn nhất là **${Game.MaxTile()}**`, `**${Num(Game.points)}** points after **${Num(Game.moveCount)}** moves, biggest tile **${Game.MaxTile()}**`)
    if (Game.over && (kept || Game.moveCount)) return [
        {
            full: Line(`Hết nước đi rồi... Ván này Sensei được ${Result}.`, `No moves left... You got ${Result}.`),
            bomb: Line(`BÙM! Bom nổ mất rồi, gg Sensei... Ván này được ${Result}.`, `BOOM! The bomb went off, gg Sensei... You got ${Result}.`),
            time: Line(`Hết giờ rồi Sensei ơi! Ván này được ${Result}.`, `Time is up, Sensei! You got ${Result}.`)
        }[Game.lost] ?? ((reason === 'closed') ? Line(`Em bị tắt giữa chừng nên phải khép ván này lại. Sensei được ${Result}.`, `I'm being closed, so this game has to end here. You got ${Result}.`)
            : (reason === 'ended') ? Line(`Em khép ván này lại nha. Sensei được ${Result}.`, `This game ends here. You got ${Result}.`)
                : Line(`Lâu quá Sensei không bấm gì nên em khép ván này lại. Sensei được ${Result}.`, `You were away for a while, so this game ends here. You got ${Result}.`)),
        ...(record) ? [`<a:LYG_Star:1084085189174632538> **${Line('Kỷ lục mới!', 'New best score!')}** ${Line('Xem bảng xếp hạng bằng `/game-2048-top`', 'See the leaderboard with `/game-2048-top`')}`] : []
    ].join('\n')
    if (!kept) return Line('Sensei chưa đi nước nào nên em không lưu gì cả.', 'You didn\'t make a move, so I saved nothing.') + ((old) ? Line(' Ván đang lưu trước đó vẫn còn nguyên.', ' Your older saved game is still there.') : '')
    return [
        (reason === 'closed') ? Line('Em bị tắt giữa chừng, nhưng ván này em lưu lại rồi.', 'I\'m being closed, but I saved this game.')
            : (reason === 'save') ? Line('Em lưu ván này rồi nha, nghỉ tay xíu đi Sensei!', 'I saved this game. Take a break, Sensei!')
                : Line('Lâu quá Sensei không bấm gì nên em lưu ván lại rồi.', 'You were away for a while, so I saved the game.'),
        Line('Lần tới Sensei mở `/game-2048` rồi bấm **Chơi tiếp** nhé.', 'Next time, use `/game-2048` and press **Go on**.'),
        ...(record) ? [`<a:LYG_Star:1084085189174632538> ${Line('Điểm này đang là kỷ lục của Sensei đó, đi tiếp để nâng lên nhé!', 'This is your best score so far. Go on and raise it!')}`] : []
    ].join('\n')
}

// For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
const Feats = (Game) => ({ mode: Game.mode, mods: Game.mods, tile: Game.MaxTile(), score: Game.score, points: Game.points, lost: Game.lost, over: Game.over, undos: Game.undos, spentAt: Game.spentAt, defused: Game.defused, feats: Game.feats })

// Plays Game until it's saved / over, on `message` (the setup card). loaded = it was a saved game, old = a saved game with the same mods
// exists that this one replaces with its first move, best = best score of these mods (raw), Did = list the result goes in for the stamps
async function Play2048(interaction, vi, { Game, message, loaded, old, best = 0, Did = [] }) {
    const { user } = interaction, Who = { guildID: interaction.guild.id, userID: user.id }, Edit = EditGame(interaction, message)
    const Saver = Writer('Game 2048', (gameStats) => WriteSave(Who, gameStats))
    let touched = loaded, sure = false, drawn = true

    //The message with the newest board. No picture = the board as emojis
    const Payload = async (desc, { color, end = null, rows = [] } = {}) => {
        const view = Game.View(), Embed = GameEmbed(interaction, (typeof desc === 'function') ? desc(view) : desc, color, Game.mods, vi)
        try {
            const [File, Ref] = await Game2048Image({ view, best, end, vi })
            return V2({ embeds: [Embed], stacked: [Ref], files: [File], attachments: [], components: rows })
        } catch (err) {
            if (drawn) Log.Error('/game-2048: picture failed, emojis instead:', err)
            drawn = false
            const Told = [['bomb', vi ? 'Bom' : 'Bomb'], ['ice', vi ? 'Băng' : 'Ice']].filter(([key]) => view[key]?.shown).map(([key, name]) => ` ▸ ${name}: ${vi ? 'ô' : 'cell'} ${view[key].at}${(view[key].left) ? ` (${view[key].left})` : ''}`).join('')
            Embed.addFields({ name: `▸ ${vi ? 'Điểm' : 'Score'}: ${Num(Game.points)} ▸ ${vi ? 'Số nước' : 'Moves'}: ${Num(Game.moveCount)}${Told}`, value: Game.ToString() })
            return V2({ embeds: [Embed], files: [], attachments: [], components: rows })
        }
    }
    const Hint = (Game.timed)
        ? (vi ? '-# Ván này chạy theo giờ thật nên không lưu được, **Kết thúc ván** là dừng hẳn.' : '-# This game runs on real time and can\'t be saved, **End the game** stops it for good.')
        : (vi ? '-# **Lưu** để hôm khác chơi tiếp, **Kết thúc ván** là dừng hẳn.' : '-# **Save** to go on another day, **End the game** stops it for good.')
    //The clocks go on about when the message arrives
    const Board = () => Payload((view) => [...LiveLines(view, vi, Clock.Now() + 800), Hint].join('\n'), { rows: Buttons(vi, Game, sure) })

    /*
    Real time: `from` = Discord's time the clocks were last counted to. A press takes the time since then; a board that was just shown moves
    it on (the drawing is free). The timer is for what happens without a press: the time is up, the bomb blows, the next one lands
    */
    let from = null, timer = null
    const Pass = (to) => {
        const ms = to - from
        if (!(ms > 0)) return false
        from = to
        return Game.Tick(ms)
    }
    const Arm = () => {
        clearTimeout(timer)
        if (Game.timed && !Game.over && !collector?.ended) timer = setTimeout(OnTime, Math.max(from + Game.Until() - Clock.Now(), 0) + LATE_MS)
    }
    const OnTime = () => {
        //Armed again once the board is shown
        if (busy || Game.over || collector.ended) return
        Pass(from + Game.Until())
        if (Game.over) return collector.stop('lost')
        Show()
    }
    const Shown = (sent) => {
        if (!Game.timed) return
        from = Math.max(from ?? 0, sent?.editedTimestamp ?? Clock.Now())
        Arm()
    }

    /*
    One picture at a time. Moves are counted right when their button is pressed; while a picture is drawn or sent, further clicks are only
    answered and the newest board is shown after it: fast clicking never piles up, and no click waits longer than Discord's 3 seconds.
    Edit = EditGame in 2048-Setup.js
    */
    let busy = null, again = false, collector = null
    const Show = (i = null) => {
        if (busy) {
            again = true
            return void i?.deferUpdate().catch(() => {})
        }
        clearTimeout(timer)
        const Run = async () => {
            const payload = await Board()
            let sent = (i) ? await i.update({ ...payload, withResponse: true }).then(r => r?.resource?.message, () => Edit(payload)) : await Edit(payload)
            while (again) {
                again = false
                sent = await Edit(await Board())
            }
            Shown(sent)
        }
        busy = Run().catch(err => {
            Log.Warn('Game 2048: board not shown:', err.message)
            Shown(null)
        }).finally(() => { busy = null })
    }

    collector = message.createMessageComponentCollector({ time: IDLE_MS })
    collector.on('collect', (i) => {
        if (i.user.id !== user.id) return void NotYours(i)
        const Quiet = () => void i.deferUpdate().catch(() => {})
        if (collector.ended || Game.over) return Quiet()
        //The first board isn't there yet: a press on the setup card's buttons
        if (Game.timed && from === null) return Quiet()
        const landed = Game.timed && Pass(i.createdTimestamp)
        if (Game.over) {
            Quiet()
            return collector.stop('lost')
        }
        if (i.customId === 'save' && !Game.timed) {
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
        if (!moved && !sure && !asked && !landed) return Quiet()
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
        clearTimeout(timer)
        await busy
        clearTimeout(timer)
        //No clock can wait for tomorrow
        if (Game.timed && !Game.over) Game.ended = true
        const record = touched && Game.score > best, kept = touched && !Game.over
        if (Game.On('hidden')) Game.showOnce = true
        const payload = await Payload(EndText(vi, reason, { Game, kept, old, record }), { color: 'Grey', end: Game.lost ?? ((Game.ended) ? 'ended' : (kept) ? 'saved' : null) })
        //The result first, the database after
        await Edit(payload).catch(err => Log.Warn('Game 2048: result not shown:', err.message))
        if (!touched) return

        const Result = ResultOf(Game, Clock.Now()), Last = Game.Save()
        if (kept) Saver.Save(Last)
        else await Saver.Close()
        await Promise.all([
            Persist('Game 2048 best score', () => (kept) ? SaveBest(Who, Result) : FinishSave(Who, Last, Result)),
            (reason === 'closed') ? Saver.Idle() : SetCooldown(user.id, 'Game2048', Clock.Now() + COOLDOWN_MS).catch(() => {})
        ])
        Did.push(Feats(Game))
    }).finally(() => Untrack(Key))
    Track(Key, async () => {
        collector.stop('closed')
        await Done
    })
    Show()
    await Done
}

module.exports = { Play2048, Feats, LiveLines, EndText }
