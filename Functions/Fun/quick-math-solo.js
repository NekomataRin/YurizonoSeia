const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const wait = require('node:timers/promises').setTimeout

const { SetCooldown } = require('../../Utils/cooldown')
const { NotYours, Answered, Put, TooLate, EditMessage } = require('../../Utils/buttons')
const Clock = require('../../Utils/clock')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')
const { Mods, KeyOf, ModsOf, Points, Names, Times, BlitzShare } = require('../../Assets/QuickMath/mods')
const { SetTime, AnswerPoints } = require('./quick-math')
const { NextEqt } = require('./quick-math-mods')
const { Choices } = require('./quick-math-choices')
const { GameEmbed, Capital } = require('./quick-math-setup')
const { NEVER, StartGame, SendLate } = require('./running-games')
const Log = require('../../Utils/logger')
const QuickMathDb = require('../../Database/Fun/quickmath')

const { Difficulties, Timer } = QM

/*
/quick-math mode:Single Player (v2.4.0: the answer is picked with a button, one of them is right; only the multiplayer is typed): question after
question, harder and harder, until the lives are gone or the player stops. Everything happens on one message.
- a wrong answer or none in time costs a life, a new level (every 20 questions) gives one back
- the score follows the starting difficulty (AnswerPoints), the best one per server + starting difficulty is saved (/quick-math-top)
- times = Discord's: from the moment the question was shown to the press, so a slow connection costs nothing
- mods (v2.8.0, Assets/QuickMath/mods.js): the score is kept without their multiplier, only what is shown is multiplied (Worth). Blitz = one clock,
  only the time a question is on the screen counts; Hardcore = one life, no level gives one back
- the result is always shown before the database is touched, and a copy of the game is kept there (running-games.js): when something
  breaks or Seia is closed, the score so far still counts (Interrupted here, SettleSolo after a restart)
*/
const LEVEL_UP = 20                             // questions per level
const RIGHT_MS = 1000, WRONG_MS = 2500          // how long the answer of a question stays
const TEXT_MS = 3000                            // "difficulty up"
const LATE_MS = 1500                            // a press made in time can arrive a bit later
const READ_MS = 250                             // faster than this after a question came up: a double click on the one before
const FLIP_LAG_MS = 5000                        // Face Down: a slow edit is made up for, up to this
const QUICK_S = 2                               // for the stamp "In a Flash"

// Best score of a user per server + starting difficulty. true = new best one. Safe to run twice with the same score.
// Mode = its leaderboard (Database/Fun/quickmath.js), null = typed: only a game from before v2.4.0 that is settled late
async function SaveBestScore({ GuildID, UserID, GameKey, Level, Score, Date, Mode = 'choice', Mods = null }) {
    if (!(Score > 0)) return false
    const Filter = { GuildID, UserID, GameKey, Mode, Mods }
    const best = await QuickMathDb.findOne(Filter).lean()
    if (best && Score <= Number(best.Score)) return false
    await QuickMathDb.updateOne(Filter, { $set: { Level, Score, Date } }, { upsert: true })
    return true
}
const BestLine = (vi) => vi ? '\n> <a:LYG_Star:1084085189174632538> **Kỷ lục mới!** Xem bảng xếp hạng bằng `/quick-math-top`' : '\n> <a:LYG_Star:1084085189174632538> **New best score!** See the leaderboard with `/quick-math-top`'

// A game that was cut short: closed = Seia was closed, else something broke
function InterruptedEmbed(interaction, vi, { Difficulty, Level, Question, Score: raw, Mods: set, closed }, NewBest = false) {
    const Key = Capital(Difficulty), mods = ModsOf(set) ?? [], Score = Points(raw, mods), With = (mods.length) ? `\n**${(mods.length > 1 && !vi) ? 'Mods' : 'Mod'}** ${Names(mods, vi)} \`${Times(mods)}\`` : ''
    return GameEmbed(interaction, Difficulty, vi
        ? `## Ván Bị Gián Đoạn!\n▸ ${interaction.user}\n**Độ Khó** \`${Key}\` | **Level** \`${Level}\` | **Câu** \`${Question}\` | **Điểm** \`${Score}\`${With}\n> ${(closed) ? 'Em bị tắt giữa ván mất rồi, em xin lỗi Sensei...' : 'Có trục trặc nên em không chơi tiếp được, em xin lỗi Sensei...'}\n> Điểm đến lúc đó vẫn được tính, và Sensei mở ván mới được ngay.${(NewBest) ? BestLine(vi) : ''}`
        : `## Game Interrupted!\n▸ ${interaction.user}\n**Difficulty** \`${Key}\` | **Level** \`${Level}\` | **Question** \`${Question}\` | **Score** \`${Score}\`${With}\n> ${(closed) ? 'I was closed in the middle of the game, I\'m sorry, Sensei...' : 'Something broke and I couldn\'t go on, I\'m sorry, Sensei...'}\n> Your score so far still counts, and you can start a new game right away.${(NewBest) ? BestLine(vi) : ''}`)
}

// The choices in rows of 3 at most (4 long numbers don't fit next to each other on a phone). no = number of the question (a press on an older one doesn't count), shown = the answer is told: the right one is
// green, the one that was picked by mistake red. Then [Stop], asked = pressed once. down = face down (mod), with a button that turns them over; faded = hidden, but
// they still work (mod Memory)
function ChoiceRows(vi, no, { list, right }, { shown = false, picked = null, asked = false, down = false, faded = false } = {}) {
    const Choice = (text, i) => new ButtonBuilder().setCustomId(`qm:${no}:${i}`).setLabel((down || (faded && !shown)) ? '?' : text).setDisabled(shown || down)
        .setStyle((down) ? ButtonStyle.Secondary : (!shown) ? ButtonStyle.Primary : (i === right) ? ButtonStyle.Success : (i === picked) ? ButtonStyle.Danger : ButtonStyle.Secondary)
    const all = list.map(Choice), rows = []
    for (let left = Math.ceil(all.length / 3); left > 0; left--) rows.push(new ActionRowBuilder().addComponents(all.splice(0, Math.ceil(all.length / left))))
    return [
        ...rows,
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`qm:${no}:stop`).setEmoji('911168125289005166').setDisabled(shown)
            .setStyle((asked) ? ButtonStyle.Danger : ButtonStyle.Secondary)
            .setLabel((asked) ? (vi ? '| Bấm lần nữa để dừng' : '| Press again to stop') : (vi ? '| Dừng ván' : '| Stop the game')),
            ...(down) ? [new ButtonBuilder().setCustomId(`qm:${no}:flip`).setEmoji('1244890461592621147').setLabel(vi ? '| Lật đáp án' : '| Turn over').setStyle(ButtonStyle.Success)] : [])
    ]
}

async function PlaySolo(interaction, LangKey, OriginalDiff, mods = []) {
    const vi = (LangKey === 'vi'), Line = (v, e) => (vi) ? v : e, { user, channel } = interaction, OfficialKey = Capital(OriginalDiff)
    let Difficulty = OriginalDiff, level = 0, count = 0, score = 0, correct = 0, asked = 0, NextUp = 4, quick = 0
    const Has = (mod) => mods.includes(mod), MaxLives = (Has('sudden')) ? 1 : QM.Lives, Worth = (points) => Points(points, mods)
    //clock = ms left (Blitz), ans = the last answer (Linked List)
    let lives = MaxLives, clock = (Has('blitz')) ? Mods.blitz.Start * SetTime(OriginalDiff, 1) * 1000 : null, ans = null
    const Seconds = (ms) => (Math.max(ms, 0) / 1000).toFixed(1), WithMods = (mods.length) ? [`**${(mods.length > 1 && !vi) ? 'Mods' : 'Mod'}** ${Names(mods, vi)} \`${Times(mods)}\``] : []

    const Card = (desc, { rows = [], of = Difficulty } = {}) => V2({ embeds: [GameEmbed(interaction, of, desc)], components: rows, files: [], attachments: [], allowedMentions: { parse: [] } })
    const TimeOf = () => SetTime(Difficulty, level)
    const Wait = (s) => (clock !== null) ? `\`${Seconds(clock)}\` ${Line('giây cho cả ván', 'seconds for the whole game')}` : `\`${s}\` ${Line('giây mỗi câu', 'seconds per question')}`
    const Pickable = (d) => `\`${QM.Choices[Difficulties.indexOf(d)]}\` ${Line('đáp án', 'choices')}`
    const Info = (more = '') => [
        `**${Line('Độ Khó', 'Difficulty')}** \`${Capital(Difficulty)}\` | **Level** \`${level}\` | **${Line('Câu', 'Question')}** \`${count + 1}\``,
        `**${Line('Điểm', 'Score')}** \`${Worth(score)}\`${more} | **${Line('Mạng', 'Lives')}** \`${lives}/${MaxLives}\``,
        ...WithMods
    ].join('\n')

    //The setup card (Components V2) becomes the start of the game, and stays its only message
    const ModLines = mods.map(m => `\n▸ **${(vi) ? Mods[m].nameVi : Mods[m].name}** \`x${Mods[m].Multi}\`: ${(vi) ? Mods[m].descVi : Mods[m].desc}`).join('')
    const message = await interaction.editReply(Card(Line(
        `**Độ khó** \`${OfficialKey}\` | ${Pickable(OriginalDiff)} | ${Wait(Timer[Difficulties.indexOf(OriginalDiff)])}\nChúc Sensei may mắn nhé!\n> 1. Chỉ có **một đáp án đúng**, Sensei bấm nút để chọn.\n> 2. Chọn sai hoặc hết giờ thì mất 1 mạng, ${(MaxLives > 1) ? `hết \`${MaxLives}\` mạng là xong ván. Qua mỗi level (\`${LEVEL_UP}\` câu) được hồi 1 mạng.` : 'mà ván này chỉ có đúng 1 mạng thôi.'}\n> 3. Trả lời càng nhanh càng nhiều điểm. Làm ơn **đừng** dùng máy tính, bot hay A.I nha.${ModLines}`,
        `**Difficulty** \`${OfficialKey}\` | ${Pickable(OriginalDiff)} | ${Wait(Timer[Difficulties.indexOf(OriginalDiff)])}\nGood luck, Sensei!\n> 1. Only **one answer is right**, press its button.\n> 2. A wrong answer or none in time costs a life, ${(MaxLives > 1) ? `the game is over after \`${MaxLives}\`. Each level (\`${LEVEL_UP}\` questions) gives one back.` : 'and you only have one in this game.'}\n> 3. The faster, the more points. Please **don't** use calculators, bots or A.I.${ModLines}`)))
    const Edit = EditMessage(interaction, message), started = Clock.Now()

    /*
    Presses: answered at once (Utils/buttons.js). press = the newest one, the next card goes through it. early = presses that came in before
    Discord told Seia that their question is on the screen; waiting = what the running question does with one
    */
    let press = null, early = [], waiting = null, gone = false
    const collector = message.createMessageComponentCollector()
    collector.on('collect', (i) => {
        if (i.user.id !== user.id) return void NotYours(i)
        press = Answered(i)
        if (TooLate(i)) return
        if (waiting) waiting(i)
        else early.push(i)
    })
    //Only when the message is gone, or the game is over
    collector.on('end', () => {
        gone = true
        waiting?.(null)
    })

    //One edit after the other, refused: once more after 2 seconds, then it throws. -> the message
    let line = Promise.resolve()
    //A function = made when it's its turn, null = not needed anymore
    const Show = (what) => line = line.catch(() => {}).then(async () => {
        const payload = (typeof what === 'function') ? what() : what
        return payload && Put(press, Edit, payload).catch(async () => {
            await wait(2000)
            return Put(press, Edit, payload)
        })
    })

    let over = false, endedAt = null
    //For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
    const Did = { From: OriginalDiff, Mods: mods, Level: 0, Score: 0, Quick: 0, Left: Infinity }
    interaction.Did = { Math: Did }
    const State = () => ({ Difficulty: OriginalDiff, Level: level, Question: count + 1, Score: score, Mods: KeyOf(mods) })
    const Copy = () => game.Save({ MessageID: message.id, Data: State() })
    const Best = () => SaveBestScore({ GuildID: interaction.guild.id, UserID: user.id, GameKey: OfficialKey, Level: level, Score: score, Mods: KeyOf(mods), Date: endedAt ??= Clock.Now() })
    //The last card: on the message of the game, as a new message when that one is gone. -> how to change it later, null when nothing went through
    const Last = async (payload) => (await Show(payload).then(() => true, () => false)) ? Show
        : channel.send(payload).then(m => (p) => m.edit(p), () => null)
    //What is left once the result was shown: the best score. Nothing went through (no internet): the result too, until it's sent
    const Finish = (shown, Result) => {
        let NewBest = false, told = !!shown
        return async () => {
            NewBest = await Best() || NewBest
            if (!told) await Edit(Result(NewBest)).catch(() => SendLate(channel, Result(NewBest)))
            told = true
            return NewBest
        }
    }
    //The game can't go on: the score so far is shown, then saved
    const Interrupted = async (closed) => {
        if (over) return
        over = true
        waiting?.(null)
        const Result = (NewBest) => V2({ embeds: [InterruptedEmbed(interaction, vi, { ...State(), closed }, NewBest)], allowedMentions: { parse: [] } })
        const shown = await Last(Result())
        //Closed without having said anything: the copy stays, SettleSolo does it at the next start
        if (!shown && closed) return
        const saved = await game.End(Finish(shown, Result))
        if (saved?.value) await shown?.(Result(true)).catch(() => {})
    }
    const game = StartGame(interaction.id, { Kind: 'solo', GuildID: interaction.guild.id, ChannelID: channel.id, UserID: user.id, LangKey }, () => Interrupted(true))

    //Waits for the answer of question `no`, shown at `start`. -> { pick, at } | { stop } | null (time is up, or the game can't go on).
    //Flip (Face Down) = turns the answers over -> when they were shown, then there are a few seconds left: pick = null when they pass.
    //lag = how long Discord took to show them: not their fault, the question ends that much later and it isn't thinking time (FLIP_LAG_MS at most)
    const Answer = (no, start, ms, AskStop, Flip) => new Promise(resolve => {
        //closed = still face down: nothing can be picked
        let sure = false, flipped = false, closed = !!Flip, end = start + ms, last = end, lag = 0, timer = null, hurry = null, done = false
        const Done = (value) => {
            done = true
            clearTimeout(timer)
            clearTimeout(hurry)
            waiting = null
            resolve(value && { ...value, lag })
        }
        const Arm = () => { timer = setTimeout(Done, Math.max(end - Clock.Now(), 0) + LATE_MS, null) }
        Arm()
        waiting = (i) => {
            if (!i || over || gone) return Done(null)
            const [, of, id] = i.customId.split(':'), at = i.createdTimestamp
            if (Number(of) !== no || at < start + READ_MS) return
            if (at > end) return Done(null)
            if (id === 'flip') {
                if (flipped || !Flip) return
                flipped = true
                clearTimeout(timer)
                return void Flip().then((shown) => {
                    if (done) return
                    lag = Math.min(Math.max(shown - at, 0), FLIP_LAG_MS)
                    end = start + ms + lag
                    //The new buttons don't ask about [Stop] anymore: the next press on it is a first one again
                    closed = sure = false
                    last = Math.min(end, shown + Mods.down.Seconds * 1000)
                    if (last < end) hurry = setTimeout(Done, Math.max(last - Clock.Now(), 0) + LATE_MS, { pick: null, at: last })
                    Arm()
                }, () => {
                    //Discord didn't take it: they can press it again
                    if (done) return
                    flipped = false
                    Arm()
                })
            }
            if (id !== 'stop' && closed) return
            if (id !== 'stop' && at > last) return Done({ pick: null, at: last })
            if (id !== 'stop') return Done({ pick: Number(id), at })
            //Only once its question is on the screen
            if (sure) return Done({ stop: true })
            AskStop().then(() => { sure = true }, () => {})
        }
        for (const i of early.splice(0)) waiting?.(i)
    })

    async function GameOver(why, more) {
        over = true
        const Result = (Note = '') => Card([
            `## ${Line('Trò Chơi Kết Thúc!', 'Game Over!')}`,
            `**${Line('Độ Khó', 'Difficulty')}** \`${OfficialKey}\` | **Level** \`${level}\` | **${Line('Câu', 'Question')}** \`${count + 1}\``,
            `**${Line('Điểm', 'Score')}** \`${Worth(score)}\` | **${Line('Trả lời đúng', 'Right answers')}** \`${correct}/${asked}\``,
            ...WithMods,
            `> ${why}${more}${Note}`
        ].join('\n'), { of: OriginalDiff })
        //The result first, the database after: the best score (/quick-math-top) and the cooldown
        const shown = await Last(Result())
        const [saved] = await Promise.all([
            game.End(Finish(shown, (NewBest) => Result((NewBest) ? BestLine(vi) : ''))),
            SetCooldown(user.id, 'QuickMath', Clock.Now() + QM.Cooldown).catch(err => Log.Error('/quick-math: cooldown not saved:', err))
        ])
        if (saved?.value) await shown?.(Result(BestLine(vi))).catch(() => {})
        if (!saved && score > 0) await shown?.(Result(Line('\n> <:seiaehem:1244128370669650060> Em chưa lưu được điểm này, em sẽ tự thử lại sau nhé.', '\n> <:seiaehem:1244128370669650060> I couldn\'t save this score yet, I\'ll try again by myself.'))).catch(() => {})
    }

    async function Questions() {
        while (!over) {
            //Every 20 questions: level up. Difficulty up every 2 levels from level 4 (until Asian), more time on odd levels from level 3
            //(until CapLevel, after that nothing changes anymore)
            if (count % LEVEL_UP === 0) {
                count = 0
                level++
                Did.Level = level
                const back = level > 1 && lives < MaxLives, before = Difficulty
                if (back) lives++
                if (level === NextUp && Difficulty !== Difficulties.at(-1)) {
                    Difficulty = Difficulties[Difficulties.indexOf(Difficulty) + 1]
                    NextUp += 2
                }
                const up = Difficulty !== before, longer = level > 2 && level % 2 === 1 && level <= QM.CapLevel
                if (level > 1) {
                    await Show(Card([
                        `## ${(up) ? Line('Lên Độ Khó!', 'Difficulty Up!') : `Level ${level}!`}`,
                        `**${Line('Độ Khó', 'Difficulty')}** \`${Capital(Difficulty)}\` | ${Pickable(Difficulty)} | ${Wait(TimeOf())}`,
                        ...(longer) ? [`> ${Line('Phép tính dài hơn nên em cho thêm thời gian đó.', 'The equations get longer, so you get more time.')}`] : [],
                        ...(back) ? [`> ${Line(`Hồi 1 mạng, Sensei còn \`${lives}/${MaxLives}\` mạng.`, `One life back, you have \`${lives}/${MaxLives}\`.`)}`] : [],
                        ...(up) ? [`-# ${Line(`Điểm vẫn tính theo độ khó lúc bắt đầu (${OfficialKey}).`, `The score still follows the starting difficulty (${OfficialKey}).`)}`] : []
                    ].join('\n')))
                    await wait(TEXT_MS)
                } else await wait(Math.max(started + TEXT_MS + 1500 - Clock.Now(), 0))
                if (over) return
            }

            const Eqt = NextEqt(level, Difficulty, mods, ans), options = Choices(Eqt, QM.Choices[Difficulties.indexOf(Difficulty)]), no = ++asked, full = TimeOf() * 1000, ms = clock ?? full
            ans = Eqt.Cents
            //covered = the equation is gone (Hidden), down = the answers are face down, faded = hidden (Memory), open = still waiting for the answer
            let covered = false, down = Has('down'), faded = false, open = true, stopping = false
            const Question = (until, more) => Card(`${Info()}\n> **${Line('Hết giờ', 'Time is up')}** <t:${Math.round(until / 1000)}:R>\n\`\`\`js\n${(covered) ? '? ? ?' : Eqt.Text}\`\`\``, { rows: ChoiceRows(vi, no, options, { ...more, down, faded }) })
            Copy()
            early = []
            const sent = await Show(Question(Clock.Now() + 400 + ms)), start = sent?.editedTimestamp ?? Clock.Now()
            if (over) return
            //Something of the question goes away while they think
            const After = (time, Hide) => setTimeout(() => {
                Hide()
                Show(() => (open && !over) ? Question(start + ms, { asked: stopping }) : null).catch(() => {})
            }, Math.max(start + time - Clock.Now(), 0))
            const timers = [
                ...(Has('hidden')) ? [After(Mods.hidden.Seconds * 1000, () => { covered = true })] : [],
                ...(Has('fade')) ? [After(full * Mods.fade.Share, () => { faded = true })] : []
            ]
            const end = await Answer(no, start, ms, () => { stopping = true; return Show(Question(start + ms, { asked: true })) }, (down) ? async () => {
                down = false
                stopping = false
                const turned = await Show(() => (open && !over) ? Question(start + ms) : null).catch(err => { down = true; throw err })
                return turned?.editedTimestamp ?? Clock.Now()
            } : null)
            open = false
            timers.forEach(clearTimeout)
            if (over) return
            //The message is gone: nothing can be shown on it anymore
            if (gone) throw new Error('the message of the game is gone')

            const solved = `\`\`\`js\n${Eqt.Solved}\`\`\``
            if (clock !== null && !end?.stop) clock -= (end) ? Math.max(end.at - start - end.lag, 0) : ms
            if (end?.stop) {
                asked--
                return GameOver(Line('Sensei dừng ván ở đây.', 'You stopped the game here.'), `\n${solved}`)
            }
            if (end && end.pick === options.right) {
                correct++
                const seconds = Math.max((end.at - start - end.lag) / 1000, 0), add = Number(AnswerPoints(OriginalDiff, correct, 1 - seconds * 1000 / full).toFixed(1))
                score = Number((score + add).toFixed(1))
                Did.Score = score
                quick = (seconds <= QUICK_S) ? quick + 1 : 0
                Did.Quick = Math.max(Did.Quick, quick)
                Did.Left = Math.min(Did.Left, ms / 1000 - seconds)
                const more = (clock !== null) ? full * BlitzShare(correct) : 0
                if (more) clock += more
                await Show(Card(`${Info(` \`(+${Worth(add)})\``)}\n> **${Line('Chính xác!', 'That\'s right!')}** \`${seconds.toFixed(2)}s\`${(more) ? ` | ${Line('Đồng hồ', 'Clock')} \`${Seconds(clock)}s\` \`(+${Seconds(more)})\`` : ''}\n${solved}`, { rows: ChoiceRows(vi, no, options, { shown: true }) }))
                count++
                Copy()
                await wait(RIGHT_MS)
                continue
            }
            lives--
            quick = 0
            const why = (end?.pick === null)
                ? Line(`Lật ra rồi mà quá ${Mods.down.Seconds} giây không chọn...`, `You turned them over, but didn't pick one within ${Mods.down.Seconds} seconds...`)
                : (end)
                ? Line(`Sai mất rồi, Sensei chọn \`${options.list[end.pick]}\`...`, `Not quite, you picked \`${options.list[end.pick]}\`...`)
                : Line('Hết giờ mất rồi...', 'Time is up...')
            //The clock of Blitz is at 0: over, whatever lives are left
            if (clock !== null && clock <= 0) return GameOver(Line('Đồng hồ Blitz về 0 mất rồi...', 'The Blitz clock is at 0...'), `\n${solved}`)
            if (lives <= 0) return GameOver(`${why} ${Line('Hết mạng rồi!', 'No lives left!')}`, `\n${solved}`)
            await Show(Card(`${Info()}\n> **${why}**\n${solved}`, { rows: ChoiceRows(vi, no, options, { shown: true, picked: end?.pick }) }))
            count++
            Copy()
            await wait(WRONG_MS)
        }
    }

    try {
        await Questions()
    } catch (err) {
        if (gone) Log.Warn('/quick-math single player stopped:', err.message)
        else Log.Error('/quick-math single player stopped:', err)
        await Interrupted(false)
    } finally {
        collector.stop('over')
    }
}

// A game Seia couldn't finish (doc of Database/Fun/running-game.js): its best score, then the result on the message of the game (its buttons are
// dead), else as a new one. channel = null: too old for a message. No MessageID = a typed game from before v2.4.0
async function SettleSolo(interaction, doc, channel) {
    const { Difficulty, Level, Score } = doc.Data
    const NewBest = await SaveBestScore({ GuildID: doc.GuildID, UserID: doc.UserID, GameKey: Capital(Difficulty), Level, Score, Date: doc.SavedAt, Mode: (doc.MessageID) ? 'choice' : null, Mods: doc.Data.Mods ?? null })
    if (!channel) return
    const Result = V2({ embeds: [InterruptedEmbed(interaction, (doc.LangKey === 'vi'), { ...doc.Data, closed: true }, NewBest)], allowedMentions: { parse: [] } })
    if (doc.MessageID) {
        const edited = await channel.messages.edit(doc.MessageID, Result).then(() => true, err => { if (NEVER.includes(err.code)) throw err; return false })
        if (edited || !(Score > 0)) return
    }
    await channel.send(Result)
}

module.exports = { PlaySolo, SettleSolo, SaveBestScore }
