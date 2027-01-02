const { Cards } = require('../Omikuji/cards')
const SpecialCases = require('../Howgay/special-cases')
const { NormalCases, ChadMax, GayMin } = require('../Howgay/config')
const { Difficulties, MultiList, HarderEvery } = require('../QuickMath/config')
const { Mods: MathMods } = require('../QuickMath/mods')
const { Mods: Mods2048, Multi } = require('../../Functions/Fun/Game-2048/2048-Mods')
const Emotes = require('./emotes')
const Notes = require('./notes')

/*
The stamps of /stamp-book (achievements, v2.0.0). One entry = one stamp, nothing else to change (not even the database):
- Key: saved in the database, never rename it (no dots)
- Icon: a key of icons.js, Stars: 1 - 6 (colours of Colors below). How many stamps have how many stars is a bell (owner's
  rule, v2.6.0; the shares of Iochi Mari's /song-gacha were too harsh): about 5% 1 star, 15% 2, 30% 3, 30% 4, 15% 5, 5% 6, and every section has
  a top one with 6. A new stamp: place it by how much it takes compared to the others here, not by how special it feels, and keep those shares
- Its emote is in emotes.js (shown instead of the icon, which stays for when the emote can't be loaded); the hidden cases of /how-gay
  have the emote of their case
- vi / en: [name, how to get it]. Names: Vietnamese = a word everybody knows, Sino-Vietnamese when there is one (owner: nothing too
  rare), English = its meaning. Global levels = the realms of cultivation novels
  (one realm per person, they take it along everywhere), server levels = their position in the sect (every server is one; owner, v2.6.0).
  Except the memes, which keep their own name (WYSI, Khi Sensei Thấy Nó, Why Are U Gay, Can You Feel My Heart, Gaydar Uy Tín)
- Of(p) = how far the user is, Goal = when the stamp is theirs. p = ProgressOf in Functions/Fun/stamp-book.js:
  { owned (Key of a stamp -> when it was given), level, global (level), uses, cards (Key -> times drawn), mine (Keys of the characters they wrote), lastSeason (draws before v2.0.0), math (difficulty -> best score), mathLevel (difficulty -> level of the best game), mathGames (every best game of a difficulty + set of mods, and the one that just ended: { from, mods, level }), games2048 (every set of mods they played: { mode, mods, tile: the
    biggest tile of the best game }), mari (Iochi Mari's /song-gacha and /song-guess, MariFeed in Functions/Fun/mari.js), day ('01-31', UTC+7), did (what just happened, see AfterCommand: only there right after it), howgay: { Min, Max, Total, Averages (average checks), Ranges (normal
    ranges met), Middle (an average result of 50.0000 - 50.9999%), Special (key -> times) } }
- GoalOf(p) (optional) = a goal that changes, Goal is only used while it isn't known. Number: true = the goal is drawn on the seal
- Secret: name and how stay hidden ("???") until the user has it
- After: the Key of another stamp; hidden like a secret one until the user has that one. Steps(...) sets it for a row of stamps (owner: only
  the lowest stamp of a 2048 mod is shown, and each one only opens the next, one step at a time)
- Face: a character of /omikuji, its picture (their face) stays a "?" until the user met them, like in /omikuji-stats. The name is shown
- Limited: can't be earned anymore. Those who don't have it see it faint with an "expired" tape, and it isn't counted in their total
*/
// Same colours as the stars of Iochi Mari's /song-gacha (Arknights: Endfield), 1 star first
const Colors = ['#a3a6bd', '#2fbf8f', '#4a9df2', '#b76bff', '#ffc83d', '#ff5a4d']

// Sections of the pictures and pages of the menu, in this order (Functions/Images/stamp-book.js shares them between the 2 pictures).
// Shared = counted over every server Seia is in (owner's choice, v2.1.0: nobody has to use 10,000 commands on each server): numbers are
// added up, of scores the best one counts, and a stamp got on one server is in their book everywhere.
// Note (optional): a line above the details of the section
// Not Shared = only what they did on that server: its own level, and /omikuji (only Lazy Gang has it)
const Groups = [
    { Key: 'level', vi: 'Chức vụ · Level server', en: 'Position · Server level', Emote: '<:arona:1245354648651563101>' },
    { Key: 'global', Shared: true, vi: 'Tu vi · Level toàn cầu', en: 'Cultivation · Global level', Emote: '<a:LYG_Planet:1084085941821513789>' },
    {
        Key: 'uses', Shared: true, vi: 'Dùng lệnh', en: 'Commands', Emote: '<:SeiaPeek:1244890461592621147>',
        Note: { vi: 'Lệnh của Iochi Mari cũng được tính vào đây.', en: 'Commands of Iochi Mari count here too.' }
    },
    { Key: 'games', Shared: true, vi: 'Minigame', en: 'Minigames', Emote: Emotes['math-asian'] },
    { Key: 'howgay', Shared: true, vi: '/how-gay', en: '/how-gay', Emote: Emotes['howgay-max'] },
    { Key: 'omikuji', vi: '/omikuji', en: '/omikuji', Emote: '<:LYG_Omikuji:1084322622491344937>' },
    {
        Key: 'mari', Shared: true, vi: 'Iochi Mari · Gacha', en: 'Iochi Mari · Gacha', Emote: '<:Mari_Pray:1269896593554018314>',
        Note: { vi: 'Ấn của `/song-gacha` bên Iochi Mari. Có ấn mới thì em báo ở lệnh kế tiếp của em.', en: 'Stamps for Iochi Mari\'s `/song-gacha`. I tell you about new ones after your next command with me.' }
    },
    {
        Key: 'guess', Shared: true, vi: 'Iochi Mari · Đoán bài', en: 'Iochi Mari · Song guess', Emote: Emotes['guess-right-100'],
        Note: { vi: 'Ấn của `/song-guess` chơi đơn bên Iochi Mari. Có ấn mới thì em báo ở lệnh kế tiếp của em.', en: 'Stamps for Iochi Mari\'s `/song-guess` (single player). I tell you about new ones after your next command with me.' }
    },
    {
        Key: 'game2048', Shared: true, vi: 'Game 2048', en: 'Game 2048', Emote: '<:title_2048:1086287514790268939>',
        Note: { vi: 'Ghép mod kiểu nào cũng được: một ván tính cho ấn của từng mod có trong ván đó.', en: 'Any set of mods works: a game counts for the stamps of each mod in it.' }
    }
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
    return { Key: `howgay-${db}`, Group: 'howgay', Icon, Emote, Stars: 4, Secret: true, vi: [vi, `/how-gay ra ${key}xxx%`], en: [en, `/how-gay gives ${key}xxx%`], Of: p => p.howgay.Special[db] ? 1 : 0, Goal: 1 }
})

const HiddenMet = (p) => Hidden.filter(s => p.owned[s.Key] || s.Of(p)).length

const Normal = Cards.filter(c => !c.Character), Characters = Cards.filter(c => c.Character), Places = [...new Set(Normal.map(c => c.Place))]
const Met = (p, list) => list.filter(c => p.cards[c.Key]).length
const Draws = (p) => Object.values(p.cards).reduce((n, v) => n + v, 0) + p.lastSeason
const Fortunes = [...new Set(Normal.map(c => c.Fortune))], OfFortune = (p, f) => Math.min(Met(p, Normal.filter(c => c.Fortune === f)), 1)
const Drawn = (n, Icon, Stars, vi, en) => ({ Key: `omikuji-${n}`, Group: 'omikuji', Icon, Stars, vi: [vi, (n === 1) ? 'Rút quẻ lần đầu' : `Rút quẻ ${n} lần`], en: [en, (n === 1) ? 'Draw your first slip' : `Draw ${n} slips`], Of: Draws, Goal: n })
const Checks = (n, Icon, Stars, vi, en) => ({ Key: `howgay-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `Được kiểm tra ${n} lần`], en: [en, `Checked ${n} times`], Of: p => p.howgay.Total, Goal: n })
const Averages = (n, Icon, Stars, vi, en) => ({ Key: `howgay-average-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `${n} lần kiểu trung bình`], en: [en, `${n} average checks`], Of: p => p.howgay.Averages, Goal: n })

// Meeting one character of /omikuji. Who wrote it has met it (owner, v2.12.1); every other stamp wants real draws
const Meet = (key, Key, Icon, Stars, vi, en) => {
    const card = Characters.find(c => c.Key === key)
    return { Key, Group: 'omikuji', Icon, Stars, Face: true, vi: [vi, `Gặp ${card.Name}`], en: [en, `Draw ${card.Name}`], Of: p => (p.mine?.includes(key)) ? 1 : Met(p, [card]), Goal: 1 }
}

// Numbers of a game that just ended (interaction.Did), {} when none did
const Done2048 = (p, Test) => (p.did.Game2048 ?? []).some(Test) ? 1 : 0, OfMath = (p) => p.did.Math ?? {}
const Has727 = (score) => String(score ?? '').replace(/\D/g, '').includes('727')

/*
/game-2048, its own section (v2.3.0, owner's idea). A game with several mods counts for the stamps of each of them, no stamp wants an exact
set of mods (only "no mod" ones want none); the stamps of Anomaly want Hidden + Swap, whatever else is on. The highest tile of a mod (owner, v2.10.0: 2048 was
far too much for the hard ones): what a careful simulated player still reaches: 1024 in under 8% of the games = 512 (Hidden + Swap, the 3 bombs, Move Limit), 2048 hardly
ever = 1024 (Swap, Crossed Wires, Blitz, Gravity, Stone), else 2048 / 4096, no mod 8192. The number in a Key is the tile it had before: a Key never changes.
"Few moves" = moves made until that tile was there, an undone one counts too (an undo gives another new tile), only without mods
*/
const Tile = (p, Test) => Math.max(0, ...p.games2048.filter(Test).map(g => g.tile)), With = (...mods) => g => mods.every(m => g.mods.includes(m)), Plain = g => g.mode === 'default'
const Tile2048 = (Key, tile, Icon, Stars, vi, en, Test, how) => ({ Key, Group: 'game2048', Icon, Stars, vi: [vi, `${how[0]}ô ${tile}`], en: [en, `${how[1]}tile ${tile}`], Of: p => Tile(p, Test), Goal: tile })
const Any2048 = (Key, tile, Icon, Stars, vi, en) => Tile2048(Key, tile, Icon, Stars, vi, en, () => true, ['/game-2048: ', '/game-2048: '])
const Mod2048 = (mod, tile, Icon, Stars, vi, en, Key = `2048-${mod}-${tile}`) => Tile2048(Key, tile, Icon, Stars, vi, en, With(mod), [`Mod ${Mods2048[mod].nameVi}: `, `${Mods2048[mod].name}: `])
const Both2048 = (tile, Icon, Stars, vi, en, Key = `2048-anomaly-${tile}`) => Tile2048(Key, tile, Icon, Stars, vi, en, With('hidden', 'swap'), ['Bàn cờ ẩn + Đổi chỗ: ', 'Hidden + Swap: '])
const Few2048 = (Key, tile, max, Icon, Stars, vi, en) => ({ Key, Group: 'game2048', Icon, Stars, vi: [vi, `Không mod: ô ${tile} trong ${max} nước`], en: [en, `No mod: tile ${tile} within ${max} moves`], Of: p => Done2048(p, g => Plain(g) && g.spentAt?.[tile] <= max), Goal: 1 })
//That tile with n different mods, together or one after the other
const Many2048 = (Key, tile, n, Icon, Stars, vi, en) => ({ Key, Group: 'game2048', Icon, Stars, vi: [vi, `Ô ${tile} với ${n} mod khác nhau`], en: [en, `Tile ${tile} with ${n} different mods`], Of: p => Object.keys(Mods2048).filter(m => Tile(p, With(m)) >= tile).length, Goal: n })
const Combo2048 = (Key, tile, Icon, Stars, vi, en, Test, how) => Tile2048(Key, tile, Icon, Stars, vi, en, Test, how)
//Each one opens the next
const Steps = (...list) => list.map((s, i) => (i) ? { ...s, After: list[i - 1].Key } : s)
// Hidden ones with a condition: Test = a game of Did.Game2048 (feats = Feat() of Game-2048.js)
// mods = the ones it can only happen with: named in the text AND in the hint (owner, v2.19.0: trying every mod to find out is a pain), the condition
// itself stays a riddle
const ModsText = (mods, lang) => `${(lang === 'vi') ? 'Mod ' : ''}${mods.map(m => Mods2048[m][(lang === 'vi') ? 'nameVi' : 'name']).join((lang === 'vi') ? ' hoặc ' : ' or ')}`
const Feat2048 = (name, Icon, Stars, vi, en, howVi, howEn, Test, mods = []) => ({
    Key: `2048-feat-${name}`, Group: 'game2048', Icon, Stars, Secret: true, Of: p => Done2048(p, Test), Goal: 1,
    vi: [vi, (mods.length) ? `${ModsText(mods, 'vi')}: ${howVi}` : howVi], en: [en, (mods.length) ? `${ModsText(mods, 'en')}: ${howEn}` : howEn],
    ...(mods.length) ? { HintMods: { vi: ModsText(mods, 'vi'), en: `With ${ModsText(mods, 'en')}` } } : {}
})
const Stamps2048 = [
    Any2048('2048-512', 512, 'cubeforce', 2, 'Tụ Hợp', 'Coming Together'),
    Any2048('2048-1024', 1024, 'cube', 3, 'Dung Hợp', 'Fusion'),
    ...Steps(
        Any2048('2048-tile', 2048, 'cubes', 4, 'Hợp Nhất', 'Merged as One'),
        Any2048('2048-4096', 4096, 'rocket', 5, 'Siêu Việt', 'Beyond'),
        Tile2048('2048-default-8192', 8192, 'trophy', 6, 'Thần Thoại', 'Myth', Plain, ['Không mod: ', 'No mod: '])
    ),
    //About half of the games that get there need no more (simulated)
    ...Steps(
        Few2048('2048-fast', 512, 270, 'fast-arrow', 3, 'Tinh Gọn', 'Lean'),
        Few2048('2048-lean-1024', 1024, 520, 'trail', 4, 'Tối Giản', 'Minimalist'),
        Few2048('2048-lean-2048', 2048, 1000, 'bullseye', 4, 'Tối Ưu', 'Optimal')
    ),
    { Key: '2048-noundo', Group: 'game2048', Icon: 'return-arrow', Stars: 3, vi: ['Bất Hối', 'Ô 1024 không dùng Undo'], en: ['No Regrets', 'Tile 1024 without Undo'], Of: p => Done2048(p, g => g.tile >= 1024 && g.undos === 0), Goal: 1 },
    ...Steps(
        Many2048('2048-modes', 256, 4, 'divided-square', 3, 'Tứ Tượng', 'Four Symbols'),
        Many2048('2048-modes-1024', 1024, 8, 'octogonal-eye', 5, 'Bát Quái', 'Eight Trigrams')
    ),

    ...Steps(
        Mod2048('hidden', 256, 'dead-eye', 3, 'Bịt Mắt Bắt Dê', 'Blind Man\'s Buff'),
        Mod2048('hidden', 512, 'blindfold', 3, 'Tâm Nhãn', 'Mind\'s Eye', '2048-hidden'),
        Mod2048('hidden', 1024, 'third-eye', 4, 'Tuệ Nhãn', 'Eye of Wisdom'),
        Mod2048('hidden', 2048, 'eyeball', 5, 'Thiên Nhãn', 'Heaven\'s Eye'),
        Mod2048('hidden', 4096, 'all-seeing-eye', 6, 'Thần Nhãn', 'Divine Eye')
    ),
    ...Steps(
        Mod2048('swap', 128, 'card-pick', 2, 'Tráo Bài', 'Card Trick', '2048-swap-256'),
        Mod2048('swap', 256, 'clockwise-rotation', 2, 'Biến Hóa', 'Shifting Ground', '2048-swap'),
        Mod2048('swap', 512, 'juggler', 3, 'Ứng Biến', 'Quick to Adapt', '2048-swap-1024'),
        Mod2048('swap', 1024, 'card-random', 5, 'Thiên Biến Vạn Hóa', 'Ever-Changing', '2048-swap-2048')
    ),
    ...Steps(
        Both2048(128, 'lightning-storm', 3, 'Nghịch Thiên', 'Against Heaven', '2048-anomaly'),
        Both2048(256, 'sparkles', 4, 'Kỳ Tích', 'Miracle', '2048-anomaly-1024'),
        Both2048(512, 'dragon-head', 5, 'Siêu Phàm', 'Superhuman', '2048-anomaly-2048')
    ),
    ...Steps(
        Mod2048('rotate', 256, 'spinning-top', 2, 'Chóng Mặt', 'Dizzy'),
        Mod2048('rotate', 1024, 'anticlockwise-rotation', 3, 'Xoay Chuyển', 'Turning Point'),
        Mod2048('rotate', 2048, 'spinning-blades', 4, 'Càn Khôn', 'Heaven and Earth'),
        Mod2048('rotate', 4096, 'star-cycle', 5, 'Luân Hồi', 'Reincarnation')
    ),
    ...Steps(
        Mod2048('controls', 256, 'gamepad', 2, 'Bấm Nhầm', 'Wrong Button'),
        Mod2048('controls', 512, 'joystick', 3, 'Dò Đường', 'Feeling the Way'),
        Mod2048('controls', 1024, 'keyboard', 4, 'Vô Chiêu Thắng Hữu Chiêu', 'The Technique of No Technique')
    ),
    ...Steps(
        Mod2048('limit', 256, 'piggy-bank', 3, 'Tiết Kiệm', 'Thrifty'),
        Mod2048('limit', 512, 'tally-mark-5', 4, 'Thần Cơ Diệu Toán', 'Master Strategist')
    ),
    ...Steps(
        Mod2048('frozen', 256, 'snowman', 2, 'Rét Run', 'Shivering'),
        Mod2048('frozen', 1024, 'snowflake-2', 3, 'Phá Băng', 'Icebreaker'),
        Mod2048('frozen', 2048, 'snowflake-1', 4, 'Băng Tâm', 'Heart of Ice')
    ),
    ...Steps(
        Mod2048('blitz', 256, 'running-ninja', 2, 'Khởi Động', 'Warm-Up'),
        Mod2048('blitz', 512, 'stopwatch', 3, 'Tốc Chiến', 'Swift Battle', '2048-blitz-1024'),
        Mod2048('blitz', 1024, 'running-shoe', 4, 'Tốc Thắng', 'Swift Victory', '2048-blitz-2048')
    ),
    ...Steps(
        Mod2048('gravity', 256, 'falling-leaf', 2, 'Rơi Tự Do', 'Free Fall'),
        Mod2048('gravity', 512, 'falling', 3, 'Khinh Công', 'Light Steps', '2048-gravity-1024'),
        Mod2048('gravity', 1024, 'fluffy-wing', 4, 'Phi Thiên', 'Flying to Heaven', '2048-gravity-2048')
    ),
    ...Steps(
        Mod2048('twins', 256, 'two-coins', 2, 'Có Đôi Có Cặp', 'Two by Two'),
        Mod2048('twins', 1024, 'two-shadows', 3, 'Song Toàn', 'Both at Once'),
        Mod2048('twins', 2048, 'double-dragon', 4, 'Vô Song', 'Peerless')
    ),
    ...Steps(
        Mod2048('stone', 256, 'falling-boulder', 2, 'Vấp Đá', 'Stumbling Block'),
        Mod2048('stone', 512, 'rock', 3, 'Bàn Thạch', 'Solid as Rock', '2048-stone-1024'),
        Mod2048('stone', 1024, 'stone-stack', 4, 'Ngu Công', 'Moving Mountains', '2048-stone-2048')
    ),
    ...Steps(
        Mod2048('bomb', 128, 'fire-bomb', 2, 'Châm Ngòi', 'Lighting the Fuse', '2048-bomb-256'),
        Mod2048('bomb', 256, 'time-bomb', 3, 'Gỡ Bom', 'Bomb Disposal', '2048-bomb-1024'),
        Mod2048('bomb', 512, 'detonator', 4, 'Thập Tử Nhất Sinh', 'Narrow Escape', '2048-bomb-2048'),
        { Key: '2048-bomb-4096', Group: 'game2048', Icon: 'burning-skull', Stars: 5, vi: ['Bất Tử', 'Bom đôi: ô 512 không dùng Undo'], en: ['Immortal', 'Double Trouble: tile 512, no Undo'], Of: p => Done2048(p, g => g.mods.includes('bomb') && g.tile >= 512 && g.undos === 0), Goal: 1 }
    ),
    ...Steps(
        Mod2048('bomb-random', 128, 'land-mine', 2, 'Bãi Mìn', 'Minefield', '2048-bomb-random-256'),
        Mod2048('bomb-random', 256, 'minefield', 3, 'Dò Mìn', 'Minesweeper', '2048-bomb-random-1024'),
        Mod2048('bomb-random', 512, 'clover', 4, 'Phúc Lớn Mạng Lớn', 'Blessed Life', '2048-bomb-random-2048')
    ),
    ...Steps(
        Mod2048('bomb-true', 128, 'cuckoo-clock', 2, 'Tích Tắc', 'Tick Tock', '2048-bomb-true-256'),
        Mod2048('bomb-true', 256, 'sands-of-time', 3, 'Đếm Ngược', 'Countdown', '2048-bomb-true-1024'),
        Mod2048('bomb-true', 512, 'time-dynamite', 4, 'Chạy Đua Tử Thần', 'Racing Death', '2048-bomb-true-2048')
    ),
    //Sets of mods (owner's idea), Blitz counts as one of them
    Combo2048('2048-combo-3', 1024, 'triple-claws', 3, 'Ba Đầu Sáu Tay', 'Three Heads, Six Arms', g => g.mods.length === 3 && !g.mods.includes('blitz'), ['3 mod, không Blitz: ', '3 mods, no Blitz: ']),
    ...Steps(
        Combo2048('2048-combo-blitz-3', 512, 'three-burning-balls', 3, 'Hỏa Tốc', 'Express', g => g.mods.length >= 3 && g.mods.includes('blitz'), ['Blitz + 2 mod: ', 'Blitz + 2 mods: ']),
        Combo2048('2048-combo-blitz-4', 512, 'surrounded-shield', 4, 'Tứ Bề Thọ Địch', 'Surrounded', g => g.mods.length === 4 && g.mods.includes('blitz'), ['Blitz + 3 mod: ', 'Blitz + 3 mods: '])
    ),
    //One per mod, then the ones for every game
    Feat2048('rotate', 'pendulum-swing', 3, 'Xoay Đúng Lúc', 'Right on the Turn', 'lên ô 256+ đúng nước xoay', 'new tile 256+ as it turns', g => g.feats?.turnUp, ['rotate']),
    Feat2048('frozen', 'ice-bomb', 3, 'Két Sắt Đông Lạnh', 'Frozen Assets', 'ô 512 trở lên bị đóng băng', 'a tile of 512+ freezes', g => g.feats?.iceBig, ['frozen']),
    Feat2048('blitz', 'extra-time', 4, 'Phút 89', 'The 89th Minute', 'lên bậc khi còn 5 giây', 'a new tile with 5s left', g => g.feats?.buzzer, ['blitz']),
    Feat2048('hidden', 'on-target', 3, 'Nhắm Mắt Cũng Trúng', 'With My Eyes Shut', 'ra ô 512 lúc đang ẩn', 'tile 512 while it is hidden', g => g.feats?.blind, ['hidden']),
    Feat2048('gravity', 'falling-rocks', 2, 'Tuyết Lở', 'Avalanche', 'gộp 4 cặp một nước', '4 pairs in one move', g => g.feats?.avalanche, ['gravity']),
    Feat2048('twins', 'double-fish', 2, 'Song Hỷ Lâm Môn', 'Double Happiness', 'mọc hai ô 4 một lúc', 'two new 4s at once', g => g.feats?.twoFours, ['twins']),
    Feat2048('limit', 'sewing-string', 5, 'Không Thừa Không Thiếu', 'Not One to Spare', 'kịp mốc ở nước cuối', 'in time, last move', g => g.feats?.lastMove, ['limit']),
    Feat2048('swap', 'lucky-fisherman', 3, 'Đổi Đời', 'Change of Fortune', 'ô lớn nhất (512+) bị đổi', 'the biggest tile (512+) is swapped', g => g.feats?.swapBig, ['swap']),
    Feat2048('stone', 'stone-path', 3, 'Đá Cản Địa', 'In the Way', 'thua khi đá nằm giữa', 'lose with the rock in the middle', g => g.feats?.stoneMiddle, ['stone']),
    Feat2048('bomb', 'bomber', 5, 'Chuyên Gia Gỡ Bom', 'Bomb Squad', 'gỡ 50 quả một ván', '50 defused in a game', g => g.mods.includes('bomb') && g.defused >= 50, ['bomb']),
    Feat2048('bomb-random', 'heart-drop', 3, 'Thót Tim', 'Heart Stopper', 'gỡ quả ở ô 64', 'defuse a tile 64', g => g.feats?.bomb64, ['bomb-random']),
    Feat2048('bomb-true', 'hand-wing', 2, 'Nhanh Tay Lẹ Mắt', 'Quick Hands', 'gỡ trong 1 giây', 'defused in 1s', g => g.feats?.fast, ['bomb-true']),
    Feat2048('last-turn', 'dynamite', 3, 'Suýt Thì Bùm', 'Almost Boom', 'gỡ đúng nước cuối', 'defused, last move', g => g.feats?.lastTurn, ['bomb', 'bomb-random']),
    Feat2048('rookie', 'rolling-bomb', 1, 'Lính Mới', 'Rookie', 'Mod bom nào cũng được: nổ ngay quả đầu', 'Any bomb mod: blown up by the first one', g => g.lost === 'bomb' && g.defused === 0),
    Feat2048('chain', 'triple-yin', 3, 'Liên Hoàn', 'Chain Reaction', 'Gộp 5 cặp một nước (trừ Song sinh)', '5 pairs in one move (not Twins)', g => g.feats?.chain),
    Feat2048('greedy', 'chewed-skull', 2, 'Tham Thì Thâm', 'Too Greedy', 'Chơi 4 mod, thua trước ô 64', '4 mods, lost before tile 64', g => g.mods.length === 4 && g.lost && g.tile < 64),
    Feat2048('gamble', 'perspective-dice-two', 3, 'Liều Ăn Nhiều', 'High Stakes', 'Ra ô 512 với hệ số từ x1.20', 'Tile 512 with x1.20 or more', g => g.tile >= 512 && Multi(g.mods) >= 1.2),
    //Only when the board is full: a bomb or the clock would make it too easy
    { Key: '2048-lost', Group: 'game2048', Icon: 'skull-crack', Stars: 1, Secret: true, vi: ['Thảm Bại', 'Hết nước đi trước ô 64'], en: ['Crushing Defeat', 'No moves left before tile 64'], Of: p => Done2048(p, g => g.lost === 'full' && g.tile < 64), Goal: 1 }
]

/*
Iochi Mari's /song-guess, single player (v2.7.0, owner's idea): name the song by a piece of its cover. Her numbers: p.mari.guess (all games together)
and p.mari.games = the best game per server, STARTING difficulty and set of mods. A set counts for each of its mods. Never use her points: the
multipliers of the mods can change. 'sudden' is called Hardcore. Simulated right answers per game (median / best 1%): 70% accuracy 6 / 25, 80%
11 / 47, 90% 30 / 147; Hardcore 1 / 12, 3 / 20, 6 / 44. From Master = what could be farmed on Easy (owner); 4 mods from World's End
*/
const Difficulty = ['Easy', 'Basic', 'Advanced', 'Expert', 'Master', 'Re:Master', 'Ultima', 'World\'s End', 'Asian', 'Re:Asian']
const From = (name) => (g) => Difficulty.indexOf(g.difficulty) >= Difficulty.indexOf(name), WithMods = (...mods) => (g) => mods.every(m => g.mods.includes(m))
const MostOf = (what) => (p, ...Tests) => Math.max(0, ...p.mari.games.filter(g => Tests.every(Test => Test(g))).map(g => g[what])), Solved = MostOf('solved'), Reached = MostOf('level')
const Guess = (id, Icon, Stars, vi, en, how, Of, Goal, more = {}) => ({ Key: `guess-${id}`, Group: 'guess', Icon, Stars, vi: [vi, how[0]], en: [en, how[1]], Of, Goal, ...more })
const Then = (key, stamp) => ({ ...stamp, After: key })
const StampsGuess = [
    ...Steps(
        Guess('first', 'awareness', 1, 'Khai Nhãn', 'Eyes Open', ['Đoán đúng câu đầu tiên', 'Your first right guess'], p => p.mari.guess.right, 1),
        Guess('right-100', 'headphones', 3, 'Mọt Nhạc', 'Music Buff', ['Đoán đúng 100 câu', '100 right guesses'], p => p.mari.guess.right, 100),
        Guess('right-500', 'musical-notes', 4, 'Thuộc Lòng', 'By Heart', ['Đoán đúng 500 câu', '500 right guesses'], p => p.mari.guess.right, 500),
        Guess('right-2000', 'compact-disc', 5, 'Thư Viện Sống', 'Living Library', ['Đoán đúng 2000 câu', '2000 right guesses'], p => p.mari.guess.right, 2000)
    ),
    Guess('row-5', 'semi-closed-eye', 2, 'Tinh Mắt', 'Sharp Eyes', ['Đúng 5 câu liên tiếp', '5 right in a row'], p => p.mari.guess.row, 5),
    Guess('quick', 'finish-line', 3, 'Liếc Mắt', 'At a Glance', ['5 câu liền, mỗi câu dưới 3 giây', '5 in a row, 3 seconds each'], p => p.mari.guess.quick, 5),
    ...Steps(
        Guess('game-10', 'face-to-face', 2, 'Quen Mặt', 'Familiar Faces', ['Đúng 10 câu một ván', '10 right in a game'], p => Solved(p), 10),
        Guess('game-20', 'strong-man', 3, 'Vững Vàng', 'Steady', ['Đúng 20 câu một ván', '20 right in a game'], p => Solved(p), 20),
        Guess('game-40', 'laurel-crown', 3, 'Cao Thủ', 'Master Hand', ['Đúng 40 câu một ván', '40 right in a game'], p => Solved(p), 40)
    ),
    Guess('all', 'palette', 3, 'Muôn Màu', 'Every Colour', ['Đúng một câu ở cả 10 độ khó', 'One right on all 10 difficulties'], p => Difficulty.filter(name => Solved(p, g => g.difficulty === name) > 0).length, Difficulty.length),
    //These 3 alone count on every difficulty, for beginners, all the other mods only from Master up (owner, v2.11.0)
    Guess('grayscale', 'film-projector', 2, 'Hoài Cổ', 'Old Movie', ['Mod Grayscale: 10 câu một ván', 'Grayscale: 10 right in a game'], p => Solved(p, WithMods('grayscale')), 10),
    Guess('rotate', 'film-spool', 2, 'Nghiêng Ngả', 'Tilted', ['Mod Xoay: 10 câu một ván', 'Rotate: 10 right in a game'], p => Solved(p, WithMods('rotate')), 10),
    Guess('mosaic', 'shattered-glass', 2, 'Vỡ Vụn', 'In Pieces', ['Mod Mosaic: 10 câu một ván', 'Mosaic: 10 right in a game'], p => Solved(p, WithMods('mosaic')), 10),
    Then('guess-mosaic', Guess('picture', 'tornado', 3, 'Hỗn Loạn', 'Chaos', ['Grayscale + Xoay + Mosaic, từ Master: 5 câu', 'Grayscale + Rotate + Mosaic, from Master: 5'], p => Solved(p, WithMods('grayscale', 'rotate', 'mosaic'), From('Master')), 5)),
    Guess('hidden', 'photo-camera', 3, 'Khắc Cốt Ghi Tâm', 'Etched in Memory', ['Mod Ẩn, từ Master: 10 câu', 'Hidden, from Master: 10 right'], p => Solved(p, WithMods('hidden'), From('Master')), 10),
    Then('guess-hidden', Guess('memory', 'brass-eye', 4, 'Đã Thấy Là Nhớ', 'Seen Once, Never Forgotten', ['Ẩn + Blitz, từ Master: 15 câu', 'Hidden + Blitz, from Master: 15 right'], p => Solved(p, WithMods('hidden', 'blitz'), From('Master')), 15)),
    Guess('blitz', 'speedometer', 3, 'Thần Tốc', 'Godspeed', ['Mod Blitz, từ Master: 10 câu', 'Blitz, from Master: 10 right'], p => Solved(p, WithMods('blitz'), From('Master')), 10),
    //The answers are hidden (her v2.15.0)
    Guess('down', 'wooden-clogs', 3, 'Đi Guốc Trong Bụng', 'Read Like a Book', ['Mod Úp Bài, từ Master: 10 câu', 'Face Down, from Master: 10 right'], p => Solved(p, WithMods('down'), From('Master')), 10),
    ...Steps(
        Guess('fade', 'pin', 3, 'Nhớ Như In', 'Clear as Day', ['Mod Nhớ Chỗ, từ Master: 10 câu', 'Memory, from Master: 10 right'], p => Solved(p, WithMods('fade'), From('Master')), 10),
        Guess('fade-hidden', 'well', 4, 'Bộ Nhớ Không Đáy', 'Bottomless Memory', ['Ẩn + Nhớ Chỗ, từ Master: 10 câu', 'Hidden + Memory, from Master: 10'], p => Solved(p, WithMods('hidden', 'fade'), From('Master')), 10)
    ),
    Guess('sudden', 'skull-crossed-bones', 3, 'Sinh Tử', 'Life or Death', ['Mod Hardcore, từ Master: 7 câu', 'Hardcore, from Master: 7 right'], p => Solved(p, WithMods('sudden'), From('Master')), 7),
    Guess('mods-4', 'full-pizza', 4, 'Full Topping', 'All the Toppings', ['4 mod, từ World\'s End: 5 câu một ván', '4 mods, from World\'s End: 5 right'], p => Solved(p, g => g.mods.length >= 4, From('World\'s End')), 5),
    ...Steps(
        Guess('climb', 'stairs', 4, 'Lên Đời', 'Moving Up', ['Từ Master trở lên: tới level 4', 'From Master or harder: level 4'], p => Reached(p, From('Master')), 4),
        Guess('climb-asian', 'eagle-head', 6, 'Một Bước Lên Mây', 'One Step to the Clouds', ['Từ World\'s End: tới level 4', 'From World\'s End: level 4'], p => Reached(p, g => g.difficulty === 'World\'s End'), 4)
    ),
    ...Steps(
        Guess('asian', 'cyber-eye', 4, 'Hỏa Nhãn Kim Tinh', 'Fiery Golden Eyes', ['Từ Asian: 10 câu một ván', 'From Asian: 10 right in a game'], p => Solved(p, From('Asian')), 10),
        Guess('top', 'eagle-emblem', 5, 'Nhìn Một Biết Mười', 'See One, Know Ten', ['Re:Asian + Hardcore: 5 câu một ván', 'Re:Asian + Hardcore: 5 right'], p => Solved(p, From('Re:Asian'), WithMods('sudden')), 5)
    ),
    Guess('zero', 'shrug', 1, 'Trắng Tay', 'Empty-Handed', ['Hết mạng mà chưa đúng câu nào', 'Out of lives, nothing right'], p => p.mari.guess.zero, 1, { Secret: true }),
    Guess('last', 'empty-hourglass', 3, 'Phút Chót', 'At the Last Second', ['Đúng trong giây cuối cùng', 'Right in the last second'], p => p.mari.guess.last, 1, { Secret: true })
]

/*
Iochi Mari's /song-gacha (v2.5.0, owner's idea): 10 cards per draw, every chart of Arcaea is a card of 1 - 6 stars. Her numbers: p.mari.
Medians of simulated players (draws): first 5-star 8, first 6-star 86, 100 / 225 / 400 / 575 / 700 cards (owner's steps) 11 / 27 / 58 / 111 / 205, the sets of 1 - 6 stars 317 / 411 / 431 / 737 / 510 / 1059,
all of it 1059; two 5-star cards in a draw 1 in 230, two 6-star 1 in 35,000, only 1 + 2 stars 1 in 1,070 (no stamps for the pity: owner, v2.7.0, nobody wants to
get there; the 5-star one would be 1 in 107,000). New songs make the
sets bigger (GoalOf), a stamp that was given stays. The sets are named after gems in the colour of their stars
*/
const Gacha = (id, Icon, Stars, vi, en, how, Of, Goal, more = {}) => ({ Key: `gacha-${id}`, Group: 'mari', Icon, Stars, vi: [vi, how[0]], en: [en, how[1]], Of, Goal, ...more })
const Rolls = (n, Icon, Stars, vi, en) => Gacha(n, Icon, Stars, vi, en, (n === 1) ? ['Quay /song-gacha lần đầu', 'Your first /song-gacha'] : [`Quay /song-gacha ${n} lượt`, `${n} draws of /song-gacha`], p => p.mari.rolls, n, { Number: true })
const Lucky = (id, Feat, Icon, Stars, vi, en, how) => Gacha(id, Icon, Stars, vi, en, how, p => (p.mari.feats[Feat]) ? 1 : 0, 1, { Secret: true })
const FirstCard = (star, Icon, Stars, vi, en) => Gacha(`first-${star}`, Icon, Stars, vi, en, [`Thẻ ${star} sao đầu tiên`, `Your first ${star}-star card`], p => Math.min(p.mari.have[star] ?? 0, 1), 1)
const Different = (n, Icon, Stars, vi, en) => Gacha(`cards-${n}`, Icon, Stars, vi, en, [`${n} thẻ khác nhau`, `${n} different cards`], p => p.mari.unique, n)
const Tier = (star, cards, Icon, Stars, vi, en) => Gacha(`set-${star}`, Icon, Stars, vi, en, [`Đủ mọi thẻ ${star} sao`, `Every ${star}-star card`], p => p.mari.have[star] ?? 0, cards, { GoalOf: p => p.mari.of[star] })
// The collection was complete once = it stays complete, whatever songs come after it (owner, v2.19.0). Proof = written on the stamp: how many cards
// that were, with which versions of Mari and Arcaea
const FullText = ({ Cards, Bot, Arcaea }) => ({ Version: Arcaea, vi: [`Đủ ${Cards} thẻ`, Bot && `Mari ${Bot}`, Arcaea && `Arcaea ${Arcaea}`].filter(Boolean).join(' · '), en: [`All ${Cards} cards`, Bot && `Mari ${Bot}`, Arcaea && `Arcaea ${Arcaea}`].filter(Boolean).join(' · ') })
const StampsMari = [
    Rolls(1, 'card-draw', 1, 'Khai Vận', 'Opening Luck'),
    Rolls(25, 'ticket', 3, 'Thử Vận', 'Trying Your Luck'),
    Rolls(50, 'party-popper', 3, 'Ham Vui', 'Just for Fun'),
    Rolls(100, 'heart-inside', 4, 'Say Mê', 'Smitten'),
    Rolls(250, 'wallet', 4, 'Cháy Túi', 'Flat Broke'),
    Rolls(500, 'credits-currency', 4, 'Nợ Ngập Đầu', 'Up to the Neck in Debt'),
    Rolls(1000, 'broken-wall', 5, 'Khuynh Gia Bại Sản', 'House and Home Gone'),
    FirstCard(5, 'falling-star', 2, 'Đổi Vận', 'Turn of Luck'),
    FirstCard(6, 'sunbeams', 3, 'Thiên Mệnh', 'Heaven\'s Choice'),
    Different(100, 'card-exchange', 2, 'Sưu Tầm', 'Collector'),
    Different(225, 'bookmark', 3, 'Thư Phòng', 'Private Study'),
    Different(400, 'bookshelf', 3, 'Tàng Kinh Các', 'Grand Library'),
    Different(575, 'book-aura', 4, 'Bách Khoa', 'Encyclopedia'),
    Different(700, 'book-storm', 4, 'Vạn Quyển', 'Ten Thousand Scrolls'),
    Tier(1, 95, 'stone-pile', 4, 'Đá Cuội', 'Pebble'),
    Tier(2, 245, 'emerald', 4, 'Lục Bảo', 'Emerald'),
    Tier(3, 284, 'cut-diamond', 4, 'Lam Ngọc', 'Sapphire'),
    Tier(4, 126, 'crystal-growth', 4, 'Thạch Anh Tím', 'Amethyst'),
    Tier(5, 15, 'gold-stack', 5, 'Hoàng Kim', 'Solid Gold'),
    Tier(6, 5, 'rupee', 6, 'Hồng Ngọc', 'Ruby'),
    Gacha('all', 'tied-scroll', 6, 'Toàn Thư', 'Complete Works', ['Đủ mọi thẻ của /song-gacha', 'Every card of /song-gacha'], p => (p.mari.full.length) ? Infinity : p.mari.unique, 770, { GoalOf: p => p.mari.total, Proof: p => p.mari.full.map(FullText) }),
    Lucky('double-5', 'Double5', 'two-feathers', 4, 'Cặp Đôi Hoàn Hảo', 'Perfect Couple', ['Hai thẻ 5 sao trong một lượt', 'Two 5-star cards in one draw']),
    Lucky('double-6', 'Double6', 'arrow-cluster', 6, 'Nhất Tiễn Song Điêu', 'Two Eagles, One Arrow', ['Hai thẻ 6 sao trong một lượt', 'Two 6-star cards in one draw']),
    Lucky('unlucky', 'Unlucky', 'ink-swirl', 5, 'Đen Như Mực', 'Black as Ink', ['Một lượt toàn thẻ 1 và 2 sao', 'Only 1 and 2-star cards in a draw']),
    //Nothing may hint at it before somebody has it (owner)
    Lucky('seven', 'Star7', 'jester-hat', 5, 'Lỗi Hệ Thống', 'System Error', ['Rút được một thẻ 7 sao', 'Draw a 7-star card'])
]

/*
/quick-math: one stamp per difficulty, so everybody sees they're there (owner's idea): the points of about 10 right answers.
Then 1000 points on each of them: the harder it is the fewer answers that takes (Easy 63, Asian 14), then the top one (owner, v2.16.0: 3000 on
Asian was far too much): 1500 on Asian, the same 125 more for every difficulty below it up to 2250 on Easy (linear), in right answers 17, 20, 26, 32,
44, 65, 94. The 3 of one difficulty open one after the other (Steps; owner, v2.16.0). "Climb" = the
difficulty goes up at level 4, 7, 10... of a game (Assets/QuickMath/config.js): Asian comes at level 10 from Lunatic, 13 from Hard (10 questions
per level since v2.16.0; before: level 8 and 10 with 20. Saved levels of older games are read as today's: LevelNow)
*/
const MathOn = (d, Icon, Stars, vi, en, Key = `math-${d}`, Goal = 60 * MultiList[Difficulties.indexOf(d)]) => {
    const key = d[0].toUpperCase() + d.slice(1)
    return { Key, Group: 'games', Icon, Stars, vi: [vi, `/quick-math ${key}: ${Goal} điểm`], en: [en, `/quick-math ${key}: ${Goal} points`], Of: p => p.math[key] ?? 0, Goal }
}
const Math1000 = (d, Icon, Stars, vi, en) => MathOn(d, Icon, Stars, vi, en, `math-${d}-1000`, 1000)
const MathTop = (d, Goal, Icon, Stars, vi, en) => MathOn(d, Icon, Stars, vi, en, `math-${d}-top`, Goal)
const ClimbFrom = (d, Icon, Stars, vi, en) => {
    const key = d[0].toUpperCase() + d.slice(1), Goal = 1 + HarderEvery * (Difficulties.length - 1 - Difficulties.indexOf(d))
    return { Key: `math-climb-${d}`, Group: 'games', Icon, Stars, vi: [vi, `Từ ${key} tới Asian (level ${Goal})`], en: [en, `From ${key} to Asian (level ${Goal})`], Of: p => p.mathLevel[key] ?? 0, Goal }
}
// Mods (v2.9.0): 20 questions survived, only games that started on Hard or harder (owner: nothing that can be farmed on Easy). A set counts
// for each of its mods
const MathSet = (id, Icon, Stars, vi, en, [whatVi, whatEn], Test) => ({
    Key: `math-mod-${id}`, Group: 'games', Icon, Stars, vi: [vi, `${whatVi}, từ Hard: qua 20 câu`], en: [en, `${whatEn}, from Hard: 20 done`],
    Of: p => Math.max(0, ...p.mathGames.filter(g => Difficulties.indexOf(g.from) >= Difficulties.indexOf('hard') && Test(g)).map(g => g.survived)) >= 20 ? 1 : 0, Goal: 1
})
const MathMod = (mod, Icon, Stars, vi, en) => MathSet(mod, Icon, Stars, vi, en, [`Mod ${MathMods[mod].nameVi}`, MathMods[mod].name], g => g.mods.includes(mod))

const Stamps = [
    Level(1, 'person', 1, 'Tạp Dịch', 'Errand Runner'),
    Level(5, 'mountaintop', 3, 'Ngoại Môn Đệ Tử', 'Outer Disciple'),
    Level(10, 'cloud-ring', 3, 'Nội Môn Đệ Tử', 'Inner Disciple'),
    Level(20, 'diploma', 4, 'Hạch Tâm Đệ Tử', 'Core Disciple'),
    Level(30, 'moon-orbit', 4, 'Chân Truyền Đệ Tử', 'True Heir'),
    Level(40, 'gold-bar', 4, 'Chấp Sự', 'Steward'),
    Level(50, 'book-pile', 5, 'Trưởng Lão', 'Elder'),
    Level(60, 'star-gate', 5, 'Đại Trưởng Lão', 'Grand Elder'),
    Level(80, 'ringing-bell', 5, 'Tông Chủ', 'Sect Master'),
    Level(100, 'angel-wings', 6, 'Lão Tổ', 'The Ancestor'),

    GlobalLevel(1, 'meditation', 1, 'Luyện Khí', 'Qi Refining'),
    GlobalLevel(5, 'brick-pile', 3, 'Trúc Cơ', 'Foundation Building'),
    GlobalLevel(10, 'orb-direction', 4, 'Kim Đan', 'Golden Core'),
    GlobalLevel(15, 'baby-face', 4, 'Nguyên Anh', 'Nascent Soul'),
    GlobalLevel(20, 'aura', 4, 'Hóa Thần', 'Soul Formation'),
    GlobalLevel(25, 'black-hole-bolas', 5, 'Luyện Hư', 'Void Refining'),
    GlobalLevel(30, 'divided-spiral', 5, 'Hợp Thể', 'Body Integration'),
    GlobalLevel(35, 'lightning-tree', 5, 'Độ Kiếp', 'Heavenly Tribulation'),
    GlobalLevel(40, 'lotus', 5, 'Đại Thừa', 'Mahayana'),
    GlobalLevel(50, 'feathered-wing', 6, 'Phi Thăng', 'Ascension'),

    Uses(1, 'chat-bubble', 1, 'Kết Giao', 'First Hello'),
    Uses(50, 'conversation', 2, 'Khách Quen', 'Regular'),
    Uses(200, 'shaking-hands', 3, 'Tri Âm', 'Kindred Spirit'),
    Uses(500, 'linked-rings', 4, 'Tâm Giao', 'Heart to Heart'),
    Uses(1000, 'footsteps', 4, 'Đồng Hành', 'Travel Companion'),
    Uses(2500, 'chained-heart', 4, 'Bất Ly Thân', 'Inseparable'),
    Uses(5000, 'nested-hearts', 5, 'Tri Kỷ', 'Soulmate'),
    Uses(7500, 'three-friends', 5, 'Đồng Cam Cộng Khổ', 'Through Thick and Thin'),
    Uses(10000, 'old-king', 6, 'Vạn Niên', 'Ten Thousand Years'),
    Uses(15000, 'earth-crack', 6, 'Kinh Thiên Động Địa', 'Earth-Shattering'),

    ...Steps(
        MathOn('easy', 'sprout', 1, 'Nhập Môn', 'First Lesson'),
        Math1000('easy', 'compass', 3, 'Lão Luyện', 'Seasoned'),
        MathTop('easy', 2250, 'podium', 4, 'Vô Địch Thiên Hạ', 'Unbeaten Under Heaven')
    ),
    ...Steps(
        MathOn('normal', 'pencil', 2, 'Thuần Thục', 'Well Practised'),
        Math1000('normal', 'pencil-ruler', 3, 'Thông Thạo', 'Fluent'),
        MathTop('normal', 2125, 'upgrade', 4, 'Bách Chiến Bách Thắng', 'A Hundred Victories')
    ),
    ...Steps(
        MathOn('hard', 'open-book', 2, 'Tinh Thông', 'Well Versed'),
        Math1000('hard', 'laurels', 3, 'Xuất Chúng', 'Outstanding'),
        MathTop('hard', 2000, 'brain', 4, 'Kỳ Tài', 'Prodigy')
    ),
    ...Steps(
        MathOn('lunatic', 'evil-moon', 2, 'Nhập Ma', 'Possessed'),
        Math1000('lunatic', 'dragon-spiral', 3, 'Đại Ma Đầu', 'Archfiend'),
        MathTop('lunatic', 1875, 'moon', 4, 'Phong Thần', 'Deified')
    ),
    ...Steps(
        MathOn('extra', 'spell-book', 3, 'Ngoại Hạng', 'Extra Class'),
        Math1000('extra', 'medal', 3, 'Phi Thường', 'Extraordinary'),
        MathTop('extra', 1750, 'burning-book', 5, 'Siêu Nhiên', 'Supernatural')
    ),
    ...Steps(
        MathOn('phantasm', 'magic-portal', 3, 'Ảo Mộng', 'Phantasm'),
        Math1000('phantasm', 'infinity', 4, 'Ảo Diệu', 'Marvellous'),
        MathTop('phantasm', 1625, 'portal', 5, 'Bất Khả Thi', 'Impossible')
    ),
    ...Steps(
        MathOn('asian', 'school-bag', 4, 'Con Nhà Người Ta', 'The Kid Next Door', 'math-asian-first'),
        { Key: 'math-asian', Group: 'games', Icon: 'brainstorm', Stars: 4, vi: ['Thần Toán', '1000 điểm ở độ khó Asian'], en: ['Divine Calculation', '1000 points on Asian'], Of: p => p.math.Asian ?? 0, Goal: 1000 },
        MathTop('asian', 1500, 'bowl-of-rice', 5, 'Máy Tính Chạy Bằng Cơm', 'Rice-Powered Calculator')
    ),
    { Key: 'math-100', Group: 'games', Icon: 'calculator', Stars: 1, vi: ['Tính Nhẩm', '/quick-math 100 điểm'], en: ['Mental Math', '/quick-math: 100 points'], Of: p => Math.max(0, ...Object.values(p.math)), Goal: 100 },
    { Key: 'math-all', Group: 'games', Icon: 'graduate-cap', Stars: 3, vi: ['Toàn Tài', `Có điểm ở cả ${Difficulties.length} độ khó`], en: ['All-Rounder', `Score on all ${Difficulties.length} difficulties`], Of: p => Object.values(p.math).filter(n => n > 0).length, Goal: Difficulties.length },
    ClimbFrom('lunatic', 'ladder', 6, 'Vượt Cấp', 'Skipping Grades'),
    ClimbFrom('hard', 'salmon', 6, 'Vượt Vũ Môn', 'Leaping the Dragon Gate'),
    MathMod('find', 'cracked-glass', 3, 'Đại Số', 'Algebra'),
    MathMod('chain', 'fire-ring', 3, 'Móc Xích', 'Chained Up'),
    MathMod('close', 'empty-chessboard', 3, 'Chuẩn Từng Li', 'To the Inch'),
    MathMod('down', 'wing-cloak', 3, 'Chắc Như Đinh', 'Dead Certain'),
    MathMod('fade', 'elephant-head', 3, 'Quen Tay', 'Muscle Memory'),
    MathMod('hidden', 'invisible', 3, 'Thoáng Qua', 'Just a Glimpse'),
    MathMod('blitz', 'sprint', 3, 'Chạy Nước Rút', 'Final Sprint'),
    MathMod('sudden', 'coins', 3, 'Được Ăn Cả', 'All or Nothing'),
    MathSet('memory', 'elephant', 4, 'Trí Nhớ Siêu Phàm', 'Superhuman Memory', ['Ẩn + Nối Tiếp', 'Hidden + Linked'], g => ['hidden', 'chain'].every(m => g.mods.includes(m))),
    MathSet('mods-4', 'uncertainty', 5, 'Ẩn Số', 'The Unknown', ['4 mod', '4 mods'], g => g.mods.length >= 4),
    { Key: 'math-fast', Group: 'games', Icon: 'supersonic-arrow', Stars: 2, Secret: true, vi: ['Chớp Nhoáng', 'Đúng 3 câu liền, mỗi câu dưới 2s'], en: ['In a Flash', '3 right in a row, under 2s each'], Of: p => (OfMath(p).Quick >= 3) ? 1 : 0, Goal: 1 },
    { Key: 'math-close', Group: 'games', Icon: 'alarm-clock', Stars: 3, Secret: true, vi: ['Ngàn Cân Treo Sợi Tóc', 'Trả lời khi còn dưới 0.5s'], en: ['By a Hair', 'Right with under 0.5s left'], Of: p => (OfMath(p).Left < 0.5) ? 1 : 0, Goal: 1 },
    { Key: 'game-727', Group: 'games', Icon: 'seven-pointed-star', Stars: 4, Secret: true, vi: ['Khi Sensei Thấy Nó', 'Hết ván, điểm có số 727'], en: ['When You See It', 'End a game with 727 in it'], Of: p => (Done2048(p, g => g.over && (Has727(g.score) || Has727(g.points))) || Has727(OfMath(p).Score)) ? 1 : 0, Goal: 1 },

    ...Stamps2048,
    ...StampsMari,
    ...StampsGuess,

    Checks(10, 'spyglass', 1, 'Hiếu Kỳ', 'Curious'),
    Checks(100, 'mountain-climbing', 3, 'Kiên Trì', 'Persistent'),
    Checks(500, 'burning-eye', 4, 'Chấp Niệm', 'Obsessed'),
    Checks(1000, 'radar-sweep', 5, 'Gaydar Uy Tín', 'Certified Gaydar'),
    Averages(25, 'abacus', 2, 'Thận Trọng', 'Careful'),
    Averages(75, 'notebook', 3, 'Khảo Sát', 'Surveyor'),
    Averages(150, 'histogram', 4, 'Thống Kê', 'Statistician'),
    Averages(300, 'erlenmeyer', 4, 'Bác Học', 'Scholar'),
    { Key: 'howgay-middle', Group: 'howgay', Icon: 'yin-yang', Stars: 3, vi: ['Trung Dung', 'Trung bình ra 50.xxxx%'], en: ['Golden Mean', 'Average of 50.xxxx%'], Of: p => p.howgay.Middle ? 1 : 0, Goal: 1 },
    { Key: 'howgay-ranges', Group: 'howgay', Icon: 'drama-masks', Stars: 4, vi: ['Đa Diện', `Đủ ${NormalCases.length} khoảng kết quả`], en: ['Many Faces', `Get all ${NormalCases.length} ranges`], Of: p => p.howgay.Ranges, Goal: NormalCases.length },
    { Key: 'howgay-max', Group: 'howgay', Icon: 'rainbow-star', Stars: 3, vi: ['Why Are U Gay', `/how-gay từ ${GayMin}% trở lên`], en: ['Why Are U Gay', `/how-gay: ${GayMin}% or more`], Of: p => (p.howgay.Max >= GayMin) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-min', Group: 'howgay', Icon: 'muscle-up', Stars: 3, vi: ['Can You Feel My Heart', `/how-gay từ ${ChadMax}% trở xuống`], en: ['Can You Feel My Heart', `/how-gay: ${ChadMax}% or less`], Of: p => (p.howgay.Min <= ChadMax) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-hidden-3', Group: 'howgay', Icon: 'unlocking', Stars: 4, vi: ['Thám Hiểm', 'Gặp 3 kết quả ẩn'], en: ['Explorer', 'Get 3 hidden results'], Of: HiddenMet, Goal: 3 },
    { Key: 'howgay-hidden-all', Group: 'howgay', Icon: 'enlightenment', Stars: 6, vi: ['Toàn Tri', `Gặp đủ ${Hidden.length} kết quả ẩn`], en: ['All-Knowing', `Get all ${Hidden.length} hidden results`], Of: HiddenMet, Goal: Hidden.length },
    ...Hidden,

    //Read /lore: only there where /omikuji is
    { Key: 'lore', Group: 'omikuji', Icon: 'scroll-unfurled', Stars: 1, vi: ['Nghe Kể Chuyện', 'Mở /lore lần đầu'], en: ['Story Time', 'Open /lore for the first time'], Of: p => p.did.Lore ? 1 : 0, Goal: 1 },
    Drawn(1, 'prayer', 1, 'Ước Nguyện', 'A Wish'),
    Drawn(30, 'candle-light', 3, 'Thành Tâm', 'Sincere'),
    Drawn(100, 'calendar', 4, 'Chuyên Cần', 'Dedicated'),
    Drawn(365, 'cycle', 5, 'Chu Niên', 'Full Year'),
    { Key: 'omikuji-best', Group: 'omikuji', Icon: 'shamrock', Stars: 2, vi: ['Hồng Phúc', 'Rút được 大吉 Đại Cát'], en: ['Blessed', 'Draw 大吉 Great Fortune'], Of: p => OfFortune(p, '大吉'), Goal: 1 },
    { Key: 'omikuji-worst', Group: 'omikuji', Icon: 'raven', Stars: 3, vi: ['Hung Tinh', 'Rút phải 大凶 Đại Hung'], en: ['Unlucky Star', 'Draw 大凶 Great Misfortune'], Of: p => OfFortune(p, '大凶'), Goal: 1 },
    { Key: 'omikuji-gate', Group: 'omikuji', Icon: 'closed-doors', Stars: 2, vi: ['Tận Cùng', 'Tới trước Chung Yên Môn'], en: ['End of the Line', 'Reach the Gate of the End'], Of: p => Math.min(Met(p, Normal.filter(c => c.Place === '7')), 1), Goal: 1 },
    { Key: 'omikuji-local', Group: 'omikuji', Icon: 'direction-signs', Stars: 3, vi: ['Thổ Địa', 'Đủ 4 cảnh của một nơi'], en: ['Local Guide', 'All 4 scenes of a place'], Of: p => Math.max(...Places.map(k => Met(p, Normal.filter(c => c.Place === k)))), Goal: 4 },
    { Key: 'omikuji-again', Group: 'omikuji', Icon: 'knot', Stars: 4, vi: ['Hữu Duyên', 'Gặp lại một thẻ 5 lần'], en: ['Fated', 'Draw the same card 5 times'], Of: p => Math.max(0, ...Object.values(p.cards)), Goal: 5 },
    { Key: 'omikuji-fortunes', Group: 'omikuji', Icon: 'crystal-ball', Stars: 4, vi: ['Vận Mệnh', `Đủ ${Fortunes.length} vận thường`], en: ['Every Fate', `All ${Fortunes.length} normal fortunes`], Of: p => Fortunes.filter(f => OfFortune(p, f)).length, Goal: Fortunes.length },
    { Key: 'omikuji-character', Group: 'omikuji', Icon: 'paper-lantern', Stars: 2, vi: ['Kỳ Ngộ', 'Gặp một thẻ nhân vật'], en: ['Chance Meeting', 'Draw a character card'], Of: p => Math.min(Met(p, Characters), 1), Goal: 1 },
    // One per character, in the order of the trip (cards.js)
    Meet('hikaru', 'omikuji-hikaru', 'feather', 4, 'Dẫn Lộ', 'Leading the Way'),
    Meet('neko', 'omikuji-neko', 'paw-print', 4, 'Ẩn Danh', 'Anonymous'),
    Meet('akira', 'omikuji-akira', 'oni', 4, 'Hậu Thuẫn', 'Strong Backing'),
    Meet('nakao', 'omikuji-nakao', 'lighthouse', 4, 'Hải Dương Học', 'Oceanography'),
    Meet('youko', 'omikuji-youko', 'quill-ink', 4, 'Mật Ước', 'Secret Pact'),
    Meet('fox', 'omikuji-rin', 'fox', 5, 'Bái Kiến', 'The Audience'),
    { Key: 'omikuji-places', Group: 'omikuji', Icon: 'treasure-map', Stars: 3, vi: ['Chu Du', `Đi đủ ${Places.length} nơi`], en: ['Grand Tour', `Visit all ${Places.length} places`], Of: p => Places.filter(k => Normal.some(c => c.Place === k && p.cards[c.Key])).length, Goal: Places.length },
    { Key: 'omikuji-scenes', Group: 'omikuji', Icon: 'mountains', Stars: 5, vi: ['Toàn Cảnh', `Rút đủ ${Normal.length} cảnh`], en: ['Panorama', `Draw all ${Normal.length} scenes`], Of: p => Met(p, Normal), Goal: Normal.length },
    { Key: 'omikuji-characters', Group: 'omikuji', Icon: 'meeple-circle', Stars: 6, vi: ['Viên Mãn', `Gặp đủ ${Characters.length} nhân vật`], en: ['Full Circle', `Meet all ${Characters.length} characters`], Of: p => Met(p, Characters), Goal: Characters.length },
    { Key: 'omikuji-newyear', Group: 'omikuji', Icon: 'sunrise', Stars: 4, Secret: true, vi: ['Nguyên Đán', 'Rút quẻ ngày 1 tháng 1'], en: ['New Year\'s Day', 'Draw on January 1'], Of: p => (p.did.Drew && p.day === '01-01') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-tanabata', Group: 'omikuji', Icon: 'star-swirl', Stars: 4, Secret: true, vi: ['Thất Tịch', 'Rút quẻ ngày 7 tháng 7'], en: ['Star Festival', 'Draw on July 7'], Of: p => (p.did.Drew && p.day === '07-07') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-misfortunes', Group: 'omikuji', Icon: 'broken-heart', Stars: 4, Secret: true, vi: ['Tam Tai', 'Rút phải 大凶 3 lần'], en: ['Triple Misfortune', 'Draw 大凶 3 times'], Of: p => Normal.filter(c => c.Fortune === '大凶').reduce((n, c) => n + (p.cards[c.Key] || 0), 0), Goal: 3 },
    { Key: 'omikuji-reunion', Group: 'omikuji', Icon: 'heart-plus', Stars: 4, Secret: true, vi: ['Trùng Phùng', 'Gặp lại một nhân vật'], en: ['Meeting Again', 'Meet a character twice'], Of: p => Math.max(...Characters.map(c => p.cards[c.Key] || 0)), Goal: 2 },
    { Key: 'omikuji-old', Group: 'omikuji', Limited: true, Icon: 'hourglass', Stars: 4, vi: ['Cố Nhân', 'Rút quẻ trước v2.0.0'], en: ['Old Friend', 'Drew before v2.0.0'], Of: p => Math.min(p.lastSeason, 1), Goal: 1 }
]

// Emote + what Seia says about it (Note / Hint: [vi, en], a new easter egg of /how-gay has none until it's written in notes.js)
for (const s of Stamps) {
    if (s.Emote === undefined) s.Emote = Emotes[s.Key]
    const [vi = '', en = '', hintVi = '', hintEn = ''] = Notes[s.Key] ?? []
    s.Note = { vi, en }
    s.Hint = (s.HintMods) ? { vi: `${s.HintMods.vi}. ${hintVi}`, en: `${s.HintMods.en}. ${hintEn}` } : { vi: hintVi, en: hintEn }
    //What opens it is a condition, no riddle
    if (s.After && !s.Secret) { const [first, firstEn] = ['vi', 'en'].map(l => Stamps.find(x => x.Key === s.After)[l][0]); s.Hint = { vi: `có ấn ${first} trước, em mới cho xem ấn này.`, en: `get ${firstEn} first, then I'll show you this one.` } }
}
// The hint of a stamp whose `After` is still hidden itself: its name stays hidden too
const FarHint = { vi: 'còn mấy nấc nữa mới tới ấn này. Cứ mở từng ấn trước nó đã nhé!', en: 'a few steps too early for this one. Open the ones before it first!' }

// The same star as on the pictures (star.png) for messages: an emoji on the owner's server "Hikari Saver (LYG Assets no. 6)"
const Star = '<:EndfieldStar:1588382196824277032>'

module.exports = { Stamps, Groups, Colors, Star, FarHint }
