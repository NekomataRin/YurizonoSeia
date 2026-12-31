const { Cards } = require('../Omikuji/cards')
const SpecialCases = require('../Howgay/special-cases')
const { NormalCases, ChadMax, GayMin } = require('../Howgay/config')
const { Difficulties, MultiList } = require('../QuickMath/config')
const { Mods: Mods2048, Multi } = require('../../Functions/Fun/Game-2048/2048-Mods')
const Emotes = require('./emotes')
const Notes = require('./notes')

/*
The stamps of /stamp-book (achievements, v2.0.0). One entry = one stamp, nothing else to change (not even the database):
- Key: saved in the database, never rename it (no dots)
- Icon: a key of icons.js, Stars: 1 - 6 (colours of Colors below). How many stamps have how many stars follows the cards of Iochi Mari's
  /song-gacha (owner's rule, v2.4.0): about 12% 1 star, 32% 2, 37% 3, 16% 4, 2% 5, below 1% 6. A new stamp: place it by how much it takes
  compared to the others here, not by how special it feels, and keep those shares
- Its emote is in emotes.js (shown instead of the icon, which stays for when the emote can't be loaded); the hidden cases of /how-gay
  have the emote of their case
- vi / en: [name, how to get it]. Names: Vietnamese = a word everybody knows, Sino-Vietnamese when there is one (owner: nothing too
  rare), English = its meaning. Levels = the realms of cultivation novels (owner's idea), global levels = the ranks of immortals that come after them.   except the memes, which keep their own name (WYSI, Khi Sensei Thấy Nó, Why Are U Gay, Can You Feel My Heart, Gaydar Uy Tín)
- Of(p) = how far the user is, Goal = when the stamp is theirs. p = ProgressOf in Functions/Fun/stamp-book.js:
  { owned (Key of a stamp -> when it was given), level, global (level), uses, cards (Key -> times drawn), lastSeason (draws before v2.0.0), math (difficulty -> best score), mathLevel (difficulty -> level of the best game), games2048 (every set of mods they played: { mode, mods, tile: the
    biggest tile of the best game }), mari (Iochi Mari's /song-gacha, MariFeed in Functions/Fun/mari.js), day ('01-31', UTC+7), did (what just happened, see AfterCommand: only there right after it), howgay: { Min, Max, Total, Averages (average checks), Ranges (normal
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
    { Key: 'level', vi: 'Level server', en: 'Server level', Emote: '<:arona:1245354648651563101>' },
    { Key: 'global', Shared: true, vi: 'Level toàn cầu', en: 'Global level', Emote: '<a:LYG_Planet:1084085941821513789>' },
    {
        Key: 'uses', Shared: true, vi: 'Dùng lệnh', en: 'Commands', Emote: '<:SeiaPeek:1244890461592621147>',
        Note: { vi: 'Lệnh của Iochi Mari cũng được tính vào đây.', en: 'Commands of Iochi Mari count here too.' }
    },
    { Key: 'games', Shared: true, vi: 'Minigame', en: 'Minigames', Emote: Emotes['math-asian'] },
    { Key: 'howgay', Shared: true, vi: '/how-gay', en: '/how-gay', Emote: Emotes['howgay-max'] },
    { Key: 'omikuji', vi: '/omikuji', en: '/omikuji', Emote: '<:LYG_Omikuji:1084322622491344937>' },
    {
        Key: 'mari', Shared: true, vi: 'Iochi Mari', en: 'Iochi Mari', Emote: '<:Mari_Pray:1269896593554018314>',
        Note: { vi: 'Ấn của `/song-gacha` bên Iochi Mari. Có ấn mới thì em báo ở lệnh kế tiếp của em.', en: 'Stamps for Iochi Mari\'s `/song-gacha`. I tell you about new ones after your next command with me.' }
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
    return { Key: `howgay-${db}`, Group: 'howgay', Icon, Emote, Stars: 3, Secret: true, vi: [vi, `/how-gay ra ${key}xxx%`], en: [en, `/how-gay gives ${key}xxx%`], Of: p => p.howgay.Special[db] ? 1 : 0, Goal: 1 }
})

const HiddenMet = (p) => Hidden.filter(s => p.owned[s.Key] || s.Of(p)).length

const Normal = Cards.filter(c => !c.Character), Characters = Cards.filter(c => c.Character), Places = [...new Set(Normal.map(c => c.Place))]
const Met = (p, list) => list.filter(c => p.cards[c.Key]).length
const Draws = (p) => Object.values(p.cards).reduce((n, v) => n + v, 0) + p.lastSeason
const Fortunes = [...new Set(Normal.map(c => c.Fortune))], OfFortune = (p, f) => Math.min(Met(p, Normal.filter(c => c.Fortune === f)), 1)
const Drawn = (n, Icon, Stars, vi, en) => ({ Key: `omikuji-${n}`, Group: 'omikuji', Icon, Stars, vi: [vi, (n === 1) ? 'Rút quẻ lần đầu' : `Rút quẻ ${n} lần`], en: [en, (n === 1) ? 'Draw your first slip' : `Draw ${n} slips`], Of: Draws, Goal: n })
const Checks = (n, Icon, Stars, vi, en) => ({ Key: `howgay-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `Được kiểm tra ${n} lần`], en: [en, `Checked ${n} times`], Of: p => p.howgay.Total, Goal: n })
const Averages = (n, Icon, Stars, vi, en) => ({ Key: `howgay-average-${n}`, Group: 'howgay', Icon, Stars, vi: [vi, `${n} lần kiểu trung bình`], en: [en, `${n} average checks`], Of: p => p.howgay.Averages, Goal: n })

// Meeting one character of /omikuji
const Meet = (key, Key, Icon, Stars, vi, en) => {
    const card = Characters.find(c => c.Key === key)
    return { Key, Group: 'omikuji', Icon, Stars, Face: true, vi: [vi, `Gặp ${card.Name}`], en: [en, `Draw ${card.Name}`], Of: p => Met(p, [card]), Goal: 1 }
}

// Numbers of a game that just ended (interaction.Did), {} when none did
const Done2048 = (p, Test) => (p.did.Game2048 ?? []).some(Test) ? 1 : 0, OfMath = (p) => p.did.Math ?? {}
const Has727 = (score) => String(score ?? '').replace(/\D/g, '').includes('727')

/*
/game-2048, its own section (v2.3.0, owner's idea). A game with several mods counts for the stamps of each of them, no stamp wants an exact
set of mods (only "no mod" ones want none); the stamps of Anomaly want Hidden + Swap, whatever else is on. Highest tiles = owner's: no mod 8192, Hidden + Rotate + Time Bomb 4096, the others 2048.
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
const Combo2048 = (Key, Icon, Stars, vi, en, Test, how) => Tile2048(Key, 1024, Icon, Stars, vi, en, Test, how)
//Each one opens the next
const Steps = (...list) => list.map((s, i) => (i) ? { ...s, After: list[i - 1].Key } : s)
// Hidden ones with a condition: Test = a game of Did.Game2048 (feats = Feat() of Game-2048.js)
const Feat2048 = (name, Icon, Stars, vi, en, howVi, howEn, Test) => ({ Key: `2048-feat-${name}`, Group: 'game2048', Icon, Stars, Secret: true, vi: [vi, howVi], en: [en, howEn], Of: p => Done2048(p, Test), Goal: 1 })
const Stamps2048 = [
    Any2048('2048-512', 512, 'cubeforce', 1, 'Tụ Hợp', 'Coming Together'),
    Any2048('2048-1024', 1024, 'cube', 2, 'Dung Hợp', 'Fusion'),
    ...Steps(
        Any2048('2048-tile', 2048, 'cubes', 3, 'Hợp Nhất', 'Merged as One'),
        Any2048('2048-4096', 4096, 'rocket', 4, 'Siêu Việt', 'Beyond'),
        Tile2048('2048-default-8192', 8192, 'trophy', 5, 'Thần Thoại', 'Myth', Plain, ['Không mod: ', 'No mod: '])
    ),
    //About half of the games that get there need no more (simulated)
    ...Steps(
        Few2048('2048-fast', 512, 270, 'fast-arrow', 2, 'Tinh Gọn', 'Lean'),
        Few2048('2048-lean-1024', 1024, 520, 'trail', 3, 'Tối Giản', 'Minimalist'),
        Few2048('2048-lean-2048', 2048, 1000, 'bullseye', 3, 'Tối Ưu', 'Optimal')
    ),
    { Key: '2048-noundo', Group: 'game2048', Icon: 'return-arrow', Stars: 2, vi: ['Bất Hối', 'Ô 1024 không dùng Undo'], en: ['No Regrets', 'Tile 1024 without Undo'], Of: p => Done2048(p, g => g.tile >= 1024 && g.undos === 0), Goal: 1 },
    ...Steps(
        Many2048('2048-modes', 256, 4, 'divided-square', 2, 'Tứ Tượng', 'Four Symbols'),
        Many2048('2048-modes-1024', 1024, 8, 'octogonal-eye', 4, 'Bát Quái', 'Eight Trigrams')
    ),

    ...Steps(
        Mod2048('hidden', 256, 'dead-eye', 2, 'Bịt Mắt Bắt Dê', 'Blind Man\'s Buff'),
        Mod2048('hidden', 512, 'blindfold', 3, 'Tâm Nhãn', 'Mind\'s Eye', '2048-hidden'),
        Mod2048('hidden', 1024, 'third-eye', 3, 'Tuệ Nhãn', 'Eye of Wisdom'),
        Mod2048('hidden', 2048, 'eyeball', 4, 'Thiên Nhãn', 'Heaven\'s Eye'),
        Mod2048('hidden', 4096, 'all-seeing-eye', 4, 'Thần Nhãn', 'Divine Eye')
    ),
    ...Steps(
        Mod2048('swap', 256, 'card-pick', 1, 'Tráo Bài', 'Card Trick'),
        Mod2048('swap', 512, 'clockwise-rotation', 2, 'Biến Hóa', 'Shifting Ground', '2048-swap'),
        Mod2048('swap', 1024, 'juggler', 3, 'Ứng Biến', 'Quick to Adapt'),
        Mod2048('swap', 2048, 'card-random', 4, 'Thiên Biến Vạn Hóa', 'Ever-Changing')
    ),
    ...Steps(
        Both2048(512, 'lightning-storm', 3, 'Nghịch Thiên', 'Against Heaven', '2048-anomaly'),
        Both2048(1024, 'sparkles', 4, 'Kỳ Tích', 'Miracle'),
        Both2048(2048, 'dragon-head', 5, 'Siêu Phàm', 'Superhuman')
    ),
    ...Steps(
        Mod2048('rotate', 256, 'spinning-top', 1, 'Chóng Mặt', 'Dizzy'),
        Mod2048('rotate', 1024, 'anticlockwise-rotation', 2, 'Xoay Chuyển', 'Turning Point'),
        Mod2048('rotate', 2048, 'spinning-blades', 3, 'Càn Khôn', 'Heaven and Earth'),
        Mod2048('rotate', 4096, 'star-cycle', 4, 'Luân Hồi', 'Reincarnation')
    ),
    ...Steps(
        Mod2048('frozen', 256, 'snowman', 1, 'Rét Run', 'Shivering'),
        Mod2048('frozen', 1024, 'snowflake-2', 2, 'Phá Băng', 'Icebreaker'),
        Mod2048('frozen', 2048, 'snowflake-1', 3, 'Băng Tâm', 'Heart of Ice')
    ),
    ...Steps(
        Mod2048('blitz', 256, 'running-ninja', 1, 'Khởi Động', 'Warm-Up'),
        Mod2048('blitz', 1024, 'stopwatch', 2, 'Tốc Chiến', 'Swift Battle'),
        Mod2048('blitz', 2048, 'running-shoe', 4, 'Tốc Thắng', 'Swift Victory')
    ),
    ...Steps(
        Mod2048('gravity', 256, 'falling-leaf', 1, 'Rơi Tự Do', 'Free Fall'),
        Mod2048('gravity', 1024, 'falling', 2, 'Khinh Công', 'Light Steps'),
        Mod2048('gravity', 2048, 'fluffy-wing', 4, 'Phi Thiên', 'Flying to Heaven')
    ),
    ...Steps(
        Mod2048('twins', 256, 'two-coins', 1, 'Có Đôi Có Cặp', 'Two by Two'),
        Mod2048('twins', 1024, 'two-shadows', 2, 'Song Toàn', 'Both at Once'),
        Mod2048('twins', 2048, 'double-dragon', 3, 'Vô Song', 'Peerless')
    ),
    ...Steps(
        Mod2048('stone', 256, 'falling-boulder', 1, 'Vấp Đá', 'Stumbling Block'),
        Mod2048('stone', 1024, 'rock', 2, 'Bàn Thạch', 'Solid as Rock'),
        Mod2048('stone', 2048, 'stone-stack', 4, 'Ngu Công', 'Moving Mountains')
    ),
    ...Steps(
        Mod2048('bomb', 256, 'fire-bomb', 1, 'Châm Ngòi', 'Lighting the Fuse'),
        Mod2048('bomb', 1024, 'time-bomb', 2, 'Gỡ Bom', 'Bomb Disposal'),
        Mod2048('bomb', 2048, 'detonator', 4, 'Thập Tử Nhất Sinh', 'Narrow Escape'),
        Mod2048('bomb', 4096, 'burning-skull', 4, 'Bất Tử', 'Immortal')
    ),
    ...Steps(
        Mod2048('bomb-random', 256, 'land-mine', 2, 'Bãi Mìn', 'Minefield'),
        Mod2048('bomb-random', 1024, 'minefield', 3, 'Dò Mìn', 'Minesweeper'),
        Mod2048('bomb-random', 2048, 'clover', 4, 'Phúc Lớn Mạng Lớn', 'Blessed Life')
    ),
    ...Steps(
        Mod2048('bomb-true', 256, 'cuckoo-clock', 2, 'Tích Tắc', 'Tick Tock'),
        Mod2048('bomb-true', 1024, 'sands-of-time', 3, 'Đếm Ngược', 'Countdown'),
        Mod2048('bomb-true', 2048, 'time-dynamite', 4, 'Chạy Đua Tử Thần', 'Racing Death')
    ),
    //Sets of mods (owner's idea), Blitz counts as one of them
    Combo2048('2048-combo-3', 'triple-claws', 3, 'Ba Đầu Sáu Tay', 'Three Heads, Six Arms', g => g.mods.length === 3 && !g.mods.includes('blitz'), ['3 mod, không Blitz: ', '3 mods, no Blitz: ']),
    ...Steps(
        Combo2048('2048-combo-blitz-3', 'three-burning-balls', 3, 'Hỏa Tốc', 'Express', g => g.mods.length >= 3 && g.mods.includes('blitz'), ['Blitz + 2 mod: ', 'Blitz + 2 mods: ']),
        Combo2048('2048-combo-blitz-4', 'surrounded-shield', 4, 'Tứ Bề Thọ Địch', 'Surrounded', g => g.mods.length === 4 && g.mods.includes('blitz'), ['Blitz + 3 mod: ', 'Blitz + 3 mods: '])
    ),
    //One per mod, then the ones for every game
    Feat2048('rotate', 'pendulum-swing', 2, 'Xoay Đúng Lúc', 'Right on the Turn', 'Lên ô 256+ đúng nước bàn cờ xoay', 'New tile 256+ as the board turns', g => g.feats?.turnUp),
    Feat2048('frozen', 'ice-bomb', 2, 'Két Sắt Đông Lạnh', 'Frozen Assets', 'Ô 512 trở lên bị đóng băng', 'A tile of 512 or more freezes', g => g.feats?.iceBig),
    Feat2048('blitz', 'extra-time', 3, 'Phút 89', 'The 89th Minute', 'Blitz: lên bậc khi còn 5 giây', 'Blitz: a new tile with 5s left', g => g.feats?.buzzer),
    Feat2048('hidden', 'on-target', 2, 'Nhắm Mắt Cũng Trúng', 'With My Eyes Shut', 'Ra ô 512 lúc bàn cờ đang ẩn', 'Tile 512 while the board is hidden', g => g.feats?.blind),
    Feat2048('gravity', 'falling-rocks', 2, 'Tuyết Lở', 'Avalanche', 'Trọng lực: gộp 4 cặp một nước', 'Gravity: 4 pairs in one move', g => g.feats?.avalanche),
    Feat2048('twins', 'double-fish', 2, 'Song Hỷ Lâm Môn', 'Double Happiness', 'Song sinh: mọc hai ô 4 một lúc', 'Twins: two new 4s at once', g => g.feats?.twoFours),
    Feat2048('swap', 'lucky-fisherman', 2, 'Đổi Đời', 'Change of Fortune', 'Ô lớn nhất (512+) bị đổi chỗ', 'The biggest tile (512+) is swapped', g => g.feats?.swapBig),
    Feat2048('stone', 'stone-path', 2, 'Đá Cản Địa', 'In the Way', 'Thua khi đá nằm giữa bàn cờ', 'Lose with the rock in the middle', g => g.feats?.stoneMiddle),
    Feat2048('bomb', 'bomber', 3, 'Chuyên Gia Gỡ Bom', 'Bomb Squad', 'Bom hẹn giờ: gỡ 100 quả một ván', 'Time Bomb: 100 defused in a game', g => g.mods.includes('bomb') && g.defused >= 100),
    Feat2048('bomb-random', 'heart-drop', 2, 'Thót Tim', 'Heart Stopper', 'Bom ngẫu nhiên: gỡ quả ở ô 64', 'Random Bomb: defuse a tile 64', g => g.feats?.bomb64),
    Feat2048('bomb-true', 'hand-wing', 2, 'Nhanh Tay Lẹ Mắt', 'Quick Hands', 'Bom giờ thật: gỡ trong 1 giây', 'True Time Bomb: defused in 1s', g => g.feats?.fast),
    Feat2048('last-turn', 'dynamite', 3, 'Suýt Thì Bùm', 'Almost Boom', 'Gỡ bom đúng nước cuối cùng', 'Defuse a bomb with its last move', g => g.feats?.lastTurn),
    Feat2048('rookie', 'rolling-bomb', 2, 'Lính Mới', 'Rookie', 'Nổ ngay quả bom đầu tiên', 'Blown up by the very first bomb', g => g.lost === 'bomb' && g.defused === 0),
    Feat2048('chain', 'triple-yin', 2, 'Liên Hoàn', 'Chain Reaction', 'Gộp 5 cặp một nước (trừ Song sinh)', '5 pairs in one move (not Twins)', g => g.feats?.chain),
    Feat2048('greedy', 'chewed-skull', 2, 'Tham Thì Thâm', 'Too Greedy', 'Chơi 4 mod, thua trước ô 64', '4 mods, lost before tile 64', g => g.mods.length === 4 && g.lost && g.tile < 64),
    Feat2048('gamble', 'perspective-dice-two', 3, 'Liều Ăn Nhiều', 'High Stakes', 'Ra ô 512 với hệ số từ x10', 'Tile 512 with x10 or more', g => g.tile >= 512 && Multi(g.mods) >= 10),
    //Only when the board is full: a bomb or the clock would make it too easy
    { Key: '2048-lost', Group: 'game2048', Icon: 'skull-crack', Stars: 2, Secret: true, vi: ['Thảm Bại', 'Hết nước đi trước ô 64'], en: ['Crushing Defeat', 'No moves left before tile 64'], Of: p => Done2048(p, g => g.lost === 'full' && g.tile < 64), Goal: 1 }
]

/*
Iochi Mari's /song-gacha (v2.5.0, owner's idea): 10 cards per draw, every chart of Arcaea is a card of 1 - 6 stars. Her numbers: p.mari.
Medians of simulated players (draws): first 5-star 8, first 6-star 86, 100 cards 11, 400 cards 58, the sets of 1 - 6 stars 317 / 411 / 431 / 737 / 510 / 1059,
all of it 1059; two 5-star cards in a draw 1 in 230, two 6-star 1 in 35,000, the 6-star pity 1 in 500, only 1 + 2 stars 1 in 1,070. New songs make the
sets bigger (GoalOf), a stamp that was given stays. The sets are named after gems in the colour of their stars
*/
const Gacha = (id, Icon, Stars, vi, en, how, Of, Goal, more = {}) => ({ Key: `gacha-${id}`, Group: 'mari', Icon, Stars, vi: [vi, how[0]], en: [en, how[1]], Of, Goal, ...more })
const Rolls = (n, Icon, Stars, vi, en) => Gacha(n, Icon, Stars, vi, en, (n === 1) ? ['Quay /song-gacha lần đầu', 'Your first /song-gacha'] : [`Quay /song-gacha ${n} lượt`, `${n} draws of /song-gacha`], p => p.mari.rolls, n, { Number: true })
const Lucky = (id, Feat, Icon, Stars, vi, en, how) => Gacha(id, Icon, Stars, vi, en, how, p => (p.mari.feats[Feat]) ? 1 : 0, 1, { Secret: true })
const FirstCard = (star, Icon, Stars, vi, en) => Gacha(`first-${star}`, Icon, Stars, vi, en, [`Thẻ ${star} sao đầu tiên`, `Your first ${star}-star card`], p => Math.min(p.mari.have[star] ?? 0, 1), 1)
const Different = (n, Icon, Stars, vi, en) => Gacha(`cards-${n}`, Icon, Stars, vi, en, [`${n} thẻ khác nhau`, `${n} different cards`], p => p.mari.unique, n)
const Tier = (star, cards, Icon, Stars, vi, en) => Gacha(`set-${star}`, Icon, Stars, vi, en, [`Đủ mọi thẻ ${star} sao`, `Every ${star}-star card`], p => p.mari.have[star] ?? 0, cards, { GoalOf: p => p.mari.of[star] })
const StampsMari = [
    Rolls(1, 'card-draw', 1, 'Khai Vận', 'Opening Luck'),
    Rolls(25, 'ticket', 1, 'Thử Vận', 'Trying Your Luck'),
    Rolls(50, 'party-popper', 2, 'Ham Vui', 'Just for Fun'),
    Rolls(100, 'heart-inside', 2, 'Say Mê', 'Smitten'),
    Rolls(250, 'wallet', 3, 'Cháy Túi', 'Flat Broke'),
    Rolls(500, 'credits-currency', 3, 'Nợ Ngập Đầu', 'Up to the Neck in Debt'),
    Rolls(1000, 'broken-wall', 4, 'Khuynh Gia Bại Sản', 'House and Home Gone'),
    FirstCard(5, 'falling-star', 1, 'Đổi Vận', 'Turn of Luck'),
    FirstCard(6, 'sunbeams', 2, 'Thiên Mệnh', 'Heaven\'s Choice'),
    Different(100, 'card-exchange', 1, 'Sưu Tầm', 'Collector'),
    Different(400, 'bookshelf', 2, 'Tàng Kinh Các', 'Grand Library'),
    Tier(1, 95, 'stone-pile', 3, 'Đá Cuội', 'Pebble'),
    Tier(2, 245, 'emerald', 3, 'Lục Bảo', 'Emerald'),
    Tier(3, 284, 'cut-diamond', 3, 'Lam Ngọc', 'Sapphire'),
    Tier(4, 126, 'crystal-growth', 4, 'Thạch Anh Tím', 'Amethyst'),
    Tier(5, 15, 'gold-stack', 3, 'Hoàng Kim', 'Solid Gold'),
    Tier(6, 5, 'rupee', 4, 'Hồng Ngọc', 'Ruby'),
    Gacha('all', 'tied-scroll', 5, 'Toàn Thư', 'Complete Works', ['Đủ mọi thẻ của /song-gacha', 'Every card of /song-gacha'], p => p.mari.unique, 770, { GoalOf: p => p.mari.total }),
    Lucky('double-5', 'Double5', 'two-feathers', 3, 'Cặp Đôi Hoàn Hảo', 'Perfect Couple', ['Hai thẻ 5 sao trong một lượt', 'Two 5-star cards in one draw']),
    Lucky('double-6', 'Double6', 'arrow-cluster', 6, 'Nhất Tiễn Song Điêu', 'Two Eagles, One Arrow', ['Hai thẻ 6 sao trong một lượt', 'Two 6-star cards in one draw']),
    Lucky('pity', 'Pity6', 'dice-twenty-faces-one', 3, 'Âm Nhân Phẩm', 'Karma Below Zero', ['Chạm bảo hiểm 6 sao', 'Reach the 6-star pity']),
    Lucky('unlucky', 'Unlucky', 'ink-swirl', 4, 'Đen Như Mực', 'Black as Ink', ['Một lượt toàn thẻ 1 và 2 sao', 'Only 1 and 2-star cards in a draw'])
]

/*
/quick-math: one stamp per difficulty, so everybody sees they're there (owner's idea): the points of about 10 right answers.
Then 1000 points on each of them: the harder it is the fewer answers that takes (Easy 62, Asian 13), then the top one: owner's limits are 3000
on Asian and 5000 anywhere, the others are set so that a harder one needs fewer right answers (88, 76, 62, 52, 43, 31, 23). "Climb" = the
difficulty goes up at level 4, 6, 8... of a game: Asian comes at level 8 from Lunatic, 10 from Hard (20 questions per level)
*/
const MathOn = (d, Icon, Stars, vi, en, Key = `math-${d}`, Goal = 60 * MultiList[Difficulties.indexOf(d)]) => {
    const key = d[0].toUpperCase() + d.slice(1)
    return { Key, Group: 'games', Icon, Stars, vi: [vi, `/quick-math ${key}: ${Goal} điểm`], en: [en, `/quick-math ${key}: ${Goal} points`], Of: p => p.math[key] ?? 0, Goal }
}
const Math1000 = (d, Icon, Stars, vi, en) => MathOn(d, Icon, Stars, vi, en, `math-${d}-1000`, 1000)
const MathTop = (d, Goal, Icon, Stars, vi, en) => MathOn(d, Icon, Stars, vi, en, `math-${d}-top`, Goal)
const ClimbFrom = (d, Icon, Stars, vi, en) => {
    const key = d[0].toUpperCase() + d.slice(1), Goal = 2 * (Difficulties.length - Difficulties.indexOf(d))
    return { Key: `math-climb-${d}`, Group: 'games', Icon, Stars, vi: [vi, `Từ ${key} tới Asian (level ${Goal})`], en: [en, `From ${key} to Asian (level ${Goal})`], Of: p => p.mathLevel[key] ?? 0, Goal }
}

const Stamps = [
    Level(1, 'meditation', 1, 'Luyện Khí', 'Qi Refining'),
    Level(5, 'brick-pile', 1, 'Trúc Cơ', 'Foundation Building'),
    Level(10, 'orb-direction', 2, 'Kim Đan', 'Golden Core'),
    Level(20, 'baby-face', 2, 'Nguyên Anh', 'Nascent Soul'),
    Level(30, 'aura', 2, 'Hóa Thần', 'Soul Formation'),
    Level(40, 'black-hole-bolas', 3, 'Luyện Hư', 'Void Refining'),
    Level(50, 'divided-spiral', 3, 'Hợp Thể', 'Body Integration'),
    Level(60, 'lightning-tree', 3, 'Độ Kiếp', 'Heavenly Tribulation'),
    Level(80, 'lotus', 4, 'Đại Thừa', 'Mahayana'),
    Level(100, 'feathered-wing', 5, 'Phi Thăng', 'Ascension'),

    GlobalLevel(1, 'person', 1, 'Nhân Tiên', 'Human Immortal'),
    GlobalLevel(5, 'mountaintop', 2, 'Địa Tiên', 'Earth Immortal'),
    GlobalLevel(10, 'cloud-ring', 2, 'Thiên Tiên', 'Heaven Immortal'),
    GlobalLevel(15, 'diploma', 2, 'Chân Tiên', 'True Immortal'),
    GlobalLevel(20, 'moon-orbit', 3, 'Huyền Tiên', 'Mystic Immortal'),
    GlobalLevel(25, 'gold-bar', 3, 'Kim Tiên', 'Golden Immortal'),
    GlobalLevel(30, 'book-pile', 3, 'Thái Ất', 'Taiyi Immortal'),
    GlobalLevel(35, 'star-gate', 4, 'Đại La', 'Daluo Immortal'),
    GlobalLevel(40, 'ringing-bell', 4, 'Chuẩn Thánh', 'Half-Saint'),
    GlobalLevel(50, 'angel-wings', 6, 'Thánh Nhân', 'Saint'),

    Uses(1, 'chat-bubble', 1, 'Kết Giao', 'First Hello'),
    Uses(50, 'conversation', 1, 'Khách Quen', 'Regular'),
    Uses(200, 'shaking-hands', 1, 'Tri Âm', 'Kindred Spirit'),
    Uses(500, 'linked-rings', 2, 'Tâm Giao', 'Heart to Heart'),
    Uses(1000, 'footsteps', 2, 'Đồng Hành', 'Travel Companion'),
    Uses(2500, 'chained-heart', 3, 'Bất Ly Thân', 'Inseparable'),
    Uses(5000, 'nested-hearts', 4, 'Tri Kỷ', 'Soulmate'),
    Uses(10000, 'old-king', 5, 'Vạn Niên', 'Ten Thousand Years'),

    MathOn('easy', 'sprout', 1, 'Nhập Môn', 'First Lesson'),
    MathOn('normal', 'pencil', 1, 'Thuần Thục', 'Well Practised'),
    MathOn('hard', 'open-book', 2, 'Tinh Thông', 'Well Versed'),
    MathOn('lunatic', 'evil-moon', 2, 'Nhập Ma', 'Possessed'),
    MathOn('extra', 'spell-book', 2, 'Ngoại Hạng', 'Extra Class'),
    MathOn('phantasm', 'magic-portal', 3, 'Ảo Mộng', 'Phantasm'),
    MathOn('asian', 'school-bag', 3, 'Con Nhà Người Ta', 'The Kid Next Door', 'math-asian-first'),
    Math1000('easy', 'compass', 2, 'Lão Luyện', 'Seasoned'),
    Math1000('normal', 'pencil-ruler', 2, 'Thông Thạo', 'Fluent'),
    Math1000('hard', 'laurels', 2, 'Xuất Chúng', 'Outstanding'),
    Math1000('lunatic', 'dragon-spiral', 3, 'Đại Ma Đầu', 'Archfiend'),
    Math1000('extra', 'medal', 3, 'Phi Thường', 'Extraordinary'),
    Math1000('phantasm', 'infinity', 3, 'Ảo Diệu', 'Marvellous'),
    { Key: 'math-asian', Group: 'games', Icon: 'brainstorm', Stars: 3, vi: ['Thần Toán', '1000 điểm ở độ khó Asian'], en: ['Divine Calculation', '1000 points on Asian'], Of: p => p.math.Asian ?? 0, Goal: 1000 },
    MathTop('easy', 2000, 'podium', 3, 'Vô Địch Thiên Hạ', 'Unbeaten Under Heaven'),
    MathTop('normal', 3000, 'upgrade', 3, 'Bách Chiến Bách Thắng', 'A Hundred Victories'),
    MathTop('hard', 4000, 'brain', 3, 'Kỳ Tài', 'Prodigy'),
    MathTop('lunatic', 5000, 'moon', 3, 'Phong Thần', 'Deified'),
    MathTop('extra', 5000, 'burning-book', 4, 'Siêu Nhiên', 'Supernatural'),
    MathTop('phantasm', 4000, 'portal', 4, 'Bất Khả Thi', 'Impossible'),
    MathTop('asian', 3000, 'bowl-of-rice', 4, 'Máy Tính Chạy Bằng Cơm', 'Rice-Powered Calculator'),
    { Key: 'math-100', Group: 'games', Icon: 'calculator', Stars: 1, vi: ['Tính Nhẩm', '/quick-math 100 điểm'], en: ['Mental Math', '/quick-math: 100 points'], Of: p => Math.max(0, ...Object.values(p.math)), Goal: 100 },
    { Key: 'math-all', Group: 'games', Icon: 'graduate-cap', Stars: 2, vi: ['Toàn Tài', `Có điểm ở cả ${Difficulties.length} độ khó`], en: ['All-Rounder', `Score on all ${Difficulties.length} difficulties`], Of: p => Object.values(p.math).filter(n => n > 0).length, Goal: Difficulties.length },
    ClimbFrom('lunatic', 'ladder', 4, 'Vượt Cấp', 'Skipping Grades'),
    ClimbFrom('hard', 'salmon', 4, 'Vượt Vũ Môn', 'Leaping the Dragon Gate'),
    { Key: 'math-fast', Group: 'games', Icon: 'supersonic-arrow', Stars: 2, Secret: true, vi: ['Chớp Nhoáng', 'Đúng 3 câu liền, mỗi câu dưới 2s'], en: ['In a Flash', '3 right in a row, under 2s each'], Of: p => (OfMath(p).Quick >= 3) ? 1 : 0, Goal: 1 },
    { Key: 'math-close', Group: 'games', Icon: 'alarm-clock', Stars: 2, Secret: true, vi: ['Ngàn Cân Treo Sợi Tóc', 'Trả lời khi còn dưới 0.5s'], en: ['By a Hair', 'Right with under 0.5s left'], Of: p => (OfMath(p).Left < 0.5) ? 1 : 0, Goal: 1 },
    { Key: 'game-727', Group: 'games', Icon: 'seven-pointed-star', Stars: 3, Secret: true, vi: ['Khi Sensei Thấy Nó', 'Hết ván, điểm có số 727'], en: ['When You See It', 'End a game with 727 in it'], Of: p => (Done2048(p, g => g.over && (Has727(g.score) || Has727(g.points))) || Has727(OfMath(p).Score)) ? 1 : 0, Goal: 1 },

    ...Stamps2048,
    ...StampsMari,

    Checks(10, 'spyglass', 1, 'Hiếu Kỳ', 'Curious'),
    Checks(100, 'mountain-climbing', 2, 'Kiên Trì', 'Persistent'),
    Checks(500, 'burning-eye', 3, 'Chấp Niệm', 'Obsessed'),
    Checks(1000, 'radar-sweep', 3, 'Gaydar Uy Tín', 'Certified Gaydar'),
    Averages(25, 'abacus', 2, 'Thận Trọng', 'Careful'),
    Averages(75, 'notebook', 2, 'Khảo Sát', 'Surveyor'),
    Averages(150, 'histogram', 3, 'Thống Kê', 'Statistician'),
    Averages(300, 'erlenmeyer', 3, 'Bác Học', 'Scholar'),
    { Key: 'howgay-middle', Group: 'howgay', Icon: 'yin-yang', Stars: 2, vi: ['Trung Dung', 'Trung bình ra 50.xxxx%'], en: ['Golden Mean', 'Average of 50.xxxx%'], Of: p => p.howgay.Middle ? 1 : 0, Goal: 1 },
    { Key: 'howgay-ranges', Group: 'howgay', Icon: 'drama-masks', Stars: 3, vi: ['Đa Diện', `Đủ ${NormalCases.length} khoảng kết quả`], en: ['Many Faces', `Get all ${NormalCases.length} ranges`], Of: p => p.howgay.Ranges, Goal: NormalCases.length },
    { Key: 'howgay-max', Group: 'howgay', Icon: 'rainbow-star', Stars: 2, vi: ['Why Are U Gay', `/how-gay từ ${GayMin}% trở lên`], en: ['Why Are U Gay', `/how-gay: ${GayMin}% or more`], Of: p => (p.howgay.Max >= GayMin) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-min', Group: 'howgay', Icon: 'muscle-up', Stars: 2, vi: ['Can You Feel My Heart', `/how-gay từ ${ChadMax}% trở xuống`], en: ['Can You Feel My Heart', `/how-gay: ${ChadMax}% or less`], Of: p => (p.howgay.Min <= ChadMax) ? 1 : 0, Goal: 1 },
    { Key: 'howgay-hidden-3', Group: 'howgay', Icon: 'unlocking', Stars: 3, vi: ['Thám Hiểm', 'Gặp 3 kết quả ẩn'], en: ['Explorer', 'Get 3 hidden results'], Of: HiddenMet, Goal: 3 },
    { Key: 'howgay-hidden-all', Group: 'howgay', Icon: 'enlightenment', Stars: 4, vi: ['Toàn Tri', `Gặp đủ ${Hidden.length} kết quả ẩn`], en: ['All-Knowing', `Get all ${Hidden.length} hidden results`], Of: HiddenMet, Goal: Hidden.length },
    ...Hidden,

    Drawn(1, 'prayer', 1, 'Ước Nguyện', 'A Wish'),
    Drawn(30, 'candle-light', 2, 'Thành Tâm', 'Sincere'),
    Drawn(100, 'calendar', 3, 'Chuyên Cần', 'Dedicated'),
    Drawn(365, 'cycle', 4, 'Chu Niên', 'Full Year'),
    { Key: 'omikuji-best', Group: 'omikuji', Icon: 'shamrock', Stars: 1, vi: ['Hồng Phúc', 'Rút được 大吉 Đại Cát'], en: ['Blessed', 'Draw 大吉 Great Fortune'], Of: p => OfFortune(p, '大吉'), Goal: 1 },
    { Key: 'omikuji-worst', Group: 'omikuji', Icon: 'raven', Stars: 2, vi: ['Hung Tinh', 'Rút phải 大凶 Đại Hung'], en: ['Unlucky Star', 'Draw 大凶 Great Misfortune'], Of: p => OfFortune(p, '大凶'), Goal: 1 },
    { Key: 'omikuji-gate', Group: 'omikuji', Icon: 'closed-doors', Stars: 1, vi: ['Tận Cùng', 'Tới trước Chung Yên Môn'], en: ['End of the Line', 'Reach the Gate of the End'], Of: p => Math.min(Met(p, Normal.filter(c => c.Place === '7')), 1), Goal: 1 },
    { Key: 'omikuji-local', Group: 'omikuji', Icon: 'direction-signs', Stars: 3, vi: ['Thổ Địa', 'Đủ 4 cảnh của một nơi'], en: ['Local Guide', 'All 4 scenes of a place'], Of: p => Math.max(...Places.map(k => Met(p, Normal.filter(c => c.Place === k)))), Goal: 4 },
    { Key: 'omikuji-again', Group: 'omikuji', Icon: 'knot', Stars: 3, vi: ['Hữu Duyên', 'Gặp lại một thẻ 5 lần'], en: ['Fated', 'Draw the same card 5 times'], Of: p => Math.max(0, ...Object.values(p.cards)), Goal: 5 },
    { Key: 'omikuji-fortunes', Group: 'omikuji', Icon: 'crystal-ball', Stars: 3, vi: ['Vận Mệnh', `Đủ ${Fortunes.length} vận thường`], en: ['Every Fate', `All ${Fortunes.length} normal fortunes`], Of: p => Fortunes.filter(f => OfFortune(p, f)).length, Goal: Fortunes.length },
    { Key: 'omikuji-character', Group: 'omikuji', Icon: 'paper-lantern', Stars: 2, vi: ['Kỳ Ngộ', 'Gặp một thẻ nhân vật'], en: ['Chance Meeting', 'Draw a character card'], Of: p => Math.min(Met(p, Characters), 1), Goal: 1 },
    // One per character, in the order of the trip (cards.js)
    Meet('hikaru', 'omikuji-hikaru', 'feather', 3, 'Dẫn Lộ', 'Leading the Way'),
    Meet('neko', 'omikuji-neko', 'paw-print', 3, 'Ẩn Danh', 'Anonymous'),
    Meet('akira', 'omikuji-akira', 'oni', 3, 'Hậu Thuẫn', 'Strong Backing'),
    Meet('nakao', 'omikuji-nakao', 'lighthouse', 3, 'Hải Dương Học', 'Oceanography'),
    Meet('youko', 'omikuji-youko', 'quill-ink', 3, 'Mật Ước', 'Secret Pact'),
    Meet('fox', 'omikuji-rin', 'fox', 4, 'Bái Kiến', 'The Audience'),
    { Key: 'omikuji-places', Group: 'omikuji', Icon: 'treasure-map', Stars: 2, vi: ['Chu Du', `Đi đủ ${Places.length} nơi`], en: ['Grand Tour', `Visit all ${Places.length} places`], Of: p => Places.filter(k => Normal.some(c => c.Place === k && p.cards[c.Key])).length, Goal: Places.length },
    { Key: 'omikuji-scenes', Group: 'omikuji', Icon: 'mountains', Stars: 4, vi: ['Toàn Cảnh', `Rút đủ ${Normal.length} cảnh`], en: ['Panorama', `Draw all ${Normal.length} scenes`], Of: p => Met(p, Normal), Goal: Normal.length },
    { Key: 'omikuji-characters', Group: 'omikuji', Icon: 'meeple-circle', Stars: 4, vi: ['Viên Mãn', `Gặp đủ ${Characters.length} nhân vật`], en: ['Full Circle', `Meet all ${Characters.length} characters`], Of: p => Met(p, Characters), Goal: Characters.length },
    { Key: 'omikuji-newyear', Group: 'omikuji', Icon: 'sunrise', Stars: 3, Secret: true, vi: ['Nguyên Đán', 'Rút quẻ ngày 1 tháng 1'], en: ['New Year\'s Day', 'Draw on January 1'], Of: p => (p.did.Drew && p.day === '01-01') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-tanabata', Group: 'omikuji', Icon: 'star-swirl', Stars: 3, Secret: true, vi: ['Thất Tịch', 'Rút quẻ ngày 7 tháng 7'], en: ['Star Festival', 'Draw on July 7'], Of: p => (p.did.Drew && p.day === '07-07') ? 1 : 0, Goal: 1 },
    { Key: 'omikuji-misfortunes', Group: 'omikuji', Icon: 'broken-heart', Stars: 3, Secret: true, vi: ['Tam Tai', 'Rút phải 大凶 3 lần'], en: ['Triple Misfortune', 'Draw 大凶 3 times'], Of: p => Normal.filter(c => c.Fortune === '大凶').reduce((n, c) => n + (p.cards[c.Key] || 0), 0), Goal: 3 },
    { Key: 'omikuji-reunion', Group: 'omikuji', Icon: 'heart-plus', Stars: 3, Secret: true, vi: ['Trùng Phùng', 'Gặp lại một nhân vật'], en: ['Meeting Again', 'Meet a character twice'], Of: p => Math.max(...Characters.map(c => p.cards[c.Key] || 0)), Goal: 2 },
    { Key: 'omikuji-old', Group: 'omikuji', Limited: true, Icon: 'hourglass', Stars: 3, vi: ['Cố Nhân', 'Rút quẻ trước v2.0.0'], en: ['Old Friend', 'Drew before v2.0.0'], Of: p => Math.min(p.lastSeason, 1), Goal: 1 }
]

// Emote + what Seia says about it (Note / Hint: [vi, en], a new easter egg of /how-gay has none until it's written in notes.js)
for (const s of Stamps) {
    if (s.Emote === undefined) s.Emote = Emotes[s.Key]
    const [vi = '', en = '', hintVi = '', hintEn = ''] = Notes[s.Key] ?? []
    s.Note = { vi, en }
    s.Hint = { vi: hintVi, en: hintEn }
    if (s.After && !hintVi) { const [first, firstEn] = ['vi', 'en'].map(l => Stamps.find(x => x.Key === s.After)[l][0]); s.Hint = { vi: `có ấn ${first} trước, em mới cho xem ấn này.`, en: `get ${firstEn} first, then I'll show you this one.` } }
}
// The hint of a stamp whose `After` is still hidden itself: its name stays hidden too
const FarHint = { vi: 'còn mấy nấc nữa mới tới ấn này. Cứ mở từng ấn trước nó đã nhé!', en: 'a few steps too early for this one. Open the ones before it first!' }

module.exports = { Stamps, Groups, Colors, FarHint }
