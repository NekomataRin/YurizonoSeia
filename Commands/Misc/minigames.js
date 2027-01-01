const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const QM = require('../../Assets/QuickMath/config')
const { MAX: MAX_MODS } = require('../../Assets/QuickMath/mods')
const { Mods, MAX, MAX_BLITZ } = require('../../Functions/Fun/Game-2048/2048-Mods')
const { MAX_SAVES } = require('../../Functions/Fun/Game-2048/2048-Saves')
const { ModChartImages } = require('../../Functions/Images/mods-2048')
const { Game: MathMods } = require('../../Functions/Images/mods-quick-math')
const { V2 } = require('../../Utils/container')
const Log = require('../../Utils/logger')
const { Guilds, Exp } = require('../../Utils/Ranking/guilds')

const Capital = (s) => s[0].toUpperCase() + s.slice(1)
// [10, 15... 50] -> "10 - 50"
const Range = (list) => `${Math.min(...list)} - ${Math.max(...list)}`

module.exports = {
    data: new SlashCommandBuilder()
        .setName('minigames')
        .setDescription('How to play Seia\'s minigames')
        .setDescriptionLocalizations({ vi: 'Hiển thị thông tin về các minigame của Seia' })
        .addStringOption(option =>
            option.setName('game')
                .setDescription('Which minigame')
                .setDescriptionLocalizations({ vi: 'Minigame bạn muốn xem thông tin' })
                .addChoices(
                    { name: 'Quick Math', value: 'quick-math', name_localizations: { vi: 'Quick Math - Tính nhẩm' } },
                    { name: 'Game 2048', value: 'game-2048', name_localizations: { vi: 'Game 2048 - Ghép số' } })
                .setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const ExpNote = (vi) => (!Guilds[interaction.guild.id]) ? '' : vi
            ? `<:SeiaSip:1244890166116618340> **EXP:** chơi đơn được thêm EXP theo điểm, tối đa \`${Exp.Games.PerDay}\` mỗi ngày cho mọi minigame, kể cả \`/song-guess\` và \`/song-gacha\` của Iochi Mari. Ván lưu rồi chơi tiếp chỉ tính phần điểm tăng thêm. Có mod giảm độ khó thì không có EXP`
            : `<:SeiaSip:1244890166116618340> **EXP:** single player games give EXP for their points, \`${Exp.Games.PerDay}\` a day at most for all minigames, \`/song-guess\` and \`/song-gacha\` of Iochi Mari included. A saved game that goes on only counts the points it gained. None with a mod that makes it easier`
        //The mods as 2 pictures under the text: what they do, and which ones don't go together (v2.14.0). They can't be drawn = the list as text
        const Answer = async (Describe, title, Game) => {
            const Pictures = await ModChartImages({ vi, Game }).catch(err => void Log.Error('/minigames: pictures failed, only the text:', err))
            const Embed = SeiaEmbed(interaction).setTitle(title).setDescription(Describe((Pictures)
                ? (vi ? 'xem 2 ảnh bên dưới nhé' : 'see the 2 pictures below')
                : Object.values((Game ?? { Mods }).Mods).map(m => `\n> **${(vi) ? m.nameVi : m.name}** \`x${m.Multi.toFixed(2)}\`: ${(vi) ? m.infoVi : m.info}`).join('')))
            return interaction.editReply((Pictures) ? V2({ embeds: [Embed], stacked: Pictures.map(([, Ref]) => Ref), files: Pictures.map(([File]) => File) }) : { embeds: [Embed], files: [] })
        }

        if (interaction.options.getString('game') === 'quick-math') {
            const Diff = QM.Difficulties.map((d, i) => `> - ${QM.Emojis[i]} **${Capital(d)}**: \`${QM.Timer[i]}s\` • ${vi ? 'hệ số điểm' : 'score'} \`x${QM.MultiList[i]}\``).join('\n')
            return Answer((List) => (vi)
                        ? `<:MikaDonut1:1416618285285376061> **Tìm kết quả của một phép toán nhanh trong thời gian giới hạn**\nCấu trúc lệnh: **/quick-math [mode]**, rồi chọn độ khó trong menu\n<a:LYG_Clock:1084322030331105370> **CD:** 20 giây sau mỗi ván (chủ phòng khi chơi nhiều người)\n\n<:KazusaThumbsup:1245237990108696667> Game có **${QM.Difficulties.length} độ khó** (thời gian mỗi câu • hệ số điểm):\n${Diff}\n\n> **Easy:** chỉ số dương, nhân chia trong bảng cửu chương\n> **Normal → Lunatic:** số nguyên, có số âm, phép chia luôn chia hết\n> **Extra, Phantasm:** cộng trừ số thập phân, nhân chia số nguyên\n> **Asian:** không giới hạn, vẫn là Asian thôi =)))\n\n<:KikyouPout:1415973965788090370> **Chơi Đơn:**\n> 1. Độ khó tăng dần trong ván (level ${[1, 2, 3].map(n => 1 + n * QM.HarderEvery).join(', ')}...), hệ số điểm vẫn theo độ khó lúc bắt đầu\n> 2. **Trắc nghiệm**: bấm nút chọn đáp án, chỉ có 1 đáp án đúng (\`${Math.min(...QM.Choices)}\` tới \`${Math.max(...QM.Choices)}\` đáp án tuỳ độ khó)\n> 3. Có **${QM.Lives} mạng** cho cả ván, sai hoặc hết giờ thì mất 1, qua mỗi level (${QM.PerLevel} câu) hồi 1\n> 4. Đừng dùng máy tính, bot, A.I hay nhờ người khác nhé!\n> 5. **Mod** (tối đa ${MAX_MODS}, hệ số nhân với nhau): ${List}. Mỗi bộ mod có kỷ lục riêng\n\n<:SeiaPeek:1244890461592621147> **Nhiều Người:**\n> 1. Chủ phòng chọn độ khó (không tăng dần), thời gian mỗi câu (${Range(QM.Times)} giây) và số câu (${Range(QM.Questions)})\n> 2. **Tự luận**: cả kênh cùng gõ đáp án (tối đa 2 chữ số thập phân), ai đúng trước thì ăn câu đó, càng nhanh càng nhiều điểm\n> 3. Điểm được nhân với độ chính xác (câu đúng / số lần trả lời), ván hoàn hảo là \`${QM.MaxScore}\` điểm × hệ số\n> 4. Kết quả hiện bằng ảnh xếp hạng cuối ván, không lưu lại\n\n<:SeiaMenacing:1244890322090201162> Kỷ lục chơi đơn được lưu theo từng server: \`/quick-math-top\` (điểm thời gõ đáp án nằm ở bảng riêng)\n${ExpNote(true)}`
                        : `<:MikaDonut1:1416618285285376061> **Find the answer of quick equations before the time runs out**\nCommand: **/quick-math [mode]**, then pick the difficulty in the menu\n<a:LYG_Clock:1084322030331105370> **CD:** 20 seconds after each game (the host's, in multiplayer)\n\n<:KazusaThumbsup:1245237990108696667> There are **${QM.Difficulties.length} difficulties** (time per question • score multiplier):\n${Diff}\n\n> **Easy:** positive numbers only, × ÷ within the times tables\n> **Normal → Lunatic:** integers, negative numbers, divisions always exact\n> **Extra, Phantasm:** + − with decimals, × ÷ with integers\n> **Asian:** no limits, still Asian =)))\n\n<:KikyouPout:1415973965788090370> **Single Player:**\n> 1. The difficulty goes up during the game (level ${[1, 2, 3].map(n => 1 + n * QM.HarderEvery).join(', ')}...), the score multiplier stays the starting one\n> 2. **Multiple choice**: press the right answer, there is only one (\`${Math.min(...QM.Choices)}\` to \`${Math.max(...QM.Choices)}\` choices, by difficulty)\n> 3. **${QM.Lives} lives** for the whole game, a wrong answer or none in time costs one, each level (${QM.PerLevel} questions) gives one back\n> 4. No calculators, bots, A.I or friends please!\n> 5. **Mods** (up to ${MAX_MODS}, their multipliers are multiplied): ${List}. Every set has its own best score\n\n<:SeiaPeek:1244890461592621147> **Multiplayer:**\n> 1. The host picks the difficulty (it never goes up), the time per question (${Range(QM.Times)} seconds) and the number of questions (${Range(QM.Questions)})\n> 2. The whole channel **types** answers (2 decimals at most), the first right one takes the question, faster = more points\n> 3. Your score is multiplied by your accuracy (right answers / answers), a perfect game is \`${QM.MaxScore}\` points × the multiplier\n> 4. The final ranking is a picture, nothing is saved\n\n<:SeiaMenacing:1244890322090201162> Single player best scores are saved per server: \`/quick-math-top\` (typed ones from before have their own board)\n${ExpNote(false)}`, '<a:LYG_TighnariNotes:1090126010571300874> **Minigame - Quick Math**', MathMods)
        }

        await Answer((List) => (vi)
                    ? `<:MikaDonut1:1416618285285376061> **Gộp các ô cùng số để đạt tới ô 2048 (và hơn nữa!)**\nCấu trúc lệnh: **/game-2048 [mod]**\n<a:LYG_Clock:1084322030331105370> **CD:** 20 giây sau mỗi ván\n\n<:KazusaThumbsup:1245237990108696667> **Mod** (tối đa ${MAX} mod một ván, có ${Mods.blitz.nameVi} thì ${MAX_BLITZ}; hệ số nhân với nhau): ${List}\n\n<:KikyouPout:1415973965788090370> **Luật chơi:**\n> 1. Dùng các nút mũi tên để dồn các ô, 2 ô cùng số gộp thành 1\n> 2. Được Undo 1 lần sau mỗi nước đi (có **${Mods.rewind.nameVi}** thì ${Mods.rewind.Steps} nước liền)\n> 3. **Lưu, chơi sau** giữ ván lại để hôm khác **Chơi tiếp**, mỗi bộ mod một ván, tối đa ${MAX_SAVES} ván mỗi server. Bỏ đi 3 phút thì em cũng tự lưu. Ván chạy theo giờ thật thì không lưu được\n> 4. Hết nước đi, hoặc bấm **Kết thúc ván**, là ván đó xong hẳn\n\n<:SeiaMenacing:1244890322090201162> Kỷ lục của từng bộ mod được lưu theo từng server: \`/game-2048-top\`\n${ExpNote(true)}`
                    : `<:MikaDonut1:1416618285285376061> **Merge the same tiles to reach 2048 (and beyond!)**\nCommand: **/game-2048 [mod]**\n<a:LYG_Clock:1084322030331105370> **CD:** 20 seconds after each game\n\n<:KazusaThumbsup:1245237990108696667> **Mods** (${MAX} per game at most, ${MAX_BLITZ} with ${Mods.blitz.name}; the multipliers are multiplied): ${List}\n\n<:KikyouPout:1415973965788090370> **Rules:**\n> 1. Slide the tiles with the arrow buttons, 2 same tiles merge into 1\n> 2. You can undo once after each move (**${Mods.rewind.name}**: ${Mods.rewind.Steps} in a row)\n> 3. **Save for later** keeps the game so you can **Go on** another day, one per set of mods, ${MAX_SAVES} per server at most. Away for 3 minutes = I save it too. Games on real time can't be saved\n> 4. No move left, or **End the game**, and that game is over for good\n\n<:SeiaMenacing:1244890322090201162> Best scores of each set of mods are saved per server: \`/game-2048-top\`\n${ExpNote(false)}`, '<a:LYG_TighnariNotes:1090126010571300874> **Minigame - Game 2048**')
    }
}
