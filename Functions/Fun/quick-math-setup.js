const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { NotYours, Answered, Put } = require('../../Utils/buttons')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')

/*
The setup card of /quick-math (Components V2, like Iochi Mari's /song-guess):
difficulty (both modes), then the time per question and the number of questions (multiplayer only).
Single player starts as soon as a difficulty is picked, multiplayer when the host presses [Start].
*/
const IDLE_MS = 60000
const Capital = (d) => d[0].toUpperCase() + d.slice(1)

// The embed of every /quick-math message: emoji + colour of the difficulty (Seia + white before one is picked)
function GameEmbed(interaction, Difficulty, desc, Color) {
    const i = QM.Difficulties.indexOf(Difficulty)
    return SeiaEmbed(interaction, Color ?? QM.Colors[i] ?? 'White')
        .setTitle(`${QM.Emojis[i] ?? '<:seiaheh:1244128244664504392>'} **Minigame - QuickMath**`)
        .setDescription(desc)
}

// pick = { difficulty, time, questions }: null = nothing picked (time: the Timer of the difficulty)
function SetupRows(vi, multi, pick) {
    const Menu = (id, placeholder, options) => new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(id).setPlaceholder(placeholder).addOptions(options))
    const rows = [Menu('qm:diff', vi ? 'Độ khó' : 'Difficulty', QM.Difficulties.map((d, i) => ({
        label: (vi) ? `[${Capital(d)}] ${QM.NamesVi[i]}` : `[${Capital(d)}]`, value: d, emoji: QM.Emojis[i], default: d === pick.difficulty,
        description: [
            ...(multi) ? [] : [vi ? `${QM.Choices[i]} đáp án` : `${QM.Choices[i]} choices`],
            vi ? `${QM.Timer[i]} giây mỗi câu • hệ số điểm x${QM.MultiList[i]}` : `${QM.Timer[i]}s per question • score x${QM.MultiList[i]}`
        ].join(' • ')
    })))]
    if (multi) {
        const own = (pick.difficulty) ? QM.Timer[QM.Difficulties.indexOf(pick.difficulty)] : null
        rows.push(
            Menu('qm:time', vi ? `Thời gian: ${(own) ? `${own} giây (mặc định)` : 'mặc định của độ khó'}` : `Time: ${(own) ? `${own}s (default)` : 'default of the difficulty'}`, [
                { label: vi ? 'Mặc định của độ khó' : 'Default of the difficulty', value: 'default', description: (own) ? (vi ? `${own} giây mỗi câu` : `${own} seconds per question`) : undefined },
                ...QM.Times.map(t => ({ label: vi ? `${t} giây` : `${t} seconds`, value: String(t), default: t === pick.time }))
            ]),
            Menu('qm:count', vi ? `Số câu: ${QM.DefaultQuestions} (mặc định)` : `No. of questions: ${QM.DefaultQuestions} (default)`,
                QM.Questions.map(n => ({ label: vi ? `${n} câu` : `${n} questions`, value: String(n), default: n === pick.questions })))
        )
    }
    const buttons = new ActionRowBuilder()
    if (multi) buttons.addComponents(new ButtonBuilder().setCustomId('qm:start').setLabel(vi ? '| Bắt đầu' : '| Start').setEmoji('1416618244281991258').setStyle(ButtonStyle.Secondary).setDisabled(!pick.difficulty))
    buttons.addComponents(new ButtonBuilder().setCustomId('qm:cancel').setLabel(vi ? '| Huỷ' : '| Cancel').setEmoji('1519644173118996550').setStyle(ButtonStyle.Secondary))
    return [...rows, buttons]
}

function SetupCard(interaction, vi, multi, pick) {
    const i = QM.Difficulties.indexOf(pick.difficulty)
    const text = [
        (multi)
            ? (vi ? 'Sensei là chủ phòng! Sensei thiết lập ván chơi rồi bấm **Bắt đầu** nhé.' : 'You are the host, Sensei! Please set up the game, then press **Start**.')
            : (vi ? 'Trắc nghiệm nhé: mỗi câu chỉ có một đáp án đúng. Sensei muốn chơi độ khó nào? Ván chơi bắt đầu ngay khi Sensei chọn.' : 'Multiple choice: only one answer of each question is right. Which difficulty would you like, Sensei? The game starts as soon as you pick one.'),
        `▸ **${vi ? 'Chế độ' : 'Mode'}:** \`${(multi) ? (vi ? 'Nhiều Người' : 'Multiplayer') : (vi ? 'Chơi Đơn' : 'Single Player')}\``,
        `▸ **${vi ? 'Độ khó' : 'Difficulty'}:** ${(pick.difficulty) ? `\`${Capital(pick.difficulty)}\`` : (vi ? '`chưa chọn`' : '`not picked yet`')}`
    ]
    if (multi) {
        const own = (i >= 0) ? QM.Timer[i] : null
        text.push(
            `-# ───── ${vi ? 'Chỉ khi chơi nhiều người' : 'Multiplayer only'} ─────`,
            `▸ **${vi ? 'Thời gian' : 'Time'}:** ${(pick.time) ? `\`${pick.time}s\` ${vi ? 'mỗi câu' : 'per question'}` : (own) ? `\`${own}s\` ${vi ? 'mỗi câu (mặc định)' : 'per question (default)'}` : (vi ? '`mặc định của độ khó`' : '`default of the difficulty`')}`,
            `▸ **${vi ? 'Số câu' : 'No. of Questions'}:** \`${pick.questions ?? QM.DefaultQuestions}\`${(pick.questions) ? '' : (vi ? ' (mặc định)' : ' (default)')}`
        )
    }
    return V2({ embeds: [GameEmbed(interaction, pick.difficulty, text.join('\n'))], components: SetupRows(vi, multi, pick) })
}

// -> { difficulty ('easy'...), time (s), questions }, or null when cancelled / timed out (the card already says so)
async function SetupGame(interaction, LangKey, multi) {
    const vi = (LangKey === 'vi')
    const pick = { difficulty: null, time: null, questions: null }
    const message = await interaction.editReply(SetupCard(interaction, vi, multi, pick))
    const result = () => ({
        difficulty: pick.difficulty,
        time: pick.time ?? QM.Timer[QM.Difficulties.indexOf(pick.difficulty)],
        questions: pick.questions ?? QM.DefaultQuestions
    })

    //One card after the other, always the newest choice. A game only starts once the last one is there: else that card could reach Discord
    //later than the game and lie on top of it, with dead buttons
    let showing = Promise.resolve(), done = false
    const Show = (i, Card) => {
        const answered = Answered(i)
        return showing = showing.then(() => (Card) ? Put(answered, (p) => interaction.editReply(p), Card()) : answered).catch(() => {})
    }

    return new Promise(resolve => {
        const collector = message.createMessageComponentCollector({ idle: IDLE_MS })
        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) return void NotYours(i)
            if (done) return void Answered(i)
            const value = i.values?.[0]
            if (i.customId === 'qm:diff' && QM.Difficulties.includes(value)) pick.difficulty = value
            if (i.customId === 'qm:time') pick.time = QM.Times.find(t => String(t) === value) ?? null
            if (i.customId === 'qm:count') pick.questions = QM.Questions.find(n => String(n) === value) ?? null

            //resolve before stop(): stop() fires 'end' right away
            if (i.customId === 'qm:cancel') {
                done = true
                await Show(i, () => V2({ embeds: [GameEmbed(interaction, null, vi ? 'Vâng, để lần sau nhé Sensei!' : 'Okay, Sensei. Maybe next time!', 'Grey')] }))
                resolve(null)
                return collector.stop('cancelled')
            }
            if (pick.difficulty && (i.customId === 'qm:start' || !multi)) {
                done = true
                await Show(i)
                resolve(result())
                return collector.stop('started')
            }
            Show(i, () => SetupCard(interaction, vi, multi, pick))
        })
        collector.on('end', async (_, reason) => {
            if (reason === 'idle') {
                await interaction.editReply(V2({
                    embeds: [GameEmbed(interaction, null, vi ? 'Sensei chưa thiết lập xong ván chơi, mở lại lệnh giúp em nhé!' : 'Sensei, the game wasn\'t set up in time, please use the command again!', 'Red')]
                })).catch(() => {})
            }
            resolve(null)
        })
    })
}

module.exports = { SetupGame, GameEmbed, Capital }
