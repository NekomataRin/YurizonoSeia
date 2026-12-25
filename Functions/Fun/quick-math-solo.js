const wait = require('node:timers/promises').setTimeout

const { SetCooldown } = require('../../Utils/cooldown')
const Clock = require('../../Utils/clock')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')
const { CreateEqt, IsCorrect, SetTime, AttemptsCalc } = require('./quick-math')
const { GameEmbed, Capital } = require('./quick-math-setup')
const QuickMathDb = require('../../Database/Fun/quickmath')

const { Difficulties, Timer, Emojis: EmojiList, Colors: ColorList } = QM

/*
/quick-math mode:Single Player: question after question, harder and harder, until the time is up, 3 wrong answers or "stop".
The score and the best score per server + starting difficulty (/quick-math-top) work like before the multiplayer mode.
OriginalDiff = the difficulty picked in the setup card ('easy'...)
*/
async function PlaySolo(interaction, LangKey, OriginalDiff) {
    const vi = (LangKey === 'vi')
    const OfficialKey = Capital(OriginalDiff)
    const OriginalColor = ColorList[Difficulties.indexOf(OriginalDiff)]
    const OriginalEmoji = EmojiList[Difficulties.indexOf(OriginalDiff)]

    let Difficulty = OriginalDiff, DifficultyKey = OfficialKey
    let KeyTime = Timer[Difficulties.indexOf(Difficulty)], Color = OriginalColor, Emoji = OriginalEmoji
    let level = 0, count = 0, MsgCount = 1, score = 0, eqtcount = 1, ReqLevel = 4, RunTime

    // Follow-ups stop working after 15 minutes, long games continue as normal messages
    const Send = async (payload) => interaction.followUp(payload).catch(() => interaction.channel.send(payload))
    const Embed = (desc, color = Color, emoji = Emoji) => GameEmbed(interaction, Difficulty, desc, color)
        .setTitle(`${emoji} **Minigame - QuickMath**`)

    //The setup card (Components V2) becomes the start of the game
    await interaction.editReply(V2({
        embeds: [Embed(vi
            ? `**Độ khó** \`${OfficialKey}\` | **Thời Gian Trả Lời** \`${KeyTime}s\`\nChúc may mắn nhé! Để có trải nghiệm tốt nhất, làm ơn **đừng** có dùng các công cụ hỗ trợ tính toán như **máy tính, bot, A.I, người dùng khác, v.v.**\n> Ghi chú:\n> 1. Sensei có thể ghi đáp án với tối đa \`2 chữ số thập phân\`\n> 2. Nếu muốn bỏ cuộc, chỉ cần ghi \`stop\` để dừng cuộc chơi tại đây.\n> 3. **Thời Gian Trả Lời** sẽ bị giảm dần sau mỗi **Lượt**, ngay cả khi Sensei chat, nó cũng tính vào **Lượt** của Sensei. Sensei chỉ có \`3\` Lượt thôi đấy`
            : `**Difficulty** \`${OfficialKey}\` | **Attempt Timer** \`${KeyTime}s\`\nGood Luck! For the best experiences, please **don't** use any form of calculation helpers like **caculator, bots, A.I, other ppl, etc.**\n> Notes:\n> 1. You can write \`2 Digits Decimal Number\` for your answer\n> 2. If you Give Up, just write \`stop\` to stop the game.\n> 3. **Attempt Timer** will be decreased on each **Attempt**, even if you chat, it counts as an **Attempt**. You only have \`3\` Attempts`,
            OriginalColor, OriginalEmoji)]
    }))
    await wait(2500)

    const filter = m => !m.author.bot && m.author.id === interaction.user.id && m.channel.id === interaction.channel.id

    while (true) {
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
        const ReplyMsg = await Send({
            embeds: [Embed(vi
                ? `**Độ Khó** \`${DifficultyKey}\` | **Level** \`${level}\` | **Câu** \`${count + 1}\` | **Điểm** \`${score}\` \n\`\`\`js\n${Eqt.Text}\`\`\``
                : `**Difficulty** \`${DifficultyKey}\` | **Level** \`${level}\` | **Question** \`${count + 1}\` | **Score** \`${score}\` \n\`\`\`js\n${Eqt.Text}\`\`\``)]
        })
        const QstTime = ReplyMsg.createdTimestamp

        //Wait for the answer (every message counts as an attempt)
        let solved = false
        while (!solved) {
            const collected = await interaction.channel.awaitMessages({ filter, time: Number(RunTime) * 1000, errors: ['time'], max: 1 }).catch(() => null)

            //Time's up / gave up / 3 wrong attempts -> Game Over
            if (!collected) {
                await SetCooldown(interaction.user.id, 'QuickMath', Clock.Now() + QM.Cooldown)

                //Best score per server + difficulty (for /quick-math-top)
                let NewBest = false
                if (score > 0) {
                    const BestFilter = { GuildID: interaction.guild.id, UserID: interaction.user.id, GameKey: OfficialKey }
                    const best = await QuickMathDb.findOne(BestFilter).lean()
                    if (!best || score > Number(best.Score)) {
                        await QuickMathDb.updateOne(BestFilter, { $set: { Level: level, Score: score, Date: Clock.Now() } }, { upsert: true })
                        NewBest = true
                    }
                }

                await ReplyMsg.edit({
                    embeds: [Embed(vi
                        ? `## Trò Chơi Kết Thúc!\n**Độ Khó** \`${OfficialKey}\` | **Level** \`${level}\` | **Câu** \`${count + 1}\` | **Điểm** \`${score}\` \n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\`\`\`${NewBest ? '\n> <a:LYG_Star:1084085189174632538> **Kỷ lục mới!** Xem bảng xếp hạng bằng `/quick-math-top`' : ''}`
                        : `## Game Over!\n**Difficulty** \`${OfficialKey}\` | **Level** \`${level}\` | **Question** \`${count + 1}\` | **Score** \`${score}\` \n\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\`\`\`${NewBest ? '\n> <a:LYG_Star:1084085189174632538> **New best score!** See the leaderboard with `/quick-math-top`' : ''}`,
                        OriginalColor, OriginalEmoji)]
                }).catch(() => {})
                return
            }

            const Answer = collected.first()
            const content = Answer.content
            if (IsCorrect(content, Eqt)) {
                eqtcount++
                //Both times come from Discord (question posted -> answer sent), so a wrong phone clock
                //can't make the time negative (= free points) or too long
                const SentAt = Answer.createdTimestamp ?? Clock.Now()
                const TimeScore = Math.max((SentAt - QstTime) / 1000, 0).toFixed(2)
                const scoreadd = Math.max(Number(eqtcount + (1 - (TimeScore / RunTime)) * Number(Difficulties.indexOf(Difficulty) + 1) * AttemptsCalc(OriginalDiff, MsgCount)), 0).toFixed(1)
                score = Number((score + Number(scoreadd)).toFixed(1))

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

module.exports = { PlaySolo }
