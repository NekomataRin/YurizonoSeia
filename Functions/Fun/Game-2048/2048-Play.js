const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SetCooldown } = require('../../../Utils/cooldown')
const { V2 } = require('../../../Utils/container')
const { NotYours, Answered, Put, TooLate, EditMessage } = require('../../../Utils/buttons')
const Game2048Db = require('../../../Database/Fun/game-2048')
const Game2048Best = require('../../../Database/Fun/game-2048-best')
const wait = require('node:timers/promises').setTimeout
const Clock = require('../../../Utils/clock')
const Log = require('../../../Utils/logger')
const { NEVER, StartGame, Writer, Persist } = require('../running-games')
const { Game2048Image } = require('../../Images/game-2048')
const { GameEmbed, Num } = require('./2048-Setup')
const { SaveBest, ResultOf, FilterOf, WriteSave, FinishSave, RewardOf } = require('./2048-Saves')
const { ExpLine } = require('../../Ranking/game-exp')
const { ModsOf, IsEasy } = require('./2048-Mods')
const { Game2048 } = require('./Game-2048')

/*
One running game of /game-2048 (v2.2.0): a picture of the board + the buttons.
- [Save] keeps the game for later, as long as there are moves left. [End] gives it up for good (pressed twice). No move left / the bomb /
  the clock = over. A game with a real clock can't be saved: leaving it ends it
- saved after every move, so a crash loses nothing; a new game without a single move saves nothing and leaves an older save alone
- a press is answered at once, the board is drawn after that (Utils/buttons.js)
- killed in the middle (Android, battery): the next start closes the board that was left behind (Settle2048), else its buttons stay dead
- real time (Blitz, Time Bomb) = Discord's clock, from the moment the board was shown to the press of a button: a wrong clock of the
  phone, a slow drawing or a slow upload never costs time. Pressing while the board is still drawn counts from the press before
*/
const IDLE_MS = 180000, COOLDOWN_MS = 20000
// A press can arrive a bit later than it was made: this long after the end the game still waits for it
const LATE_MS = 1500
// The last board waits this long for the EXP of the game, then it is shown without it
const EXP_MS = 1500
const BLANK = '1097172753985056859', ARROWS = { up: '1086297338961739896', left: '1086297531379613767', down: '1086297356011585697', right: '1086297678624854077' }

function Buttons(vi, Game, sure) {
    const Icon = (id, emoji, style = ButtonStyle.Secondary) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(style)
    //Crossed Wires: another arrow may stand in that place. The custom ID = where the arrow points, so a press on an older board still does what was seen
    const Arrow = (place) => { const way = Game.now.keys?.[place] ?? place; return Icon(way, ARROWS[way], ButtonStyle.Primary) }
    return [
        new ActionRowBuilder().addComponents(Icon('blank1', BLANK).setDisabled(true), Arrow('up'), Icon('undo', '1390076263951237240').setDisabled(!Game.canUndo)),
        new ActionRowBuilder().addComponents(Arrow('left'), Arrow('down'), Arrow('right')),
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
    const { clock, fuse, bombs, ice, bonus, defused, mixed, limit, saved, swept, rescues } = view, lines = [], unseen = bombs.filter(b => !b.shown)
    if (clock !== null) lines.push(`<a:LYG_Clock:1084322030331105370> **${Line('Hết giờ', 'Time is up')}** ${At(clock)}${(bonus) ? ` • **+${bonus}s**` : ''}`)
    if (limit) {
        const { goal, left, raised } = limit, Moves = Line(`**${left} nước**`, `**${left}** move${(left === 1) ? '' : 's'}`)
        lines.push((raised) ? `<a:LYG_Star:1084085189174632538> **${Line(`Kịp ô ${goal / 2} rồi!`, `Tile ${goal / 2}, in time!`)}** ${Line(`Mốc kế tiếp là **ô ${goal}**, còn ${Moves}`, `Next is **tile ${goal}**, ${Moves} left`)}`
            : (left <= 10) ? `<:momoishock:1230898036205682778> **${Line('Sắp hết lượt!', 'Almost out of moves!')}** ${Line(`Chỉ còn ${Moves} để ra **ô ${goal}**`, `${Moves} left for **tile ${goal}**`)}`
                : `<:SeiaPeek:1244890461592621147> ${Line(`Còn ${Moves} để ra **ô ${goal}**`, `${Moves} left for **tile ${goal}**`)}`)
    }
    if (saved) lines.push(`<a:LYG_Star:1084085189174632538> **${Line('Cứu nguy!', 'Second wind!')}** ${(saved === 'bomb') ? Line('Em ném quả bom đi kịp rồi', 'I threw the bomb away just in time') : Line('Em dọn mấy ô nhỏ nhất đi rồi', 'I cleared the smallest tiles away')}, ${(rescues) ? Line(`còn **${rescues}** lần nữa`, `**${rescues}** more to go`) : Line('hết lượt cứu rồi đó', 'that was the last one')}`)
    if (swept) lines.push(`<:SeiaPeek:1244890461592621147> ${Line('Chổi vừa quét mất một ô nhỏ', 'The broom swept a small tile away')}`)
    if (mixed) lines.push(`<:momoishock:1230898036205682778> **${Line('Mấy nút mũi tên vừa đổi chỗ!', 'The arrow buttons just traded places!')}** ${Line('Nhìn kỹ rồi hãy bấm nha.', 'Look before you press.')}`)
    if (unseen.length) lines.push(`<:momoishock:1230898036205682778> ${unseen.map(b => `${Line('Bom ở', 'Bomb in')} ${Cell(b.at)}${(fuse === null) ? Line(`, còn **${b.left} nước**`, `, **${b.left}** move${(b.left === 1) ? '' : 's'} left`) : ''}`).join(' | ')}`)
    //A bomb is gone with its tile: without this line it seemed to vanish by itself (bug report, v2.6.0)
    if (defused) lines.push(`<:MomoiNi:1260866228671479849> ${Line(`Đã gỡ **${defused}** quả bom`, `**${defused}** bomb${(defused === 1) ? '' : 's'} defused`)}`)
    if (fuse !== null) lines.push(`<:hoshinooops:1230898513186000996> **${(bombs.length) ? Line('Bom nổ', 'It blows') : Line('Bom kế tiếp', 'Next bomb')}** ${At(fuse)}`)
    if (ice && !ice.shown) lines.push(`-# ${Line('Đang đóng băng:', 'Frozen:')} ${Cell(ice.at)}, ${Line(`còn ${ice.left} nước`, `${ice.left} move${(ice.left === 1) ? '' : 's'} left`)}`)
    return lines
}

// What Seia says at the end. kept = the game is saved and can go on
function EndText(vi, reason, { Game, kept, old, record, exp = '' }) {
    const Line = (v, e) => (vi) ? v : e
    const Result = Line(`**${Num(Game.points)}** điểm sau **${Num(Game.moveCount)}** nước, ô lớn nhất là **${Game.MaxTile()}**`, `**${Num(Game.points)}** points after **${Num(Game.moveCount)}** moves, biggest tile **${Game.MaxTile()}**`)
    if (Game.over && (kept || Game.moveCount)) return [
        {
            full: Line(`Hết nước đi rồi... Ván này Sensei được ${Result}.`, `No moves left... You got ${Result}.`),
            bomb: Line(`BÙM! Bom nổ mất rồi, gg Sensei... Ván này được ${Result}.`, `BOOM! The bomb went off, gg Sensei... You got ${Result}.`),
            moves: Line(`Hết lượt rồi Sensei ơi, chưa kịp ra **ô ${Game.goal}**... Ván này được ${Result}.`, `Out of moves, Sensei, no **tile ${Game.goal}** in time... You got ${Result}.`),
            time: Line(`Hết giờ rồi Sensei ơi! Ván này được ${Result}.`, `Time is up, Sensei! You got ${Result}.`)
        }[Game.lost] ?? ((reason === 'closed') ? Line(`Em bị tắt giữa chừng nên phải khép ván này lại. Sensei được ${Result}.`, `I'm being closed, so this game has to end here. You got ${Result}.`)
            : (reason === 'ended') ? Line(`Em khép ván này lại nha. Sensei được ${Result}.`, `This game ends here. You got ${Result}.`)
                : Line(`Lâu quá Sensei không bấm gì nên em khép ván này lại. Sensei được ${Result}.`, `You were away for a while, so this game ends here. You got ${Result}.`)),
        ...(record) ? [`<a:LYG_Star:1084085189174632538> **${Line('Kỷ lục mới!', 'New best score!')}** ${(IsEasy(Game.mods)) ? Line('Điểm cao nhất của Sensei với bộ mod này đó', 'Your highest one with these mods') : Line('Xem bảng xếp hạng bằng `/game-2048-top`', 'See the leaderboard with `/game-2048-top`')}`] : [],
        ...(exp) ? [exp] : []
    ].join('\n')
    if (!kept) return Line('Sensei chưa đi nước nào nên em không lưu gì cả.', 'You didn\'t make a move, so I saved nothing.') + ((old) ? Line(' Ván đang lưu trước đó vẫn còn nguyên.', ' Your older saved game is still there.') : '')
    return [
        (reason === 'closed') ? Line('Em bị tắt giữa chừng, nhưng ván này em lưu lại rồi.', 'I\'m being closed, but I saved this game.')
            : (reason === 'save') ? Line('Em lưu ván này rồi nha, nghỉ tay xíu đi Sensei!', 'I saved this game. Take a break, Sensei!')
                : Line('Lâu quá Sensei không bấm gì nên em lưu ván lại rồi.', 'You were away for a while, so I saved the game.'),
        Line('Lần tới Sensei mở `/game-2048` rồi bấm **Chơi tiếp** nhé.', 'Next time, use `/game-2048` and press **Go on**.'),
        ...(record) ? [`<a:LYG_Star:1084085189174632538> ${Line('Điểm này đang là kỷ lục của Sensei đó, đi tiếp để nâng lên nhé!', 'This is your best score so far. Go on and raise it!')}`] : [],
        ...(exp) ? [exp] : []
    ].join('\n')
}

// For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
const Feats = (Game) => ({ mode: Game.mode, mods: Game.mods, tile: Game.MaxTile(), score: Game.score, points: Game.points, lost: Game.lost, over: Game.over, undos: Game.undos, spentAt: Game.spentAt, defused: Game.defused, feats: Game.feats })

// -> Payload(text, { color, end, rows }): the message with the newest board. No picture = the board as emojis
function Painter(interaction, vi, Game, best) {
    let drawn = true
    return async (desc, { color, end = null, rows = [] } = {}) => {
        const view = Game.View(), Embed = GameEmbed(interaction, (typeof desc === 'function') ? desc(view) : desc, color, Game.mods, vi)
        try {
            const [File, Ref] = await Game2048Image({ view, best, end, vi })
            return V2({ embeds: [Embed], stacked: [Ref], files: [File], attachments: [], components: rows })
        } catch (err) {
            if (drawn) Log.Error('/game-2048: picture failed, emojis instead:', err)
            drawn = false
            const Told = [...view.bombs.map(b => [b, vi ? 'Bom' : 'Bomb']), [view.ice, vi ? 'Băng' : 'Ice']].filter(([it]) => it?.shown).map(([it, name]) => ` ▸ ${name}: ${vi ? 'ô' : 'cell'} ${it.at}${(it.left) ? ` (${it.left})` : ''}`).join('') + ((view.swaps.length) ? ` ▸ ${vi ? 'Vừa đổi chỗ: ô' : 'Swapped: cells'} ${view.swaps.join(', ')}` : '')
            Embed.addFields({ name: `▸ ${vi ? 'Điểm' : 'Score'}: ${Num(Game.points)} ▸ ${vi ? 'Số nước' : 'Moves'}: ${Num(Game.moveCount)}${Told}`, value: Game.ToString() })
            return V2({ embeds: [Embed], files: [], attachments: [], components: rows })
        }
    }
}
// Which end the picture shows
const EndOf = (Game, kept) => Game.lost ?? ((Game.ended) ? 'ended' : (kept) ? 'saved' : null)

// Plays Game until it's saved / over, on `message` (the setup card). loaded = it was a saved game, old = a saved game with the same mods
// exists that this one replaces with its first move, best = best score of these mods (raw), Did = list the result goes in for the stamps
async function Play2048(interaction, vi, { Game, message, loaded, old, best = 0, Did = [] }) {
    const { user } = interaction, Who = { guildID: interaction.guild.id, userID: user.id }, Edit = EditMessage(interaction, message)
    const Saver = Writer('Game 2048', (gameStats) => WriteSave(Who, gameStats))
    //sure = [End] was pressed once, asked = its question is on the screen (a double click doesn't answer it)
    let touched = loaded, sure = false, asked = false, presses = 0
    const Payload = Painter(interaction, vi, Game, best)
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
    Every press is answered at once, and its move is counted right then. One picture at a time: what is pressed while one is drawn or sent is
    shown together after it, so fast clicking never piles up. press = the newest one, the board goes through it
    */
    let busy = null, again = false, collector = null, press = null
    const Show = () => {
        again = true
        if (busy) return
        clearTimeout(timer)
        const Run = async () => {
            let sent = null
            while (again) {
                again = false
                const question = sure, before = presses
                sent = await Board().then(payload => Put(press, Edit, payload)).catch(err => void Log.Warn('Game 2048: board not shown:', err.message))
                asked = question && before === presses && !!sent
            }
            Shown(sent)
        }
        busy = Run().finally(() => { busy = null })
    }

    collector = message.createMessageComponentCollector({ time: IDLE_MS })
    collector.on('collect', (i) => {
        if (i.user.id !== user.id) return void NotYours(i)
        press = Answered(i)
        //The first board of a game with a clock isn't there yet: a press on the setup card's buttons
        if (collector.ended || Game.over || TooLate(i) || (Game.timed && from === null)) return
        const landed = Game.timed && Pass(i.createdTimestamp)
        if (Game.over) return collector.stop('lost')
        if (i.customId === 'save' && !Game.timed) return collector.stop('save')
        if (i.customId === 'end' && sure && asked) {
            Game.ended = true
            return collector.stop('ended')
        }

        const moved = (i.customId === 'end') ? false : (i.customId === 'undo') ? Game.Undo() : Game.Move(i.customId), before = sure
        sure = (i.customId === 'end')
        //Nothing moved and no question to show or take back
        if (!moved && sure === before && !landed) return
        collector.resetTimer()
        presses++
        asked = false
        if (moved) {
            if (!touched) Copy(true)
            touched = true
            //In the background: a slow database doesn't make the buttons wait
            Saver.Save(Game.Save())
        }
        //The last board comes with the result
        if (Game.lost) return collector.stop('lost')
        Show()
    })

    const Done = new Promise(resolve => collector.once('end', (_, reason) => resolve(reason))).then(async (reason) => {
        clearTimeout(timer)
        await busy
        clearTimeout(timer)
        //No clock can wait for tomorrow
        if (Game.timed && !Game.over) Game.ended = true
        const record = touched && Game.score > best, kept = touched && !Game.over
        if (Game.On('hidden')) Game.showOnce = true
        //Seia is being closed: no time to wait, and a game that is kept gives its EXP when it goes on
        const closing = reason === 'closed', Reward = (touched && !(closing && kept)) ? RewardOf(Game, { guild: interaction.guild, user, member: interaction.member, channel: interaction.channel, Key: interaction.id, at: Clock.Now() }) : null
        //First the save knows what was counted, then it's given: killed in between = lost, never given twice
        if (Reward && kept) Saver.Save(Game.Save())
        const giving = (Reward) ? Persist('Game 2048 EXP', Reward) : null, given = (closing) ? null : await Promise.race([giving, wait(EXP_MS, null, { ref: false })])
        const payload = await Payload(EndText(vi, reason, { Game, kept, old, record, exp: ExpLine(given?.value, vi) }), { color: 'Grey', end: EndOf(Game, kept) })
        //The result first, the database after
        const shown = await Put(press, Edit, payload).catch(err => void Log.Warn('Game 2048: result not shown:', err.message))
        //Not shown: tried again in the background, else the old buttons stay. Seia is being closed: the copy stays, Settle2048 does it
        const Closed = (shown || reason !== 'closed') ? game.End((shown) ? null : () => Edit(payload).catch(GoneOrThrow)) : null
        if (!touched) return void await Closed

        const Result = ResultOf(Game, Clock.Now()), Last = Game.Save()
        if (kept) Saver.Save(Last)
        else await Saver.Close()
        await Promise.all([
            Persist('Game 2048 best score', () => (kept) ? SaveBest(Who, Result) : FinishSave(Who, Last, Result)),
            (closing) ? Saver.Idle() : SetCooldown(user.id, 'Game2048', Clock.Now() + COOLDOWN_MS).catch(() => {}),
            giving,
            Closed
        ])
        Did.push(Feats(Game))
    })
    //The copy of running-games.js only says which message has buttons, the board itself is the saved game. Seia is being closed: the game
    //stops like with [Save]
    const game = StartGame(interaction.id, { Kind: '2048', GuildID: Who.guildID, ChannelID: interaction.channel.id, UserID: user.id, LangKey: (vi) ? 'vi' : 'en-US', MessageID: message.id }, async () => {
        collector.stop('closed')
        await Done
    })
    const Copy = (moved) => game.Save({ Data: { mode: Game.mode, moved } })
    Copy(loaded)
    Show()
    await Done
}

// The message was deleted, or Seia can't write there anymore: nothing left to do
const GoneOrThrow = (err) => { if (![...NEVER, 10008].includes(err.code)) throw err }

/*
A board Seia left behind (doc of Database/Fun/running-game.js, Functions/Fun/settle-games.js): its last state without the buttons. The game
is saved and can go on with /game-2048, one with a clock is over. channel = null: too old for a message, its score still counts
*/
async function Settle2048(interaction, doc, channel) {
    const vi = (doc.LangKey === 'vi'), { mode, moved } = doc.Data ?? {}, Who = { guildID: doc.GuildID, userID: doc.UserID }
    const Stats = (moved && ModsOf(mode)) ? (await Game2048Db.find(FilterOf(Who, mode)).lean()).map(d => d.gameStats).sort((a, b) => Number(b.timestamp) - Number(a.timestamp))[0] : null
    let payload
    if (Stats) {
        const Game = new Game2048(mode).Load(Stats), at = Number(Stats.timestamp) || doc.SavedAt
        if (Game.timed && !Game.over) Game.ended = true
        const Result = ResultOf(Game, at), kept = !Game.over, best = (channel) ? (await Game2048Best.findOne({ ...Who, mode }).lean())?.score ?? 0 : 0
        if (kept) await SaveBest(Who, Result)
        else {
            await RewardOf(Game, { ...interaction, channel, Key: doc.Key, at })()
            await FinishSave(Who, Game.Save(), Result)
        }
        if (Game.On('hidden')) Game.showOnce = true
        if (channel) payload = await Painter(interaction, vi, Game, best)(EndText(vi, 'closed', { Game, kept }), { color: 'Grey', end: EndOf(Game, kept) })
    } else payload = V2({
        embeds: [GameEmbed(interaction, vi ? 'Em bị tắt giữa chừng nên mấy nút ở đây không dùng được nữa. Sensei mở lại `/game-2048` giúp em nhé, ván nào đã lưu thì vẫn còn nguyên.' : 'I was closed in the middle of this, so its buttons don\'t work anymore. Please use `/game-2048` again, Sensei. Your saved games are still there.', 'Grey')],
        files: [], attachments: []
    })
    if (channel && doc.MessageID) await channel.messages.edit(doc.MessageID, payload).catch(err => { if (err.code !== 10008) throw err })
}

module.exports = { Play2048, Settle2048, Feats, LiveLines, EndText }
