const wait = require('node:timers/promises').setTimeout

const { SetCooldown } = require('../../Utils/cooldown')
const Clock = require('../../Utils/clock')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')
const { CreateEqt, IsCorrect, SetTime, AnswerPoints } = require('./quick-math')
const { GameEmbed, Capital } = require('./quick-math-setup')
const { StartGame, Sender, SendLate } = require('./running-games')
const Log = require('../../Utils/logger')
const QuickMathDb = require('../../Database/Fun/quickmath')

const { Difficulties, Timer, Emojis: EmojiList, Colors: ColorList } = QM

/*
/quick-math mode:Single Player: question after question, harder and harder, until the time is up, 3 wrong answers or "stop".
The score follows the starting difficulty (AnswerPoints), the best one per server + starting difficulty is saved (/quick-math-top).
OriginalDiff = the difficulty picked in the setup card ('easy'...)
The result is always shown before the database is touched, and a copy of the game is kept there (running-games.js): when something
breaks or Seia is closed, the score so far still counts (Interrupted here, SettleSolo after a restart).
*/

// Best score of a user per server + starting difficulty. true = new best one. Safe to run twice with the same score
async function SaveBestScore({ GuildID, UserID, GameKey, Level, Score, Date }) {
    if (!(Score > 0)) return false
    const Filter = { GuildID, UserID, GameKey }
    const best = await QuickMathDb.findOne(Filter).lean()
    if (best && Score <= Number(best.Score)) return false
    await QuickMathDb.updateOne(Filter, { $set: { Level, Score, Date } }, { upsert: true })
    return true
}
const BestLine = (vi) => vi ? '\n> <a:LYG_Star:1084085189174632538> **Kỷ lục mới!** Xem bảng xếp hạng bằng `/quick-math-top`' : '\n> <a:LYG_Star:1084085189174632538> **New best score!** See the leaderboard with `/quick-math-top`'

// A game that was cut short: closed = Seia was closed, else something broke
function InterruptedEmbed(interaction, vi, { Difficulty, Level, Question, Score, closed }, NewBest = false) {
    const Key = Capital(Difficulty)
    return GameEmbed(interaction, Difficulty, vi
        ? `## Ván Bị Gián Đoạn!\n▸ ${interaction.user}\n**Độ Khó** \`${Key}\` | **Level** \`${Level}\` | **Câu** \`${Question}\` | **Điểm** \`${Score}\`\n> ${(closed) ? 'Em bị tắt giữa ván mất rồi, em xin lỗi Sensei...' : 'Có trục trặc nên em không chơi tiếp được, em xin lỗi Sensei...'}\n> Điểm đến lúc đó vẫn được tính, và Sensei mở ván mới được ngay.${(NewBest) ? BestLine(vi) : ''}`
        : `## Game Interrupted!\n▸ ${interaction.user}\n**Difficulty** \`${Key}\` | **Level** \`${Level}\` | **Question** \`${Question}\` | **Score** \`${Score}\`\n> ${(closed) ? 'I was closed in the middle of the game, I\'m sorry, Sensei...' : 'Something broke and I couldn\'t go on, I\'m sorry, Sensei...'}\n> Your score so far still counts, and you can start a new game right away.${(NewBest) ? BestLine(vi) : ''}`)
}

async function PlaySolo(interaction, LangKey, OriginalDiff) {
    const vi = (LangKey === 'vi')
    const OfficialKey = Capital(OriginalDiff)
    const OriginalColor = ColorList[Difficulties.indexOf(OriginalDiff)]
    const OriginalEmoji = EmojiList[Difficulties.indexOf(OriginalDiff)]

    let Difficulty = OriginalDiff, DifficultyKey = OfficialKey
    let KeyTime = Timer[Difficulties.indexOf(Difficulty)], Color = OriginalColor, Emoji = OriginalEmoji
    let level = 0, count = 0, MsgCount = 1, score = 0, correct = 0, ReqLevel = 4, RunTime

    const Send = Sender(interaction)
    const Embed = (desc, color = Color, emoji = Emoji) => GameEmbed(interaction, Difficulty, desc, color)
        .setTitle(`${emoji} **Minigame - QuickMath**`)

    let over = false, ReplyMsg = null, endedAt = null
    //For the stamps of /stamp-book (Functions/Fun/stamp-book.js AfterCommand)
    const Did = { Score: 0, Fastest: Infinity, Left: Infinity }
    interaction.Did = { Math: Did }
    const State = () => ({ Difficulty: OriginalDiff, Level: level, Question: count + 1, Score: score })
    const Best = () => SaveBestScore({ GuildID: interaction.guild.id, UserID: interaction.user.id, GameKey: OfficialKey, Level: level, Score: score, Date: endedAt ??= Clock.Now() })
    //What is left once the result was shown: the best score. No message went through (no internet): the result too, until it's sent.
    //Result(NewBest) = the message
    const Finish = (message, Result) => {
        let NewBest = false, shown = !!message
        return async () => {
            NewBest = await Best() || NewBest
            if (!shown) await SendLate(interaction.channel, Result(NewBest))
            shown = true
            return NewBest
        }
    }
    //The game can't go on: the score so far is shown, then saved
    const Interrupted = async (closed) => {
        if (over) return
        over = true
        if (!score && closed) return void await game.End()
        const Shown = (NewBest) => ({ embeds: [InterruptedEmbed(interaction, vi, { ...State(), closed }, NewBest)] })
        const message = await Send(Shown()).catch(() => ReplyMsg?.edit(Shown())).catch(() => null)
        //Closed without having said anything: the copy stays, SettleSolo does it at the next start
        if (!message && closed) return
        const saved = await game.End(Finish(message, Shown))
        if (saved?.value) await message?.edit(Shown(true)).catch(() => {})
    }
    const game = StartGame(interaction.id, { Kind: 'solo', GuildID: interaction.guild.id, ChannelID: interaction.channel.id, UserID: interaction.user.id, LangKey }, () => Interrupted(true))

    try {
        await Questions()
    } catch (err) {
        Log.Error('/quick-math single player stopped:', err)
        await Interrupted(false)
    }

    async function Questions() {
        //The setup card (Components V2) becomes the start of the game
        await interaction.editReply(V2({
            embeds: [Embed(vi
                ? `**Độ khó** \`${OfficialKey}\` | **Thời Gian Trả Lời** \`${KeyTime}s\`\nChúc may mắn nhé! Để có trải nghiệm tốt nhất, làm ơn **đừng** có dùng các công cụ hỗ trợ tính toán như **máy tính, bot, A.I, người dùng khác, v.v.**\n> Ghi chú:\n> 1. Sensei có thể ghi đáp án với tối đa \`2 chữ số thập phân\`\n> 2. Nếu muốn bỏ cuộc, chỉ cần ghi \`stop\` để dừng cuộc chơi tại đây.\n> 3. **Thời Gian Trả Lời** sẽ bị giảm dần sau mỗi **Lượt**, ngay cả khi Sensei chat, nó cũng tính vào **Lượt** của Sensei. Sensei chỉ có \`3\` Lượt thôi đấy`
                : `**Difficulty** \`${OfficialKey}\` | **Attempt Timer** \`${KeyTime}s\`\nGood Luck! For the best experiences, please **don't** use any form of calculation helpers like **caculator, bots, A.I, other ppl, etc.**\n> Notes:\n> 1. You can write \`2 Digits Decimal Number\` for your answer\n> 2. If you Give Up, just write \`stop\` to stop the game.\n> 3. **Attempt Timer** will be decreased on each **Attempt**, even if you chat, it counts as an **Attempt**. You only have \`3\` Attempts`,
                OriginalColor, OriginalEmoji)]
        }))
        await wait(2500)

        const filter = m => !m.author.bot && m.author.id === interaction.user.id && m.channel.id === interaction.channel.id

        while (!over) {
            //Every 20 questions: level up
            if (count % 20 === 0) {
                count = 0
                level++
            }
            RunTime = SetTime(Difficulty, MsgCount, level)

            //Difficulty up every 2 levels from level 4 (until Asian)
            if (count === 0 && level === ReqLevel && Difficulty !== Difficulties[6]) {
                Difficulty = Difficulties[Difficulties.indexOf(Difficulty) + 1]
                DifficultyKey = Capital(Difficulty)
                KeyTime = Timer[Difficulties.indexOf(Difficulty)], Color = ColorList[Difficulties.indexOf(Difficulty)], Emoji = EmojiList[Difficulties.indexOf(Difficulty)]
                RunTime = SetTime(Difficulty, MsgCount, level)
                await Send({
                    embeds: [Embed(vi
                        ? `## Lên Độ Khó!\n**Độ Khó** \`${DifficultyKey}\` | **Thời Gian Trả Lời** \`${RunTime}s\`\nChúc may mắn nhé! Vẫn câu nói cũ: làm ơn **đừng** có dùng các công cụ hỗ trợ tính toán như **máy tính, bot, A.I, người dùng khác, v.v.**, và Sensei chỉ có \`3\` Lượt thôi đấy nhé!\n> Ghi chú: **Kết Quả Cuối Cùng** vẫn tính điểm theo độ khó Sensei chọn lúc đầu (${OfficialKey}).`
                        : `## Difficulty Up!\n**Difficulty** \`${DifficultyKey}\` | **Attempt Timer** \`${RunTime}s\`\nGood Luck! Still on the same sentence: please **don't** use any form of calculation helpers like **caculator, bots, A.I, other ppl, etc.**, and you only have \`3\` Attempts!\n> Note: **The Final Result** is the original difficulty you put (${OfficialKey}) as the scoring method.`)]
                })
                ReqLevel = ReqLevel + 2
                await wait(2500)
            }

            //More time on odd levels from level 3 (until CapLevel, after that nothing changes anymore)
            if (count === 0 && level > 2 && level % 2 === 1 && level <= QM.CapLevel) {
                RunTime = SetTime(Difficulty, MsgCount, level)
                await Send({
                    embeds: [Embed(vi
                        ? `## Thời Gian Được Kéo Dài!\n**Độ Khó** \`${DifficultyKey}\` | **Thời Gian Trả Lời** \`${RunTime}s\`\nChúc may mắn nhé! Vẫn câu nói cũ: làm ơn **đừng** có dùng các công cụ hỗ trợ tính toán như **máy tính, bot, A.I, người dùng khác, v.v.**, và Sensei chỉ có \`3\` Lượt thôi đấy nhé!\n> Ghi chú: **Kết Quả Cuối Cùng** vẫn tính điểm theo độ khó Sensei chọn lúc đầu (${OfficialKey}).`
                        : `## Timer Range Extended!\n**Difficulty** \`${DifficultyKey}\` | **Attempt Timer** \`${RunTime}s\`\nGood Luck! Still on the same sentence: please **don't** use any form of calculation helpers like **caculator, bots, A.I, other ppl, etc.**, and you only have \`3\` Attempts!\n> Note: **The Final Result** is the original difficulty you put (${OfficialKey}) as the scoring method.`)]
                })
                await wait(2500)
            }

            const Eqt = CreateEqt(level, Difficulty)
            ReplyMsg = await Send({
                embeds: [Embed(vi
                    ? `**Độ Khó** \`${DifficultyKey}\` | **Level** \`${level}\` | **Câu** \`${count + 1}\` | **Điểm** \`${score}\` \n\`\`\`js\n${Eqt.Text}\`\`\``
                    : `**Difficulty** \`${DifficultyKey}\` | **Level** \`${level}\` | **Question** \`${count + 1}\` | **Score** \`${score}\` \n\`\`\`js\n${Eqt.Text}\`\`\``)]
            })
            const QstTime = ReplyMsg.createdTimestamp

            //Wait for the answer (every message counts as an attempt)
            let solved = false
            while (!solved) {
                const collected = await interaction.channel.awaitMessages({ filter, time: Number(RunTime) * 1000, errors: ['time'], max: 1 }).catch(() => null)

                if (over) return
                //Time's up / gave up / 3 wrong attempts -> Game Over (no message at all = the channel is gone)
                const Answer = collected?.first()
                if (!Answer) {
                    over = true
                    const GameOver = (Note = '') => ({
                        embeds: [Embed(vi
                            ? `## Trò Chơi Kết Thúc!\n**Độ Khó** \`${OfficialKey}\` | **Level** \`${level}\` | **Câu** \`${count + 1}\` | **Điểm** \`${score}\` \n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\`\`\`${Note}`
                            : `## Game Over!\n**Difficulty** \`${OfficialKey}\` | **Level** \`${level}\` | **Question** \`${count + 1}\` | **Score** \`${score}\` \n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\`\`\`${Note}`,
                            OriginalColor, OriginalEmoji)]
                    })
                    //The result first, the database after: the best score (/quick-math-top) and the cooldown
                    const message = await ReplyMsg.edit(GameOver()).catch(() => Send(GameOver())).catch(() => null)
                    const [saved] = await Promise.all([
                        game.End(Finish(message, (NewBest) => GameOver((NewBest) ? BestLine(vi) : ''))),
                        SetCooldown(interaction.user.id, 'QuickMath', Clock.Now() + QM.Cooldown).catch(err => Log.Error('/quick-math: cooldown not saved:', err))
                    ])
                    if (saved?.value) await message?.edit(GameOver(BestLine(vi))).catch(() => {})
                    if (!saved && score > 0) await message?.edit(GameOver(vi ? '\n> <:seiaehem:1244128370669650060> Em chưa lưu được điểm này, em sẽ tự thử lại sau nhé.' : '\n> <:seiaehem:1244128370669650060> I couldn\'t save this score yet, I\'ll try again by myself.')).catch(() => {})
                    return
                }

                const content = Answer.content
                if (IsCorrect(content, Eqt)) {
                    correct++
                    //Both times come from Discord (question posted -> answer sent), so a wrong phone clock
                    //can't make the time negative (= free points) or too long
                    const SentAt = Answer.createdTimestamp ?? Clock.Now()
                    const TimeScore = Math.max((SentAt - QstTime) / 1000, 0).toFixed(2)
                    const scoreadd = AnswerPoints(OriginalDiff, correct, 1 - TimeScore / RunTime, MsgCount).toFixed(1)
                    score = Number((score + Number(scoreadd)).toFixed(1))
                    Did.Score = score
                    //First attempts only: the time of the others doesn't start with the question
                    if (MsgCount === 1) {
                        Did.Fastest = Math.min(Did.Fastest, Number(TimeScore))
                        Did.Left = Math.min(Did.Left, RunTime - TimeScore)
                    }
                    game.Save({ Data: { ...State(), Question: Math.min(count + 2, 20) } })

                    await ReplyMsg.edit({
                        embeds: [Embed(vi
                            ? `**Độ khó** \`${DifficultyKey}\` | **Level** \`${level}\` | **Câu** \`${count + 1}\` | **Điểm** \`${score}\` \`(+${scoreadd})\`\n> **Thời Gian Giải** \`${TimeScore}s\` | **Số Lượt Đã Dùng** \`${MsgCount}\`\n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\n\`\`\``
                            : `**Difficulty** \`${DifficultyKey}\` | **Level** \`${level}\` | **Question** \`${count + 1}\` | **Score** \`${score}\` \`(+${scoreadd})\`\n> **Solving Time** \`${TimeScore}s\` | **Attempts Used** \`${MsgCount}\`\n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\n\`\`\``)]
                    }).catch(() => {})

                    MsgCount = 1
                    count++
                    solved = true
                } else {
                    MsgCount++
                    RunTime = SetTime(Difficulty, MsgCount, level)
                    if (content.trim().toLowerCase() === 'stop') {
                        MsgCount = 4
                        RunTime = 0.0001
                    }
                }
            }
        }
    }
}

// A game Seia couldn't finish (doc of Database/Fun/running-game.js): its best score, then its message in the channel (null = too old for one)
async function SettleSolo(interaction, doc, channel) {
    const { Difficulty, Level, Score } = doc.Data
    const NewBest = await SaveBestScore({ GuildID: doc.GuildID, UserID: doc.UserID, GameKey: Capital(Difficulty), Level, Score, Date: doc.SavedAt })
    await channel?.send({ embeds: [InterruptedEmbed(interaction, (doc.LangKey === 'vi'), { ...doc.Data, closed: true }, NewBest)], allowedMentions: { parse: [] } })
}

module.exports = { PlaySolo, SettleSolo, SaveBestScore }
