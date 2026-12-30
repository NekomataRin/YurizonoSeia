const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed } = require('../../../Utils/embed')
const { NotYours } = require('../../../Utils/buttons')
const { V2 } = require('../../../Utils/container')
const Log = require('../../../Utils/logger')
const { Game2048, Game2048_Modes } = require('./Game-2048')
const { Game2048Image } = require('../../Images/game-2048')

/*
The setup card of /game-2048 (v2.2.0, like the one of /quick-math): the mode of a new game + how to play. With a saved game: its board as
a picture and [Go on]. A new game replaces the saved one (one save per person per server), so that button has to be pressed twice.
*/
const IDLE_MS = 60000
const Num = (n) => Math.round(n || 0).toLocaleString('en-US')

// Embed of every /game-2048 message
const GameEmbed = (interaction, desc, color = 'Yellow', mode = null, vi = false) => SeiaEmbed(interaction, color)
    .setTitle(`<:title_2048:1086287514790268939> **Game 2048${(mode) ? ` • ${ModeName(mode, vi)}` : ''}**`)
    .setDescription(desc)
const ModeName = (mode, vi) => `[${Game2048_Modes[mode].name}]${(vi) ? ` ${Game2048_Modes[mode].nameVi}` : ''}`

function SetupRows(vi, { Saved, Best, mode, sure }) {
    const Button = (id, emoji, label, style = ButtonStyle.Secondary) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setLabel(`| ${label}`).setStyle(style)
    return [
        new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
            .setCustomId('2048:mode')
            .setPlaceholder(vi ? 'Chế độ của ván mới' : 'Mode of the new game')
            .addOptions(Object.keys(Game2048_Modes).map(key => ({
                label: ModeName(key, vi), value: key, default: key === mode,
                description: (Best[key]) ? `${vi ? 'Kỷ lục' : 'Best'}: ${Num(Best[key])}` : (vi ? 'Chưa có kỷ lục' : 'No score yet')
            })))),
        new ActionRowBuilder().addComponents(
            ...(Saved) ? [Button('2048:load', '1254109782592327783', vi ? 'Chơi tiếp' : 'Go on', ButtonStyle.Success)] : [],
            (sure)
                ? Button('2048:new', '1254109761125875802', vi ? 'Bỏ ván đang lưu, mở ván mới?' : 'Drop the saved game?', ButtonStyle.Danger)
                : Button('2048:new', '1254109761125875802', (Saved) ? (vi ? 'Ván mới' : 'New game') : (vi ? 'Bắt đầu' : 'Start')),
            Button('2048:cancel', '1519644173118996550', vi ? 'Huỷ' : 'Cancel')
        )
    ]
}

function SetupText(interaction, vi, { Saved, Best, mode }) {
    const { desc, descVi } = Game2048_Modes[mode], time = Math.floor(Saved?.timestamp / 1000)
    return [
        ...(Saved) ? [
            vi ? `Mừng ${interaction.user} Sensei quay lại! Ván trước vẫn còn nguyên đây, Sensei chơi tiếp hay mở ván mới?` : `Welcome back, ${interaction.user} Sensei! Your last game is still here. Go on with it, or start a new one?`,
            `▸ **${vi ? 'Ván đang lưu' : 'Saved game'}:** ${ModeName(Saved.mode, vi)} • \`${Num(Saved.scores?.current)}\` ${vi ? 'điểm' : 'points'} • \`${Num(Saved.moveCount)}\` ${vi ? 'nước' : 'moves'}${(time) ? ` • <t:${time}:R>` : ''}`
        ] : [vi ? `Chào ${interaction.user} Sensei! Sensei chọn chế độ rồi bấm **Bắt đầu** nhé.` : `Hello, ${interaction.user} Sensei! Pick a mode, then press **Start**.`],
        `▸ **${vi ? 'Ván mới' : 'New game'}:** ${ModeName(mode, vi)} • ${vi ? 'kỷ lục' : 'best'} \`${(Best[mode]) ? Num(Best[mode]) : '--'}\``,
        `> ${vi ? descVi : desc}`,
        vi
            ? '-# Ô mới có góc trắng, ô vừa gộp có viền trắng, 2 ô vừa đổi chỗ có viền đứt. Undo được 1 lần sau mỗi nước.'
            : '-# New tile = white corners, merged = white frame, 2 swapped tiles = dashed frame. One undo after each move.'
    ].join('\n')
}

// Saved = gameStats of a game that can go on (or null), Best = mode -> best score, mode = the one picked first.
// -> { load, mode }, or null when cancelled / timed out (the card already says so)
async function Setup2048(interaction, vi, { Saved, Best, mode }) {
    const pick = { Saved, Best, mode, sure: false }
    //The saved board, drawn once
    const Picture = (Saved) ? await Game2048Image({ view: new Game2048(Saved.mode).Load(Saved).View(), best: Best[Saved.mode], end: 'saved', vi })
        .catch(err => { Log.Error('/game-2048: picture of the saved game failed:', err); return null }) : null
    const Card = () => V2({
        embeds: [GameEmbed(interaction, SetupText(interaction, vi, pick))], components: SetupRows(vi, pick),
        ...(Picture) ? { stacked: [Picture[1]], files: [Picture[0]], attachments: [] } : {}
    })
    const Closed = (desc, color) => V2({ embeds: [GameEmbed(interaction, desc, color)], files: [], attachments: [] })
    const message = await interaction.editReply(Card())

    return new Promise(resolve => {
        const collector = message.createMessageComponentCollector({ idle: IDLE_MS })
        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) return void NotYours(i)
            //resolve before stop(): stop() fires 'end' right away
            if (i.customId === '2048:cancel') {
                await i.update(Closed(vi ? `Vâng, để lần sau nhé Sensei!${(Saved) ? ' Ván đang lưu vẫn còn nguyên.' : ''}` : `Okay, Sensei. Maybe next time!${(Saved) ? ' Your saved game is still there.' : ''}`, 'Grey')).catch(() => {})
                resolve(null)
                return collector.stop('cancelled')
            }
            const load = (i.customId === '2048:load')
            if (load || (i.customId === '2048:new' && (!Saved || pick.sure))) {
                await i.deferUpdate().catch(() => {})
                resolve({ load, mode: (load) ? Saved.mode : pick.mode })
                return collector.stop('started')
            }
            pick.sure = (i.customId === '2048:new')
            if (i.customId === '2048:mode' && Game2048_Modes[i.values?.[0]]) pick.mode = i.values[0]
            await i.update(Card()).catch(() => {})
        })
        collector.on('end', async (_, reason) => {
            if (reason === 'idle') await interaction.editReply(Closed(vi ? 'Sensei chưa chọn gì nên em đóng bảng lại rồi, mở lại lệnh giúp em nhé!' : 'Sensei, nothing was picked in time, please use the command again!', 'Red')).catch(() => {})
            resolve(null)
        })
    })
}

module.exports = { Setup2048, GameEmbed, Num }
