const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { NotYours, Answered, Put } = require('../../Utils/buttons')
const { V2 } = require('../../Utils/container')
const QM = require('../../Assets/QuickMath/config')
const { Mods, Order, MAX, PickMods, IsEasy, KeyOf, Points, Names, Times } = require('../../Assets/QuickMath/mods')
const QuickMathDb = require('../../Database/Fun/quickmath')
const Log = require('../../Utils/logger')
const { QuickMathSelectImage } = require('../Images/mods-quick-math')
const { ScoreNow } = require('./quick-math')

/*
The setup card of /quick-math (Components V2, like Iochi Mari's /song-guess):
difficulty (both modes), then the mods (single player, v2.8.0, with the mod select as a picture) or the time per question and the number of
questions (multiplayer). It starts with [Start].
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

// pick = { difficulty, mods, time, questions }: null = nothing picked (time: the Timer of the difficulty). cards = part of the mod menu's ID: with the
// same ID Discord keeps showing a mod that had to go
function SetupRows(vi, multi, pick) {
    const Menu = (id, placeholder, options, min = 1, max = 1) => new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(id).setPlaceholder(placeholder).setMinValues(min).setMaxValues(max).addOptions(options))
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
    if (!multi) rows.push(Menu(`qm:mods:${pick.cards}`, vi ? 'Không mod - bấm để chọn mod' : 'No mod - pick some here', Order.map(m => ({
        label: `| ${(vi) ? Mods[m].nameVi : Mods[m].name} (${Times([m])})`, value: m, default: pick.mods.includes(m), description: ((vi) ? Mods[m].descVi : Mods[m].desc).slice(0, 100)
    })), 0, MAX))
    const buttons = new ActionRowBuilder()
    buttons.addComponents(new ButtonBuilder().setCustomId('qm:start').setLabel(vi ? '| Bắt đầu' : '| Start').setEmoji('1416618244281991258').setStyle(ButtonStyle.Secondary).setDisabled(!pick.difficulty))
    buttons.addComponents(new ButtonBuilder().setCustomId('qm:cancel').setLabel(vi ? '| Huỷ' : '| Cancel').setEmoji('1519644173118996550').setStyle(ButtonStyle.Secondary))
    return [...rows, buttons]
}

// more = { Best (GameKey + mods -> score), Picture ([file, address] of the mod select) }, single player only
function SetupCard(interaction, vi, multi, pick, { Best = {}, Picture = null } = {}) {
    const i = QM.Difficulties.indexOf(pick.difficulty)
    const text = [
        (multi)
            ? (vi ? 'Sensei là chủ phòng! Sensei thiết lập ván chơi rồi bấm **Bắt đầu** nhé.' : 'You are the host, Sensei! Please set up the game, then press **Start**.')
            : (vi ? 'Trắc nghiệm nhé: mỗi câu chỉ có một đáp án đúng. Sensei chọn độ khó, muốn khó nhằn hơn thì thêm mod, rồi bấm **Bắt đầu** nhé.' : 'Multiple choice: only one answer of each question is right. Pick a difficulty, add mods if you want it harder, then press **Start**, Sensei.'),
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
    else {
        const best = (pick.difficulty) ? Best[BestKey(Capital(pick.difficulty), KeyOf(pick.mods))] : null
        text.push(
            `▸ **${(pick.mods.length > 1 && !vi) ? 'Mods' : 'Mod'}:** ${Names(pick.mods, vi)}${(pick.mods.length) ? ` • ${vi ? 'hệ số điểm' : 'score'} **${Times(pick.mods)}**` : ''}${(pick.difficulty) ? ` • ${vi ? 'kỷ lục' : 'best'} \`${(best) ? Points(best, pick.mods) : '--'}\`` : ''}`,
            ...pick.out.map(m => `<:SeiaMuted:1244890584276008970> ${vi ? `**${Mods[m].nameVi}** không ghép được với mod vừa chọn nên em bỏ ra rồi nhé.` : `**${Mods[m].name}** doesn't fit with the mod you just picked, so I took it out.`}`),
            ...pick.mods.map(m => `> **${(vi) ? Mods[m].nameVi : Mods[m].name}** \`${Times([m])}\`: ${(vi) ? Mods[m].descVi : Mods[m].desc}`),
            ...(IsEasy(pick.mods)) ? [vi ? '-# Có mod giảm độ khó nên ván này không lên bảng xếp hạng, không tính vào ấn và không có EXP.' : '-# With a mod that makes it easier, this game counts neither for the leaderboard nor for the stamps, and gives no EXP.'] : []
        )
    }
    return V2({ embeds: [GameEmbed(interaction, pick.difficulty, text.join('\n'))], components: SetupRows(vi, multi, pick), ...(multi) ? {} : { files: (Picture) ? [Picture[0]] : [], attachments: [], ...(Picture) ? { stacked: [Picture[1]] } : {} } })
}

// The best scores of a player on this server (without the multipliers), {} when the database doesn't answer: the card works without them
const BestKey = (GameKey, Mods) => `${GameKey} ${Mods ?? ''}`
const BestOf = (GuildID, UserID) => QuickMathDb.find({ GuildID, UserID, Mode: 'choice' }).select('-_id GameKey Mode Mods Score PerLevel').lean()
    .then(list => Object.fromEntries(list.map(d => [BestKey(d.GameKey, d.Mods), ScoreNow(d)])), err => { Log.Warn('/quick-math: best scores not read:', err.message); return {} })

// -> { difficulty ('easy'...), mods, time (s), questions }, or null when cancelled / timed out (the card already says so)
async function SetupGame(interaction, LangKey, multi) {
    const vi = (LangKey === 'vi')
    const pick = { difficulty: null, mods: [], out: [], cards: 0, time: null, questions: null }, Best = (multi) ? {} : await BestOf(interaction.guild.id, interaction.user.id)
    //The mod select is drawn for what is picked when it's the card's turn. No picture = the menu alone works too
    const Card = async () => {
        pick.cards++
        const best = (pick.difficulty) ? Points(Best[BestKey(Capital(pick.difficulty), KeyOf(pick.mods))], pick.mods) : 0
        const Picture = (multi) ? null : await QuickMathSelectImage({ mods: pick.mods, best, vi }).catch(err => void Log.Error('/quick-math: mod select failed:', err))
        return SetupCard(interaction, vi, multi, pick, { Best, Picture })
    }
    const message = await interaction.editReply(await Card())
    const result = () => ({
        difficulty: pick.difficulty,
        mods: pick.mods,
        time: pick.time ?? QM.Timer[QM.Difficulties.indexOf(pick.difficulty)],
        questions: pick.questions ?? QM.DefaultQuestions
    })

    //One card after the other, always the newest choice. A game only starts once the last one is there: else that card could reach Discord
    //later than the game and lie on top of it, with dead buttons
    let showing = Promise.resolve(), done = false, newest = 0
    //Make() = the card, made when it's its turn. skip = a newer choice is already waiting: only that one is drawn
    const Show = (i, Make, skip = false) => {
        const answered = Answered(i), no = ++newest
        return showing = showing.then(async () => (Make && !(skip && no !== newest)) ? Put(answered, (p) => interaction.editReply(p), await Make()) : answered).catch(() => {})
    }

    return new Promise(resolve => {
        const collector = message.createMessageComponentCollector({ idle: IDLE_MS })
        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) return void NotYours(i)
            if (done) return void Answered(i)
            const value = i.values?.[0]
            if (i.customId === 'qm:diff' && QM.Difficulties.includes(value)) pick.difficulty = value
            if (i.customId.startsWith('qm:mods')) Object.assign(pick, PickMods(pick.mods, i.values ?? []))
            else pick.out = []
            if (i.customId === 'qm:time') pick.time = QM.Times.find(t => String(t) === value) ?? null
            if (i.customId === 'qm:count') pick.questions = QM.Questions.find(n => String(n) === value) ?? null

            //resolve before stop(): stop() fires 'end' right away
            if (i.customId === 'qm:cancel') {
                done = true
                await Show(i, () => V2({ embeds: [GameEmbed(interaction, null, vi ? 'Vâng, để lần sau nhé Sensei!' : 'Okay, Sensei. Maybe next time!', 'Grey')], files: [], attachments: [] }))
                resolve(null)
                return collector.stop('cancelled')
            }
            if (pick.difficulty && i.customId === 'qm:start') {
                done = true
                await Show(i)
                resolve(result())
                return collector.stop('started')
            }
            Show(i, Card, true)
        })
        collector.on('end', async (_, reason) => {
            if (reason === 'idle') {
                await showing
                await interaction.editReply(V2({
                    embeds: [GameEmbed(interaction, null, vi ? 'Sensei chưa thiết lập xong ván chơi, mở lại lệnh giúp em nhé!' : 'Sensei, the game wasn\'t set up in time, please use the command again!', 'Red')],
                    files: [], attachments: []
                })).catch(() => {})
            }
            resolve(null)
        })
    })
}

module.exports = { SetupGame, GameEmbed, Capital }
