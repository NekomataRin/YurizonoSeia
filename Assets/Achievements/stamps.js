const { Cards } = require('../Omikuji/cards')
const SpecialCases = require('../Howgay/special-cases')
const { NormalCases, ChadMax, GayMin } = require('../Howgay/config')
const { Difficulties } = require('../QuickMath/config')
const Game2048_Modes = require('../../Functions/Fun/Game-2048/2048-Modes')
const Emotes = require('./emotes')
const Notes = require('./notes')

/*
The stamps of /stamp-book (achievements, v2.0.0). One entry = one stamp, nothing else to change (not even the database):
- Key: saved in the database, never rename it (no dots)
- Icon: a key of icons.js, Stars: 1 - 6 (colours of Colors below)
- Its emote is in emotes.js (shown instead of the icon, which stays for when the emote can't be loaded); the hidden cases of /how-gay
  have the emote of their case
- vi / en: [name, how to get it]. Names: Vietnamese = a word everybody knows, Sino-Vietnamese when there is one (owner: nothing too
  rare), English = its meaning. Levels = the realms of cultivation novels (owner's idea), global levels = the ranks of immortals that come after them.   except the memes, which keep their own name (WYSI, Khi Sensei Thấy Nó, Why Are U Gay, Can You Feel My Heart, Gaydar Uy Tín)
- Of(p) = how far the user is, Goal = when the stamp is theirs. p = ProgressOf in Functions/Fun/stamp-book.js:
  { owned (Key of a stamp -> when it was given), level, global (level), uses, cards (Key -> times drawn), lastSeason (draws before v2.0.0), math (difficulty -> best score), tiles (2048 mode ->
    biggest tile of the best game), day ('01-31', UTC+7), did (what just happened, see AfterCommand: only there right after it), howgay: { Min, Max, Total, Averages (average checks), Ranges (normal
    ranges met), Middle (an average result of 50.0000 - 50.9999%), Special (key -> times) } }
- Secret: name and how stay hidden ("???") until the user has it
- Limited: can't be earned anymore. Those who don't have it see it faint with an "expired" tape, and it isn't counted in their total
*/
// Same colours as the stars of Iochi Mari's /song-gacha (Arknights: Endfield), 1 star first
const Colors = ['#a3a6bd', '#2fbf8f', '#4a9df2', '#b76bff', '#ffc83d', '#ff5a4d']

// Sections of the pictures and pages of the menu, in this order (Functions/Images/stamp-book.js shares them between the 2 pictures).
// Shared = counted over every server Seia is in (owner's choice, v2.1.0: nobody has to use 10,000 commands on each server): numbers are
// added up, of scores the best one counts, and a stamp got on one server is in their book everywhere.
// Not Shared = only what they did on that server: its own level, and /omikuji (only Lazy Gang has it)
const Groups = [
    { Key: 'level', vi: 'Level server', en: 'Server level', Emote: '<:arona:1245354648651563101>' },
    { Key: 'global', Shared: true, vi: 'Level toàn cầu', en: 'Global level', Emote: '<a:LYG_Planet:1084085941821513789>' },
    { Key: 'uses', Shared: true, vi: 'Dùng lệnh', en: 'Commands', Emote: '<:SeiaPeek:1244890461592621147>' },
    { Key: 'games', Shared: true, vi: 'Minigame', en: 'Minigames', Emote: Emotes['math-asian'] },
    { Key: 'howgay', Shared: true, vi: '/how-gay', en: '/how-gay', Emote: Emotes['howgay-max'] },
    { Key: 'omikuji', vi: '/omikuji', en: '/omikuji', Emote: '<:LYG_Omikuji:1084322622491344937>' }
]

const Level = (n, Icon, Stars, vi, en) => ({ Key: `level-${n}`, Group: 'level', Icon, Stars, vi: [vi, `Đạt level ${n}`], en: [en, `Reach level ${n}`], Of: p => p.level, Goal: n })
const GlobalLevel = (n, Icon, Stars, vi, en) => ({ Key: `global-${n}`, Group: 'global', Icon, Stars, vi: [vi, `Level toàn cầu ${n}`], en: [en, `Global level ${n}`], Of: p => p.global, Goal: n })
const Uses = (n, Icon, Stars, vi, en) => ({ Key: `uses-${n}`, Group: 'uses', Icon, Stars, vi: [vi, (n === 1) ? 'Dùng lệnh lần đầu' : `Dùng ${n} lệnh`], en: [en, (n === 1) ? 'Use your first command' : `Use ${n} commands`], Of: p => p.uses, Goal: n })

/*
(Results have 4 decimals: "72.7" = 72.7000 - 72.7999, and the first / last range = the limits of the Giga Chad / Gay roles.)
Hidden cases of /how-gay: every easter egg of special-cases.js has its secret stamp, all with the same chance (about 1 in 1000 checks),
so the same stars. A new easter egg without an entry here gets the name of its case and the default icon
*/
const HiddenNames = {
    '32.0': ['cat', 'Hóa Miêu', 'Turned Into a Cat'],
    '40.3': ['barrier', 'Cấm Địa', 'Forbidden Ground'],
    '40.4': ['magnifying-glass', 'Mất Tích', 'Gone Missing'],
    '42.0': ['fluffy-cloud', 'Đằng Vân', 'Riding the Clouds'],
    '49.9': ['scales', 'Lưỡng Lự', 'On the Fence'],
    '63.0': ['crossed-chains', 'Phong Ấn', 'Sealed Away'],
    '72.7': ['wysi', 'WYSI', 'WYSI', 'wysi-case.png'],
    '91.1': ['siren', 'Khẩn Cấp', 'Emergency Call'],
    '96.9': ['schrodingers-cat-alive', 'Linh Miêu', 'Spirit Cat'],
    '99.9': ['stairs-goal', 'Tiệm Cận', 'So Close']
}
const Hidden = Object.entries(SpecialCases).map(([key, { name, emoji }]) => {
    const [Icon, vi, en, Emote = emoji] = HiddenNames[key] ?? ['ghost', name, name], db = key.replace('.', '_')
    return { Key: `howgay-${db}`, Group: 'howgay', Icon, Emote, Stars: 5, Secret: true, vi: [vi, `/how-gay ra ${key}xxx%`], en: [en, `/how-gay gives ${key}xxx%`], Of: p => p.howgay.Special[db] ? 1 : 0, Goal: 1 }
})

const HiddenMet = (p) => Hidden.filter(s => p.owned[s.Key] || s.Of(p)).length

const Normal = Cards.filter(c => !c.Character), Characters = Cards.filter(c => c.Character), Places = [...new Set(Normal.map(c => c.Place))]
const Met = (p, list) => list.filter(c => p.cards[c.Key]).length
const Draws = (p) => Object.values(p.cards).reduce((n, v) => n + v, 0) + p.lastSeason
const Fortunes = [...new Set(Normal.map(c => c.Fortune))], OfFortune = (p, f) => Math.min(Met(p, Normal.filter(c => c.Fortune === f)), 1)
const Drawn = (n, Icon, Stars, vi, en) => ({ Key: `omikuji-${n}`, Group: 'omikuji', Icon, Stars, vi: [vi, (n === 1) ? 'Rút quẻ lần đầu' : `Rút quẻ ${n} lần`], en: [en, (n === 1) ? 'Draw your first slip' : `Draw ${n} slips`], Of: Draws, Goal: n })
const Checks = (n, Icon, Stars, vi, en) => ({ Key: `howgay-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `Được kiểm tra ${n} lần`], en: [en, `Checked ${n} times`], Of: p => p.howgay.Total, Goal: n })
const Averages = (n, Icon, Stars, vi, en) => ({ Key: `howgay-average-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `${n} lần kiểu trung bình`], en: [en, `${n} average checks`], Of: p => p.howgay.Averages, Goal: n })

// Numbers of a game that just ended (interaction.Did), {} when none did
const Of2048 = (p) => p.did.Game2048 ?? {}, OfMath = (p) => p.did.Math ?? {}
const Has727 = (score) => String(score ?? '').replace(/\D/g, '').includes('727')

const Stamps = [
    Level(1, 'meditation', 1, 'Luyện Khí', 'Qi Refining'),
    Level(5, 'brick-pile', 1, 'Trúc Cơ', 'Foundation Building'),
    Level(10, 'orb-direction', 2, 'Kim Đan', 'Golden Core'),
    Level(20, 'baby-face', 2, 'Nguyên Anh', 'Nascent Soul'),
    Level(30, 'aura', 3, 'Hóa Thần', 'Soul Formation'),
    Level(40, 'black-hole-bolas', 3, 'Luyện Hư', 'Void Refining'),
    Level(50, 'divided-spiral', 4, 'Hợp Thể', 'Body Integration'),
    Level(60, 'lightning-tree', 4, 'Độ Kiếp', 'Heavenly Tribulation'),
    Level(80, 'lotus', 5, 'Đại Thừa', 'Mahayana'),
    Level(100, 'feathered-wing', 6, 'Phi Thăng', 'Ascension'),

    GlobalLevel(1, 'person', 1, 'Nhân Tiên', 'Human Immortal'),
    GlobalLevel(5, 'mountaintop', 2, 'Địa Tiên', 'Earth Immortal'),
    GlobalLevel(10, 'cloud-ring', 2, 'Thiên Tiên', 'Heaven Immortal'),
    GlobalLevel(15, 'diploma', 3, 'Chân Tiên', 'True Immortal'),
    GlobalLevel(20, 'moon-orbit', 3, 'Huyền Tiên', 'Mystic Immortal'),
    GlobalLevel(25, 'gold-bar', 4, 'Kim Tiên', 'Golden Immortal'),
    GlobalLevel(30, 'book-pile', 4, 'Thái Ất', 'Taiyi Immortal'),
    GlobalLevel(35, 'star-gate', 5, 'Đại La', 'Daluo Immortal'),
    GlobalLevel(40, 'ringing-bell', 5, 'Chuẩn Thánh', 'Half-Saint'),
    GlobalLevel(50, 'angel-wings', 6, 'Thánh Nhân', 'Saint'),

    Uses(1, 'chat-bubble', 1, 'Kết Giao', 'First Hello'),
    Uses(50, 'conversation', 1, 'Khách Quen', 'Regular'),
    Uses(200, 'shaking-hands', 2, 'Tri Âm', 'Kindred Spirit'),
    Uses(500, 'linked-rings', 3, 'Tâm Giao', 'Heart to Heart'),
    Uses(1000, 'footsteps', 4, 'Đồng Hành', 'Travel Companion'),
    Uses(2500, 'chained-heart', 5, 'Bất Ly Thân', 'Inseparable'),
    Uses(5000, 'nested-hearts', 6, 'Tri Kỷ', 'Soulmate'),
    Uses(10000, 'old-king', 6, 'Vạn Niên', 'Ten Thousand Years'),

    { Key: 'math-100', Group: 'games', Icon: 'calculator', Stars: 2, vi: ['Tính Nhẩm', '/quick-math 100 điểm'], en: ['Mental Math', '/quick-math: 100 points'], Of: p => Math.max(0, ...Object.values(p.math)), Goal: 100 },
    { Key: 'math-all', Group: 'games', Icon: 'graduate-cap', Stars: 3, vi: ['Toàn Tài', `Có điểm ở cả ${Difficulties.length} độ khó`], en: ['All-Rounder', `Score on all ${Difficulties.length} difficulties`], Of: p => Object.values(p.math).filter(n => n > 0).length, Goal: Difficulties.length },
    { Key: 'math-asian', Group: 'games', Icon: 'brainstorm', Stars: 4, vi: ['Thần Toán', '1000 điểm ở độ khó Asian'], en: ['Divine Calculation', '1000 points on Asian'], Of: p => p.math.Asian ?? 0, Goal: 1000 },
    { Key: '2048-512', Group: 'games', Icon: 'cubeforce', Stars: 2, vi: ['Tụ Hợp', '/game-2048 ra ô 512'], en: ['Coming Together', '/game-2048: tile 512'], Of: p => Math.max(0, ...Object.values(p.tiles)), Goal: 512 },
    { Key: '2048-1024', Group: 'games', Icon: 'cube', Stars: 3, vi: ['Dung Hợp', '/game-2048 ra ô 1024'], en: ['Fusion', '/game-2048: tile 1024'], Of: p => Math.max(0, ...Object.values(p.tiles)), Goal: 1024 },
    { Key: '2048-tile', Group: 'games', Icon: 'cubes', Stars: 4, vi: ['Hợp Nhất', '/game-2048 ra ô 2048'], en: ['Merged as One', '/game-2048: tile 2048'], Of: p => Math.max(0, ...Object.values(p.tiles)), Goal: 2048 },
    { Key: '2048-hidden', Group: 'games', Icon: 'blindfold', Stars: 5, vi: ['Tâm Nhãn', 'Ra ô 512 khi bàn cờ ẩn'], en: ['Mind\'s Eye', 'Tile 512, hidden board'], Of: p => Math.max(p.tiles.hidden ?? 0, p.tiles.anomaly ?? 0), Goal: 512 },
    { Key: '2048-4096', Group: 'games', Icon: 'rocket', Stars: 6, vi: ['Siêu Việt', '/game-2048 ra ô 4096'], en: ['Beyond', '/game-2048: tile 4096'], Of: p => Math.max(0, ...Object.values(p.tiles)), Goal: 4096 },
    // Challenges: 512 usually takes about 290 moves, 270 only a good game (simulated)
    { Key: '2048-modes', Group: 'games', Icon: 'divided-square', Stars: 3, vi: ['Tứ Tượng', `Ô 256 ở cả ${Object.keys(Game2048_Modes).length} chế độ`], en: ['Four Symbols', `Tile 256 in all ${Object.keys(Game2048_Modes).length} modes`], Of: p => Object.keys(Game2048_Modes).filter(m => p.tiles[m] >= 256).length, Goal: Object.keys(Game2048_Modes).length },
    { Key: '2048-fast', Group: 'games', Icon: 'fast-arrow', Stars: 4, vi: ['Thần Tốc', 'Ô 512 trong 270 bước'], en: ['Godspeed', 'Tile 512 within 270 moves'], Of: p => (Of2048(p).reachedAt?.[512] <= 270) ? 1 : 0, Goal: 1 },
    { Key: '2048-noundo', Group: 'games', Icon: 'return-arrow', Stars: 4, vi: ['Bất Hối', 'Ô 1024 không dùng Undo'], en: ['No Regrets', 'Tile 1024 without Undo'], Of: p => (Of2048(p).tile >= 1024 && Of2048(p).undos === 0) ? 1 : 0, Goal: 1 },
    { Key: '2048-swap', Group: 'games', Icon: 'clockwise-rotation', Stars: 4, vi: ['Biến Hóa', 'Ô 512 ở chế độ Swap'], en: ['Shifting Ground', 'Tile 512 in Swap mode'], Of: p => p.tiles.swap ?? 0, Goal: 512 },
    { Key: '2048-anomaly', Group: 'games', Icon: 'lightning-storm', Stars: 6, vi: ['Nghịch Thiên', 'Ô 512 ở chế độ Anomaly'], en: ['Against Heaven', 'Tile 512 in Anomaly'], Of: p => p.tiles.anomaly ?? 0, Goal: 512 },
    // Between the 512 and the 2048 of each mode (owner's wish), 2048 stays the last one of these 3
    ...[['hidden', 'third-eye', 6, 'Tuệ Nhãn', 'Eye of Wisdom'], ['swap', 'juggler', 5, 'Ứng Biến', 'Quick to Adapt'], ['anomaly', 'sparkles', 6, 'Kỳ Tích', 'Miracle']]
        .map(([mode, Icon, Stars, vi, en]) => ({ Key: `2048-${mode}-1024`, Group: 'games', Icon, Stars, vi: [vi, `Ô 1024 ở chế độ ${Game2048_Modes[mode].name}`], en: [en, `Tile 1024 in ${Game2048_Modes[mode].name} mode`], Of: p => p.tiles[mode] ?? 0, Goal: 1024 })),
    { Key: '2048-modes-1024', Group: 'games', Icon: 'octogonal-eye', Stars: 6, vi: ['Bát Quái', `Ô 1024 ở cả ${Object.keys(Game2048_Modes).length} chế độ`], en: ['Eight Trigrams', `Tile 1024 in all ${Object.keys(Game2048_Modes).length} modes`], Of: p => Object.keys(Game2048_Modes).filter(m => p.tiles[m] >= 1024).length, Goal: Object.keys(Game2048_Modes).length },
    ...[['default', 8192, 'trophy', 'Thần Thoại', 'Myth', 'thường'], ['hidden', 2048, 'eyeball', 'Thiên Nhãn', 'Heaven\'s Eye'], ['swap', 2048, 'card-random', 'Thiên Biến Vạn Hóa', 'Ever-Changing'], ['anomaly', 2048, 'dragon-head', 'Siêu Phàm', 'Superhuman']]
        .map(([mode, tile, Icon, vi, en, Name = Game2048_Modes[mode].name]) => ({ Key: `2048-${mode}-${tile}`, Group: 'games', Icon, Stars: 6, Secret: true, vi: [vi, `Ô ${tile} ở chế độ ${Name}`], en: [en, `Tile ${tile} in ${Game2048_Modes[mode].name} mode`], Of: p => p.tiles[mode] ?? 0, Goal: tile })),
    { Key: '2048-lost', Group: 'games', Icon: 'skull-crack', Stars: 2, Secret: true, vi: ['Thảm Bại', '2048: thua trước ô 64'], en: ['Crushing Defeat', '2048: lose before tile 64'], Of: p => (Of2048(p).lost && Of2048(p).tile < 64) ? 1 : 0, Goal: 1 },
    { Key: 'math-fast', Group: 'games', Icon: 'supersonic-arrow', Stars: 4, Secret: true, vi: ['Chớp Nhoáng', 'Trả lời đúng trong 2 giây'], en: ['In a Flash', 'Right answer within 2s'], Of: p => (OfMath(p).Fastest <= 2) ? 1 : 0, Goal: 1 },
    { Key: 'math-close', Group: 'games', Icon: 'alarm-clock', Stars: 4, Secret: true, vi: ['Ngàn Cân Treo Sợi Tóc', 'Trả lời khi còn dưới 0.5s'], en: ['By a Hair', 'Right with under 0.5s left'], Of: p => (OfMath(p).Left < 0.5) ? 1 : 0, Goal: 1 },
    { Key: 'game-727', Group: 'games', Icon: 'seven-pointed-star', Stars: 5, Secret: true, vi: ['Khi Sensei Thấy Nó', 'Hết ván, điểm có số 727'], en: ['When You See It', 'End a game with 727 in it'], Of: p => ((Of2048(p).over && Has727(Of2048(p).score)) || Has727(OfMath(p).Score)) ? 1 : 0, Goal: 1 },

    Checks(10, 'spyglass', 1, 'Hiếu Kỳ', 'Curious'),
    Checks(100, 'mountain-climbing', 2, 'Kiên Trì', 'Persistent'),
    Checks(500, 'burning-eye', 4, 'Chấp Niệm', 'Obsessed'),
    Checks(1000, 'radar-sweep', 5, 'Gaydar Uy Tín', 'Certified Gaydar'),
    Averages(25, 'abacus', 2, 'Thận Trọng', 'Careful'),
    Averages(75, 'notebook', 3, 'Khảo Sát', 'Surveyor'),
    Averages(150, 'histogram', 4, 'Thống Kê', 'Statistician'),
    Averages(300, 'erlenmeyer', 5, 'Bác Học', 'Scholar'),
    { Key: 'howgay-middle', Group: 'howgay', Icon: 'yin-yang', Stars: 3, vi: ['Trung Dung', 'Trung bình ra 50.xxxx%'], en: ['Golden Mean', 'Average of 50.xxxx%'], Of: p => p.howgay.Middle ? 1 : 0, Goal: 1 },
    { Key: 'howgay-ranges', Group: 'howgay', Icon: 'drama-masks', Stars: 4, vi: ['Đa Diện', `Đủ ${NormalCases.length} khoảng kết quả`], en: ['Many Faces', `Get all ${NormalCases.length} ranges`], Of: p => p.howgay.Ranges, Goal: NormalCases.length },
    { Key: 'howgay-max', Group: 'howgay', Icon: 'rainbow-star', Stars: 3, vi: ['Why Are U Gay', `/how-gay từ ${GayMin}% trở lên`], en: ['Why Are U Gay', `/how-gay: ${GayMin}% or more`], Of: p => (p.howgay.Max >= GayMin) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-min', Group: 'howgay', Icon: 'muscle-up', Stars: 3, vi: ['Can You Feel My Heart', `/how-gay từ ${ChadMax}% trở xuống`], en: ['Can You Feel My Heart', `/how-gay: ${ChadMax}% or less`], Of: p => (p.howgay.Min <= ChadMax) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-hidden-3', Group: 'howgay', Icon: 'unlocking', Stars: 4, vi: ['Thám Hiểm', 'Gặp 3 kết quả ẩn'], en: ['Explorer', 'Get 3 hidden results'], Of: HiddenMet, Goal: 3 },
    { Key: 'howgay-hidden-all', Group: 'howgay', Icon: 'enlightenment', Stars: 6, vi: ['Toàn Tri', `Gặp đủ ${Hidden.length} kết quả ẩn`], en: ['All-Knowing', `Get all ${Hidden.length} hidden results`], Of: HiddenMet, Goal: Hidden.length },
    ...Hidden,

    Drawn(1, 'prayer', 1, 'Ước Nguyện', 'A Wish'),
    Drawn(30, 'candle-light', 2, 'Thành Tâm', 'Sincere'),
    Drawn(100, 'calendar', 3, 'Chuyên Cần', 'Dedicated'),
    Drawn(365, 'cycle', 5, 'Chu Niên', 'Full Year'),
    { Key: 'omikuji-best', Group: 'omikuji', Icon: 'shamrock', Stars: 2, vi: ['Hồng Phúc', 'Rút được 大吉 Đại Cát'], en: ['Blessed', 'Draw 大吉 Great Fortune'], Of: p => OfFortune(p, '大吉'), Goal: 1 },
    { Key: 'omikuji-worst', Group: 'omikuji', Icon: 'raven', Stars: 2, vi: ['Hung Tinh', 'Rút phải 大凶 Đại Hung'], en: ['Unlucky Star', 'Draw 大凶 Great Misfortune'], Of: p => OfFortune(p, '大凶'), Goal: 1 },
    { Key: 'omikuji-gate', Group: 'omikuji', Icon: 'closed-doors', Stars: 2, vi: ['Tận Cùng', 'Tới trước Chung Yên Môn'], en: ['End of the Line', 'Reach the Gate of the End'], Of: p => Math.min(Met(p, Normal.filter(c => c.Place === '7')), 1), Goal: 1 },
    { Key: 'omikuji-local', Group: 'omikuji', Icon: 'direction-signs', Stars: 3, vi: ['Thổ Địa', 'Đủ 4 cảnh của một nơi'], en: ['Local Guide', 'All 4 scenes of a place'], Of: p => Math.max(...Places.map(k => Met(p, Normal.filter(c => c.Place === k)))), Goal: 4 },
    { Key: 'omikuji-again', Group: 'omikuji', Icon: 'knot', Stars: 3, vi: ['Hữu Duyên', 'Gặp lại một thẻ 5 lần'], en: ['Fated', 'Draw the same card 5 times'], Of: p => Math.max(0, ...Object.values(p.cards)), Goal: 5 },
    { Key: 'omikuji-fortunes', Group: 'omikuji', Icon: 'crystal-ball', Stars: 4, vi: ['Vận Mệnh', `Đủ ${Fortunes.length} vận thường`], en: ['Every Fate', `All ${Fortunes.length} normal fortunes`], Of: p => Fortunes.filter(f => OfFortune(p, f)).length, Goal: Fortunes.length },
    { Key: 'omikuji-character', Group: 'omikuji', Icon: 'paper-lantern', Stars: 3, vi: ['Kỳ Ngộ', 'Gặp một thẻ nhân vật'], en: ['Chance Meeting', 'Draw a character card'], Of: p => Math.min(Met(p, Characters), 1), Goal: 1 },
    { Key: 'omikuji-rin', Group: 'omikuji', Icon: 'fox', Stars: 5, vi: ['Bái Kiến', 'Gặp Yukizora Rin'], en: ['The Audience', 'Draw Yukizora Rin'], Of: p => Met(p, Characters.filter(c => c.Fortune === '神託')), Goal: 1 },
    { Key: 'omikuji-places', Group: 'omikuji', Icon: 'treasure-map', Stars: 3, vi: ['Chu Du', `Đi đủ ${Places.length} nơi`], en: ['Grand Tour', `Visit all ${Places.length} places`], Of: p => Places.filter(k => Normal.some(c => c.Place === k && p.cards[c.Key])).length, Goal: Places.length },
    { Key: 'omikuji-scenes', Group: 'omikuji', Icon: 'mountains', Stars: 5, vi: ['Toàn Cảnh', `Rút đủ ${Normal.length} cảnh`], en: ['Panorama', `Draw all ${Normal.length} scenes`], Of: p => Met(p, Normal), Goal: Normal.length },
    { Key: 'omikuji-characters', Group: 'omikuji', Icon: 'meeple-circle', Stars: 6, vi: ['Viên Mãn', `Gặp đủ ${Characters.length} nhân vật`], en: ['Full Circle', `Meet all ${Characters.length} characters`], Of: p => Met(p, Characters), Goal: Characters.length },
    { Key: 'omikuji-newyear', Group: 'omikuji', Icon: 'sunrise', Stars: 4, Secret: true, vi: ['Nguyên Đán', 'Rút quẻ ngày 1 tháng 1'], en: ['New Year\'s Day', 'Draw on January 1'], Of: p => (p.did.Drew && p.day === '01-01') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-tanabata', Group: 'omikuji', Icon: 'star-swirl', Stars: 4, Secret: true, vi: ['Thất Tịch', 'Rút quẻ ngày 7 tháng 7'], en: ['Star Festival', 'Draw on July 7'], Of: p => (p.did.Drew && p.day === '07-07') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-misfortunes', Group: 'omikuji', Icon: 'broken-heart', Stars: 3, Secret: true, vi: ['Tam Tai', 'Rút phải 大凶 3 lần'], en: ['Triple Misfortune', 'Draw 大凶 3 times'], Of: p => Normal.filter(c => c.Fortune === '大凶').reduce((n, c) => n + (p.cards[c.Key] || 0), 0), Goal: 3 },
    { Key: 'omikuji-reunion', Group: 'omikuji', Icon: 'heart-plus', Stars: 5, Secret: true, vi: ['Trùng Phùng', 'Gặp lại một nhân vật'], en: ['Meeting Again', 'Meet a character twice'], Of: p => Math.max(...Characters.map(c => p.cards[c.Key] || 0)), Goal: 2 },
    { Key: 'omikuji-old', Group: 'omikuji', Limited: true, Icon: 'hourglass', Stars: 4, vi: ['Cố Nhân', 'Rút quẻ trước v2.0.0'], en: ['Old Friend', 'Drew before v2.0.0'], Of: p => Math.min(p.lastSeason, 1), Goal: 1 }
]

// Emote + what Seia says about it (Note / Hint: [vi, en], a new easter egg of /how-gay has none until it's written in notes.js)
for (const s of Stamps) {
    if (s.Emote === undefined) s.Emote = Emotes[s.Key]
    const [vi = '', en = '', hintVi = '', hintEn = ''] = Notes[s.Key] ?? []
    s.Note = { vi, en }
    s.Hint = { vi: hintVi, en: hintEn }
}

module.exports = { Stamps, Groups, Colors }
