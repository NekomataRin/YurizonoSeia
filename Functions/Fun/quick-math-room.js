const { ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js')
const wait = require('node:timers/promises').setTimeout

const { SetCooldown } = require('../../Utils/cooldown')
const { LocaleLang } = require('../../Utils/language')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')
const { CreateEqt, IsCorrect, MultiOf, AnswerPoints } = require('./quick-math')
const { GameEmbed, Capital } = require('./quick-math-setup')
const { StartGame, Sender, SendLate } = require('./running-games')
const { Answers } = require('./answers')
const { RankingImage } = require('../Images/ranking')
const { NameOf } = require('../Images/panels')

/*
/quick-math mode:Multiplayer, the same rules as Iochi Mari's /song-guess multiplayer:
everyone in the channel types answers, the first right one takes the question. The difficulty never goes up (level 1).
The ranking is only shown at the end (a picture, plain panels), nothing of it is saved. While the game runs a copy is kept in the
database (running-games.js): when something breaks or Seia is closed, the ranking so far is still shown (SettleRoom after a restart).
*/
const QUIET = 3             // questions in a row without any answer: everyone left, the game stops
const PAUSE = 3500          // ms between two questions
const AvatarSize = { extension: 'png', forceStatic: true, size: 128 }
// Only messages that look like a number are answers ("12", "-3.5", "3,75", ".5"), the rest is chat
const LooksLikeAnswer = (text) => /^\s*[+-]?(\d+([.,]\d*)?|[.,]\d+)\s*$/.test(text)
const Round = (n) => Math.round(n * 10) / 10
// "1,234.5"
const Show = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

// Score of a perfect game: 500 on Easy, 1,000 on Normal... 10,000 on Asian
const PerfectOf = (Difficulty) => QM.MaxScore * MultiOf(Difficulty)

// Single player points of a right answer (no attempts part, that is the accuracy here) scaled to the game: all `questions`
// solved at once = PerfectOf. correct = right answers of that player with this one, seconds = solving time,
// time = seconds per question. Not rounded, before the accuracy
function PointsOf(Difficulty, questions, correct, seconds, time) {
    const perfect = questions * (questions + 1) / 2 + questions * 2       // sum of the (correct + 1 + 1) at x1
    return AnswerPoints(Difficulty, correct, 1 - seconds / time) * QM.MaxScore / perfect
}

// Players { correct, guesses, points, seconds } -> sorted [{ ...player, accuracy, score, average }]
// score = points × accuracy. Never a shared rank, same score: more right answers, then the faster one, then fewer answers,
// then whoever answered first (the order of `players`, sort keeps it)
function Ranking(players) {
    return [...players].map(p => {
        const accuracy = (p.guesses) ? p.correct / p.guesses : 0
        return { ...p, accuracy, average: (p.correct) ? p.seconds / p.correct : null, score: Round(p.points * accuracy) }
    }).sort((a, b) => b.score - a.score || b.correct - a.correct || (a.average ?? Infinity) - (b.average ?? Infinity) || a.guesses - b.guesses)
}

// One question: resolves with { winner: message } | { skip: true } | { stop: true } | {} (time is up).
// inbox = Answers() of this game, onGuess(message, right) is called for every answer
function WaitRoom(interaction, message, { time, Eqt, inbox, onGuess }) {
    return new Promise(resolve => {
        let done = false
        const pressed = message.createMessageComponentCollector({ time: time + 5000 })
        const finish = (value) => {
            if (done) return
            done = true
            resolve(value)          //before stop(): stop() fires 'end' right away
            inbox.Skip()
            pressed.stop('done')
        }
        const Read = async () => {
            const end = performance.now() + time, last = message.createdTimestamp + time
            while (!done) {
                const m = await inbox.Next(message, Math.max(end - performance.now(), 0), last)
                if (!m) return finish({})
                if (done) return
                const right = IsCorrect(m.content, Eqt)
                onGuess(m, right)
                if (right) finish({ winner: m })
            }
        }
        Read().catch(err => {
            Log.Error('/quick-math multiplayer: answers not read:', err)
            finish({})
        })
        pressed.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) {
                const theirs = (LocaleLang(i) === 'vi')
                return void i.reply({ content: theirs ? 'Chỉ chủ phòng mới bấm được mấy nút này thôi, Sensei gõ đáp án vào chat nhé!' : 'Only the host can press these buttons, Sensei. Please type your answer in the chat!', flags: MessageFlags.Ephemeral }).catch(() => {})
            }
            await i.deferUpdate().catch(() => {})
            finish((i.customId === 'qm-room:stop') ? { stop: true } : { skip: true })
        })
    })
}

/*
The final ranking -> { embeds, files }, null when nobody answered. Also for a game that was cut short.
done = finished questions, ending = why it stopped early, picture: false = as text (quicker, Seia is being closed)
*/
async function FinalMessage(interaction, LangKey, { difficulty, questions, done, players, ending = null, picture = true }) {
    const vi = (LangKey === 'vi'), Key = Capital(difficulty), ranking = Ranking(players)
    const Embed = (desc, color) => GameEmbed(interaction, difficulty, desc, color)
    const head = vi
        ? `\n▸ **Chủ phòng:** ${interaction.user}\n▸ **Độ Khó:** \`${Key}\`\n▸ **Số Câu:** \`${done}/${questions}\`${(ending) ? ` (${ending})` : ''}\n▸ **Người Chơi:** \`${ranking.length}\``
        : `\n▸ **Host:** ${interaction.user}\n▸ **Difficulty:** \`${Key}\`\n▸ **Questions:** \`${done}/${questions}\`${(ending) ? ` (${ending})` : ''}\n▸ **Players:** \`${ranking.length}\``
    if (!ranking.length) return { embeds: [Embed(`${vi ? 'Lần này chẳng ai trả lời cả... Đợi mọi người đông đủ rồi mình chơi lại nhé!' : 'Nobody answered this time... Let\'s play again when everyone is here!'}${head}`, 'Grey')], files: [] }

    const best = (ranking[0].score > 0)
        ? (vi ? `Chúc mừng <@${ranking[0].id}>! Cảm ơn mọi người đã chơi nha~` : `Congratulations, <@${ranking[0].id}>! Thank you all for playing~`)
        : (vi ? 'Ván này khó thật đấy... Cảm ơn mọi người đã chơi nha~' : 'What a difficult game... Thank you all for playing~')
    let image = null
    if (picture) try {
        const rows = ranking.slice(0, 10).map((p, i) => ({
            rank: i + 1, name: p.name, avatarUrl: p.avatarUrl,
            sub: vi
                ? `giải ${p.correct} / ${done} câu${(p.average === null) ? '' : `  ·  trung bình ${p.average.toFixed(2)}s`}`
                : `${p.correct} / ${done} solved${(p.average === null) ? '' : `  ·  ${p.average.toFixed(2)}s on average`}`,
            stat: { label: `${vi ? 'Chính xác' : 'Accuracy'} ${p.correct} / ${p.guesses}`, value: `${Math.round(p.accuracy * 100)}%`, ratio: p.accuracy },
            score: Show(p.score)
        }))
        image = await RankingImage({ rows, title: 'Quick Math', vi, more: Math.max(ranking.length - 10, 0), file: 'quick-math-ranking.jpg' })
    } catch (err) {
        Log.Error('/quick-math multiplayer: ranking picture failed:', err)
    }
    const list = (image) ? '' : `\n\n${ranking.slice(0, 10).map((p, i) => `\`#${i + 1}\` <@${p.id}> **${Show(p.score)}** (${p.correct}/${p.guesses})`).join('\n')}`
    const Final = Embed(`${best}\n## ${vi ? 'Bảng Xếp Hạng' : 'Final Ranking'}${head}${list}`, 'Gold')
    if (image) Final.setImage(image[1])
    return { embeds: [Final], files: (image) ? [image[0]] : [] }
}

// Why a game was cut short, and the question that was being asked then (its buttons go away)
// (every question finished = nothing was cut short, only the ranking was still missing)
const ClosedText = (vi, done, questions) => (done >= questions) ? null : vi ? `ván bị gián đoạn ở câu ${done + 1}, em bị tắt giữa chừng` : `cut short at question ${done + 1}, I was closed in the middle of it`
const ClosedQuestion = (interaction, vi, difficulty) => V2({ embeds: [GameEmbed(interaction, difficulty, vi ? 'Ván bị gián đoạn ở câu này, em xin lỗi mọi người...' : 'The game was cut short at this question, I\'m sorry, everyone...', 'Grey')], allowedMentions: { parse: [] } })

// setup = { difficulty, time, questions }
async function PlayRoom(interaction, LangKey, { difficulty, time, questions }) {
    const vi = (LangKey === 'vi'), Key = Capital(difficulty)
    const quiet = { allowedMentions: { parse: [] } }        //names are shown, nobody gets pinged
    const Send = Sender(interaction)
    // -> the message, undefined when it was refused
    const Edit = (message, payload) => message.edit(payload).catch((err) => void Log.Error('/quick-math multiplayer: edit refused:', err))
    const Embed = (desc, color) => GameEmbed(interaction, difficulty, desc, color)

    const players = new Map()
    const PlayerOf = (m) => {
        if (!players.has(m.author.id)) players.set(m.author.id, { id: m.author.id, correct: 0, guesses: 0, points: 0, seconds: 0 })
        //Server nickname + avatar first, then the user's own
        return Object.assign(players.get(m.author.id), {
            name: NameOf(m.member, m.author, m.author.id),
            avatarUrl: (m.member ?? m.author).displayAvatarURL(AvatarSize)
        })
    }
    const Settings = vi
        ? `**Độ Khó** \`${Key}\` | **Thời Gian** \`${time}s\` | **Số Câu** \`${questions}\``
        : `**Difficulty** \`${Key}\` | **Time** \`${time}s\` | **Questions** \`${questions}\``
    const Notes = vi
        ? `Chúc mọi người may mắn! Làm ơn **đừng** dùng các công cụ hỗ trợ tính toán như **máy tính, bot, A.I, v.v.** nhé\n> **Ghi chú:**\n> 1. Ai trong kênh này cũng chơi được: chỉ cần gõ đáp án vào chat (tối đa 2 chữ số thập phân, \`3,75\` hay \`3.75\` đều được).\n> 2. Người trả lời đúng đầu tiên sẽ ăn câu đó. Trả lời càng nhanh thì càng được nhiều điểm (ván hoàn hảo là \`${PerfectOf(difficulty).toLocaleString('en-US')}\` điểm).\n> 3. Trả lời bao nhiêu lần cũng được, nhưng điểm sẽ được nhân với **độ chính xác** (số câu đúng / số lần trả lời). Tin nhắn không phải là số thì không tính.\n> 4. Chỉ chủ phòng mới bấm được **Bỏ qua** (câu tiếp theo) và **Dừng** (kết thúc ván).`
        : `Good luck, everyone! Please **don't** use any calculation helpers like **calculators, bots, A.I., etc.**\n> **Notes:**\n> 1. Everyone in this channel can play: just type the answer in the chat (2 decimals at most, \`3,75\` or \`3.75\` both work).\n> 2. The first right answer takes the question. The faster you are, the more points you get (a perfect game is \`${PerfectOf(difficulty).toLocaleString('en-US')}\` points).\n> 3. You can answer as often as you like, but your score is multiplied by your **accuracy** (right answers / answers). Messages that aren't a number don't count.\n> 4. Only the host can press **Skip** (next question) and **Stop** (end the game).`

    let played = 0, done = 0, silent = 0, ending = null, broken = false, over = false, asking = false, message = null
    const Copy = () => ({ MessageID: message?.id ?? null, Data: { difficulty, questions, done, asking, players: [...players.values()].map(p => ({ ...p })) } })
    //Seia is being closed: the ranking so far, as text to be quick. Not sent in time = the copy stays, SettleRoom does it at the next start
    const Interrupted = async () => {
        if (over) return
        over = true
        inbox.Close()
        const Question = (asking) ? message?.edit(ClosedQuestion(interaction, vi, difficulty)).catch(() => {}) : null
        if (players.size) await Send({ ...await FinalMessage(interaction, LangKey, { difficulty, questions, done, players: players.values(), ending: ClosedText(vi, done, questions), picture: false }), ...quiet })
        await Promise.all([Question, game.End()])
    }
    //Only messages that look like a number are answers, the rest is chat
    const inbox = Answers(interaction.channel, m => !m.author.bot && LooksLikeAnswer(m.content))
    const game = StartGame(interaction.id, { Kind: 'room', GuildID: interaction.guild.id, ChannelID: interaction.channel.id, UserID: interaction.user.id, LangKey }, Interrupted)

    //The setup card (Components V2) becomes the start of the game
    await interaction.editReply(V2({ embeds: [Embed(`▸ **${vi ? 'Chủ phòng' : 'Host'}:** ${interaction.user}\n${Settings}\n\n${Notes}`)], ...quiet }))
    await wait(5000)

    while (played < questions && !ending && !over) try {
        const Eqt = CreateEqt(1, difficulty)
        played++
        const Info = vi ? `**Độ Khó** \`${Key}\`\n> **Câu** \`${played}/${questions}\`` : `**Difficulty** \`${Key}\`\n> **Question** \`${played}/${questions}\``
        const rows = [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('qm-room:skip').setLabel(vi ? '| Bỏ qua' : '| Skip').setEmoji('1086297678624854077').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('qm-room:stop').setLabel(vi ? '| Dừng' : '| Stop').setEmoji('1519644173118996550').setStyle(ButtonStyle.Secondary)
        )]
        message = await Send(V2({
            embeds: [Embed(`${vi ? 'Mọi người ơi, kết quả của phép tính này là bao nhiêu? Gõ đáp án vào chat nhé!' : 'What\'s the answer, everyone? Type it in the chat!'}\n${Info}\n> **${vi ? 'Hết giờ' : 'Time is up'}** <t:${Math.floor(Clock.Now() / 1000) + time}:R>\n\`\`\`js\n${Eqt.Text}\`\`\``)],
            components: rows, ...quiet
        }))
        const start = message.createdTimestamp ?? Clock.Now()
        asking = true
        game.Save(Copy())

        let guessed = false
        const end = await WaitRoom(interaction, message, {
            time: time * 1000, Eqt, inbox,
            onGuess: (m, right) => {
                guessed = true
                const p = PlayerOf(m)
                p.guesses++
                if (right) p.correct++
            }
        })

        if (over) return
        asking = false
        done++
        let result, color
        if (end.winner) {
            //Both times come from Discord (question posted -> answer sent), so a wrong phone clock can't skew them
            const p = players.get(end.winner.author.id), seconds = Math.max((end.winner.createdTimestamp ?? Clock.Now()) - start, 0) / 1000
            const points = PointsOf(difficulty, questions, p.correct, seconds, time)
            p.points += points
            p.seconds += seconds
            result = [vi ? 'Chính xác!' : 'That\'s right!', Info, `> **${vi ? 'Người giải' : 'Solved by'}** <@${p.id}> \`+${Show(points)}\``, `> **${vi ? 'Thời Gian Giải' : 'Solving Time'}** \`${seconds.toFixed(2)}s\``]
        } else {
            const why = (end.stop)
                ? (vi ? 'Chủ phòng đã dừng ván chơi ở đây.' : 'The host stopped the game here.')
                : (end.skip) ? (vi ? 'Chủ phòng đã bỏ qua câu này. Đáp án đây nè!' : 'The host skipped this one. Here is the answer!')
                    : (vi ? 'Hết giờ rồi... Không ai giải được câu này cả!' : 'Time is up... Nobody solved this one!')
            result = [why, Info]
            color = 'Grey'
        }
        game.Save(Copy())
        silent = (guessed || end.skip) ? 0 : silent + 1
        if (end.stop) ending = vi ? 'chủ phòng đã dừng' : 'stopped by the host'
        else if (silent >= QUIET && played < questions) ending = vi ? `không ai trả lời suốt ${QUIET} câu` : `nobody answered for ${QUIET} questions`

        const top = Ranking(players.values()).filter(p => p.score > 0).slice(0, 3)
        await Edit(message, V2({
            embeds: [Embed([
                ...result, `\`\`\`js\n${Eqt.Text} = ${Eqt.Answer}\`\`\``,
                ...((top.length) ? top.map((p, i) => `\`#${i + 1}\` <@${p.id}> **${Show(p.score)}**`) : [])
            ].join('\n'), color)],
            ...quiet
        }))
        if (played < questions && !ending) await wait(PAUSE)
    } catch (err) {
        //Discord refuses the messages, or something broke: the players still get their ranking so far
        Log.Error('/quick-math multiplayer stopped:', err)
        broken = true
        ending = vi ? `ván bị gián đoạn ở câu ${played}, có trục trặc nên em không chơi tiếp được` : `cut short at question ${played}, something broke and I couldn't go on`
    }
    if (over) return
    over = true
    inbox.Close()

    //The result first, the database after. Can't be sent: it takes the place of the last question.
    //Nothing goes through (no internet): it's sent later, the copy of the game stays until then
    const Final = await FinalMessage(interaction, LangKey, { difficulty, questions, done, players: players.values(), ending })
    const shown = await Send({ ...Final, ...quiet }).catch(err => {
        Log.Error('/quick-math multiplayer: ranking refused:', err)
        return (message) ? Edit(message, V2({ ...Final, ...quiet })) : null
    })
    await Promise.all([
        game.End((shown) ? null : () => SendLate(interaction.channel, { ...Final, ...quiet })),
        (broken) ? null : SetCooldown(interaction.user.id, 'QuickMath', Clock.Now() + QM.Cooldown).catch(err => Log.Error('/quick-math: cooldown not saved:', err))
    ])
}

// A game Seia couldn't finish (doc of Database/Fun/running-game.js): the ranking so far in its channel (null = too old for one)
async function SettleRoom(interaction, doc, channel) {
    if (!channel) return
    const vi = (doc.LangKey === 'vi'), { difficulty, questions, done, asking, players } = doc.Data
    if (players.length) await channel.send({
        ...await FinalMessage(interaction, doc.LangKey, { difficulty, questions, done, players, ending: ClosedText(vi, done, questions) }),
        allowedMentions: { parse: [] }
    })
    if (asking && doc.MessageID) await channel.messages.edit(doc.MessageID, ClosedQuestion(interaction, vi, difficulty)).catch(() => {})
}

module.exports = { PlayRoom, SettleRoom, PerfectOf, PointsOf, Ranking }
