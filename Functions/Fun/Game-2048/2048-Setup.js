const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed } = require('../../../Utils/embed')
const { NotYours, Answered, Put, TooLate, EditMessage } = require('../../../Utils/buttons')
const { V2 } = require('../../../Utils/container')
const Log = require('../../../Utils/logger')
const { Mods, Order, MAX_BLITZ, Sort, KeyOf, Refuse, Points, IsTimed, IsEasy, Names, Times } = require('./2048-Mods')
const { MAX_SAVES } = require('./2048-Saves')
const { Game2048Image } = require('../../Images/game-2048')
const { ModSelectImage } = require('../../Images/mods-2048')

/*
The setup of /game-2048 (v2.3.0), in 2 steps so it's always clear what a button is about:
1. saved games, only when there are any: a menu + the board of the picked one, [Go on] / [End it] / [New game]
2. the mods of a new game: a mod select like osu!'s as a picture (which ones still fit), a menu to pick them, [Start]
What doesn't fit is refused right on the card (2048-Mods.js Refuse), the mods picked first stay. A new game only takes the place of a saved
one with the SAME mods, asked first. One card is drawn at a time and the newest choice wins, however fast somebody clicks
*/
const IDLE_MS = 90000
const Num = (n) => Math.round(n || 0).toLocaleString('en-US')

// Embed of every /game-2048 message
const GameEmbed = (interaction, desc, color = 'Yellow', mods = null, vi = false) => SeiaEmbed(interaction, color)
    .setTitle(`<:title_2048:1086287514790268939> **Game 2048${(mods) ? ` • ${Title(mods, vi)}` : ''}**`)
    .setDescription(desc)
const Title = (mods, vi) => `${Names(mods, vi)}${(mods.length) ? ` (${Times(mods)})` : ''}`

// "Đổi chỗ không đi cùng Đá tảng được"
function WhyNot(mod, why, vi) {
    const Name = (m) => `**${(vi) ? Mods[m].nameVi : Mods[m].name}**`, me = Name(mod)
    if (why.pair && why.pair.some(m => Mods[m].Easy)) return vi ? `${me} không đi cùng ${Name(why.pair.find(m => m !== mod))} được` : `${me} doesn't fit with ${Name(why.pair.find(m => m !== mod))}`
    if (why.pair) return vi ? `${me} không đi cùng ${Name(why.pair.find(m => m !== mod))} được, ghép lại thì gần như không ai ra nổi ô 1024` : `${me} doesn't fit with ${Name(why.pair.find(m => m !== mod))}: hardly anybody would reach tile 1024`
    if (why.bombs) return vi ? `${me}: mỗi ván chỉ có một loại bom thôi` : `${me}: only one kind of bomb per game`
    if (why.boards) return vi ? `${me}: chỉ ghép được 2 mod đổi luật bàn cờ (Băng giá, Trọng lực, Song sinh, Đổi chỗ, Đá tảng)` : `${me}: only 2 of the mods that change the board fit together (Frozen, Gravity, Twins, Swap, Stone)`
    return vi ? `${me}: nhiều nhất ${why.max} mod một ván${(why.max < MAX_BLITZ) ? `, có **${Mods.blitz.nameVi}** thì được ${MAX_BLITZ}` : ''}` : `${me}: ${why.max} mods per game at most${(why.max < MAX_BLITZ) ? `, ${MAX_BLITZ} with **${Mods.blitz.name}**` : ''}`
}
/*
What the menu gives -> { mods, refused: [[mod, why]] }. The ones that were there stay, the new ones come one by one (Blitz first: it makes
room for a 4th mod)
*/
function PickMods(before, values) {
    const mods = before.filter(m => values.includes(m)), refused = []
    for (const mod of Order.filter(m => values.includes(m) && !before.includes(m)).sort((a, b) => (b === 'blitz') - (a === 'blitz'))) {
        const why = Refuse([...mods, mod])
        if (why) refused.push([mod, why])
        else mods.push(mod)
    }
    return { mods, refused }
}

const Button = (id, emoji, label, style = ButtonStyle.Secondary) => new ButtonBuilder().setCustomId(`2048:${id}`).setEmoji(emoji).setLabel(`| ${label}`).setStyle(style)
const GO = '1254109782592327783', NEW = '1254109761125875802', END = '911168125289005166', NO = '1519644173118996550', BACK = '1086297531379613767'

/* ---- Step 1: saved games ---- */

const SaveLine = ({ Game, at }, vi) => `**${Title(Game.mods, vi)}** • \`${Num(Game.points)}\` ${vi ? 'điểm' : 'points'} • ${vi ? 'ô' : 'tile'} \`${Game.MaxTile()}\`${(at) ? ` • <t:${Math.floor(at / 1000)}:R>` : ''}`
function SavesCard(vi, { Saves, unknown }, { mode, sure }, user) {
    const Game = Saves.find(s => s.Game.mode === mode).Game
    return {
        text: [
            vi ? `Mừng ${user} Sensei quay lại! Sensei còn **${Saves.length}** ván đang để dở, chơi tiếp ván nào đây?` : `Welcome back, ${user} Sensei! You have **${Saves.length}** saved game${(Saves.length === 1) ? '' : 's'}. Which one do you want to go on with?`,
            ...Saves.map(s => `${(s.Game.mode === mode) ? '▸' : '•'} ${SaveLine(s, vi)}`),
            ...(unknown) ? [vi ? `-# Còn ${unknown} ván lưu em không đọc được, em vẫn giữ nguyên chứ không xoá.` : `-# ${unknown} more saved game${(unknown === 1) ? '' : 's'} can't be read right now, I'm keeping them.`] : [],
            vi ? '-# Bàn cờ ở dưới là ván đang chọn. **Kết thúc ván** là bỏ hẳn ván đó, điểm vẫn được tính.' : '-# The board below is the picked game. **End it** gives that game up for good, its score still counts.'
        ].join('\n'),
        rows: [
            ...(Saves.length > 1) ? [new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('2048:save')
                .setPlaceholder(vi ? 'Ván đang lưu' : 'Saved games')
                .addOptions(Saves.map(s => ({
                    label: `| ${Title(s.Game.mods, vi)}`.slice(0, 100), value: s.Game.mode, default: s.Game.mode === mode,
                    description: vi ? `${Num(s.Game.points)} điểm, ${Num(s.Game.moveCount)} nước, ô ${s.Game.MaxTile()}` : `${Num(s.Game.points)} points, ${Num(s.Game.moveCount)} moves, tile ${s.Game.MaxTile()}`
                }))))] : [],
            new ActionRowBuilder().addComponents(
                Button('load', GO, vi ? 'Chơi tiếp' : 'Go on', ButtonStyle.Success),
                Button('mods', NEW, vi ? 'Ván mới' : 'New game', ButtonStyle.Primary),
                (sure) ? Button('drop', END, vi ? 'Bấm lần nữa để kết thúc' : 'Press again to end it', ButtonStyle.Danger) : Button('drop', END, vi ? 'Kết thúc ván' : 'End it'),
                Button('cancel', NO, vi ? 'Huỷ' : 'Cancel')
            )
        ],
        Game
    }
}

/* ---- Step 2: mods of a new game ---- */

function ModsCard(vi, { Saves, Best }, { mods, refused, sure, cards }, user) {
    const key = KeyOf(mods), Same = Saves.find(s => s.Game.mode === key), full = !Same && !IsTimed(mods) && Saves.length >= MAX_SAVES
    return {
        text: [
            vi ? `Chào ${user} Sensei! Sensei chọn mod cho ván mới rồi bấm **Bắt đầu** nhé, không chọn gì thì chơi 2048 bình thường.` : `Hello, ${user} Sensei! Pick the mods of the new game, then press **Start**. Without any it's the normal 2048.`,
            `▸ **${vi ? 'Ván mới' : 'New game'}:** ${Names(mods, vi)} • ${vi ? 'hệ số điểm' : 'score'} **${Times(mods)}** • ${vi ? 'kỷ lục' : 'best'} \`${(Best[key]) ? Num(Points(Best[key], mods)) : '--'}\``,
            ...mods.map(m => `> **${(vi) ? Mods[m].nameVi : Mods[m].name}** \`${Times([m])}\`: ${(vi) ? Mods[m].descVi : Mods[m].desc}`),
            ...refused.map(([mod, why]) => `<:SeiaMuted:1244890584276008970> ${WhyNot(mod, why, vi)}.`),
            ...(IsEasy(mods)) ? [vi ? '-# Có mod giảm độ khó nên ván này không lên bảng xếp hạng và không tính vào ấn.' : '-# With a mod that makes it easier, this game counts neither for the leaderboard nor for the stamps.'] : [],
            ...(mods.includes('hidden') && mods.includes('swap')) ? [vi ? '-# Lúc bàn cờ ẩn, 2 ô đổi chỗ chỉ hiện viền đứt ở vị trí của chúng, không hiện số.' : '-# While the board is hidden, 2 swapped tiles only show where they are (dashed), not their numbers.'] : [],
            ...(IsTimed(mods)) ? [vi ? '-# Ván này chạy theo giờ thật nên không lưu lại được. Lúc em vẽ bàn cờ thì đồng hồ dừng.' : '-# This game runs on real time, so it can\'t be saved. The clock stops while I draw the board.'] : [],
            ...(Same) ? [`<a:LYG_Warning:900776122726367342> ${vi ? `Sensei đang có ván lưu đúng bộ mod này: ${SaveLine(Same, vi)}. Mở ván mới là bỏ ván đó, các ván khác vẫn còn.` : `You have a saved game with exactly these mods: ${SaveLine(Same, vi)}. A new one takes its place, the others stay.`}`] : [],
            ...(full) ? [`<a:LYG_Warning:900776122726367342> ${vi ? `Sensei đang lưu đủ ${MAX_SAVES} ván rồi. Quay lại kết thúc bớt một ván, hoặc chọn bộ mod đã có ván lưu nhé.` : `You already have ${MAX_SAVES} saved games. Go back and end one of them, or pick mods you have a saved game with.`}`] : [],
            vi ? `-# Ô mới có góc trắng, ô vừa gộp có viền trắng, 2 ô vừa đổi chỗ có viền đứt. Undo được ${(mods.includes('rewind')) ? `tới ${Mods.rewind.Steps} nước liền` : '1 lần sau mỗi nước'}.` : '-# New tile = white corners, merged = white frame, 2 swapped tiles = dashed frame.'
        ].join('\n'),
        rows: [
            new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(`2048:pick:${cards}`)
                .setPlaceholder(vi ? 'Không mod - bấm để chọn mod' : 'No mod - pick some here')
                .setMinValues(0).setMaxValues(MAX_BLITZ)
                .addOptions(Order.map(m => ({
                    label: `| ${(vi) ? Mods[m].nameVi : Mods[m].name} (${Times([m])})`, value: m, default: mods.includes(m),
                    description: ((vi) ? Mods[m].descVi : Mods[m].desc).slice(0, 100)
                })))),
            new ActionRowBuilder().addComponents(
                (sure) ? Button('new', NEW, vi ? 'Bỏ ván đang lưu, mở ván mới?' : 'Drop the saved game?', ButtonStyle.Danger) : Button('new', NEW, vi ? 'Bắt đầu' : 'Start', ButtonStyle.Success).setDisabled(full),
                ...(Same) ? [Button('same', GO, vi ? 'Chơi tiếp ván đó' : 'Go on with that one')] : [],
                ...(Saves.length) ? [Button('back', BACK, vi ? 'Quay lại' : 'Back')] : [],
                Button('cancel', NO, vi ? 'Huỷ' : 'Cancel')
            )
        ]
    }
}

/*
Saves / unknown / Best = 2048-Saves.js, mods = the ones picked first, Drop(Game) = ends a saved game for good.
-> { Game } a saved one, { mods } a new one, or null when cancelled / timed out (the card already says so). + message, the card itself
*/
async function Setup2048(interaction, vi, { Saves, unknown, Best, mods, Drop }) {
    const Data = { Saves, unknown, Best }, { user } = interaction
    //cards = part of the menu's ID: with the same ID Discord keeps showing a mod that was refused
    const pick = { step: (Saves.length) ? 'saves' : 'mods', mode: Saves[0]?.Game.mode, mods: Sort(mods), refused: [], sure: false, seen: false, presses: 0, cards: 0 }

    let lost = false
    const Card = async () => {
        pick.cards++
        const { text, rows, Game } = (pick.step === 'saves') ? SavesCard(vi, Data, pick, user) : ModsCard(vi, Data, pick, user)
        const Draw = (Game) ? Game2048Image({ view: Game.View(), best: Best[Game.mode], end: 'saved', vi }) : ModSelectImage({ mods: pick.mods, best: Points(Best[KeyOf(pick.mods)], pick.mods), vi })
        const Picture = await Draw.catch(err => {
            if (!lost) Log.Error('/game-2048: picture of the setup failed:', err)
            lost = true
            return null
        })
        return V2({ embeds: [GameEmbed(interaction, text)], components: rows, files: (Picture) ? [Picture[0]] : [], attachments: [], ...(Picture) ? { stacked: [Picture[1]] } : {} })
    }
    const Closed = (desc, color) => V2({ embeds: [GameEmbed(interaction, desc, color)], files: [], attachments: [] })
    const message = await interaction.editReply(await Card()), Edit = EditMessage(interaction, message)

    //One card at a time, then the newest one again when something was picked meanwhile
    let busy = null, again = false, open = true, press = null
    const Show = (i) => {
        press = Answered(i)
        again = true
        if (busy) return
        const Run = async () => {
            while (again && open) {
                again = false
                const { sure, presses } = pick, card = await Card()
                if (open) await Put(press, Edit, card)
                pick.seen = sure && presses === pick.presses
            }
        }
        busy = Run().catch(err => Log.Warn('Game 2048: setup not shown:', err.message)).finally(() => { busy = null })
    }

    const Choice = await new Promise(resolve => {
        const collector = message.createMessageComponentCollector({ idle: IDLE_MS })
        const Finish = async (i, result, card = null) => {
            open = false
            const answered = Answered(i)
            await busy
            if (card) await Put(answered, Edit, card).catch(() => {})
            else await answered
            resolve(result)
            collector.stop('picked')
        }
        collector.on('collect', (i) => {
            if (i.user.id !== user.id) return void NotYours(i)
            if (!open || TooLate(i)) return void Answered(i)
            //asked = the question is there and was already on the screen (a double click doesn't answer it)
            const [, id] = i.customId.split(':'), sure = pick.sure, asked = sure && pick.seen
            Object.assign(pick, { sure: false, seen: false, presses: pick.presses + 1 })
            if (id === 'cancel') return void Finish(i, null, Closed(vi ? `Vâng, để lần sau nhé Sensei!${(Data.Saves.length) ? ' Các ván đang lưu vẫn còn nguyên.' : ''}` : `Okay, Sensei. Maybe next time!${(Data.Saves.length) ? ' Your saved games are still there.' : ''}`, 'Grey'))
            if (id === 'load') return void Finish(i, { Game: Data.Saves.find(s => s.Game.mode === pick.mode).Game })
            const key = KeyOf(pick.mods), Same = Data.Saves.find(s => s.Game.mode === key)
            if (id === 'same' && Same) return void Finish(i, { Game: Same.Game })
            if (id === 'new') {
                if (!Same || asked) return void Finish(i, { mods: pick.mods })
                pick.sure = true
            }
            if (id === 'save' && Data.Saves.some(s => s.Game.mode === i.values?.[0])) pick.mode = i.values[0]
            if (id === 'pick') Object.assign(pick, PickMods(pick.mods, i.values ?? []))
            else pick.refused = []
            if (id === 'mods') pick.step = 'mods'
            if (id === 'back' && Data.Saves.length) pick.step = 'saves'
            if (id === 'drop') {
                if (!asked) pick.sure = true
                else {
                    const Gone = Data.Saves.find(s => s.Game.mode === pick.mode)
                    Data.Saves = Data.Saves.filter(s => s !== Gone)
                    Drop(Gone.Game)
                    if (Data.Saves.length) pick.mode = Data.Saves[0].Game.mode
                    else pick.step = 'mods'
                }
            }
            Show(i)
        })
        collector.on('end', async (_, reason) => {
            open = false
            await busy
            if (reason !== 'picked') await Edit(Closed(vi ? 'Sensei chưa chọn gì nên em đóng bảng lại rồi, mở lại lệnh giúp em nhé!' : 'Sensei, nothing was picked in time, please use the command again!', 'Red')).catch(() => {})
            resolve(null)
        })
    })
    await busy
    return Choice && { ...Choice, message }
}

module.exports = { Setup2048, GameEmbed, Title, Num, PickMods }
