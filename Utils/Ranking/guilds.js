/*
Servers where chatting gives EXP. To add a server, add one entry here:
- LevelUpChannel: where level up messages are sent (empty = the channel the user chatted in)
- ExpCategories (optional): only channels inside these categories give EXP.
  Category name or ID. Names ignore case, spaces, emojis and symbols ('🏠 ┃ Server Lobby' = 'Server Lobby')
- NoExpChannels: channels that never give EXP (bot test, check rank...), even inside ExpCategories
- RankRoles (optional): roles given at ranking milestones
  - Levels: reaching a milestone gives its role and removes the other level roles. /leaderboard-reset removes them all.
    Role = ID of a role that exists; without it Seia makes the role herself on her first start (right above the milestone before it).
    Name = how it's called, Vietnamese + English, from LazyTale's lore (owner's choice): the 13 places of the trip (the same as on the
    /omikuji cards), then 12 titles of the nameless traveller who went through the gate and stayed to guard that world. Colour = its osu! tier (LevelRoleColor in Assets/RankCards/tiers.js). Name and colour are only set once
    (again when they change here), so what is changed on Discord by hand stays. See Functions/Ranking/level-roles.js
  - TotalExp: permanent, never removed (not even by /leaderboard-reset)
*/
// Lang ('vi' / 'en-US'): language of the level up messages for people who never chose one (they only chat, no command used yet)
const Guilds = {
    // Lazy Gang (main server, GUILD_ID in .env)
    '900742301373042809': {
        Lang: 'vi',
        LevelUpChannel: '900760973953093664',
        ExpCategories: ['Server Lobby', 'LazyTown', 'Voice', 'PCB HQ'],
        NoExpChannels: [
            "1099717449458393108",
            "1022164020955971644",
            "1383346586087719003",
            "1383346672100315146",
            "901079130609684491",
            "900965164050960434",
            "900965274164035595",
            "900965349028139058",
            "1113889234521182279",
            "900752742228844564",
            "1113891213658046525",
            "1022161827741839451",
            "920523667866271795",
            "960939832320868362",
            "1115737217994850355",
            "1096109125982765066",
            "989162835072385114",
            "953468782297366568",
            "900752233480724490",
            "1016930426520084560",
            "1165537322943643678",
            "1113894192767324292",
            "1143609877034455201",
            "900761105721335869",
            "1165485511142551702",
            "1165485684354723910",
            "901067731758112810",
            "901067937098645514",
            "901068053939388456",
            "907416118795309067",
            "901077114231595058",
            "900778129981865984",
            "900761292359475201",
            "900761341621592086",
            "900761395740704779",
            "959409805364195328",
            "900760731807535174",
            "911177903419564092",
            "1026154120312262767",
            "901069816826318888",
            "901069937903296512",
            "953887368182661190",
            "901068558828707860",
            "954743569514643496",
            "954746792426213406",
            "954738861580374077",
            "954739172944531526",
            "916231572854812692",
            "900758927090794536",
            "900758966651482143",
            "908943289925906432",
            "900759057835622513"
        ],
        RankRoles: {
            Levels: [
                { Level: 4, Role: '901072984981250059', Name: "▸ 04 • Thiên Nhai Sa Hải · World's End Sands ◂" },
                { Level: 8, Role: '901072982384992336', Name: '▸ 08 • Sa Vụ Nguyên · Plain of Sand and Mist ◂' },
                { Level: 12, Role: '901072977033052230', Name: '▸ 12 • Lung Thụ Hải · Hazy Sea of Trees ◂' },
                { Level: 16, Role: '901072969344880691', Name: '▸ 16 • Lạc Diệp Phản · Fallen Leaf Slope ◂' },
                { Level: 20, Role: '901072951401656371', Name: '▸ 20 • Đăng Vô Đinh · Town Without Lamps ◂' },
                { Level: 24, Role: '901072942241296394', Name: '▸ 24 • Hủ Mộc Đạo · Decayed Wood Path ◂' },
                { Level: 28, Role: '901072938676146176', Name: '▸ 28 • Phi Trúc Hương · Scarlet Bamboo Village ◂' },
                { Level: 32, Role: '901072926990807110', Name: '▸ 32 • Độ Chu Tân · Ferry Boat Beach ◂' },
                { Level: 36, Role: '901072922121236491', Name: '▸ 36 • Triều Kiến Cảng · Tidewatch Harbour ◂' },
                { Level: 40, Role: '901072917637500959', Name: '▸ 40 • Hoa Hà Kiều · Blossom Haze Bridge ◂' },
                { Level: 44, Role: '956597325093027910', Name: '▸ 44 • Thiên Anh Kinh · Thousand Cherry Capital ◂' },
                { Level: 48, Role: '956597329434128434', Name: '▸ 48 • Thất Vĩ Điện · Hall of Seven Tails ◂' },
                { Level: 52, Name: '▸ 52 • Chung Yên Môn · Gate of the End ◂' },
                { Level: 56, Name: '▸ 56 • Quá Môn Lữ Khách · Beyond the Gate ◂' },
                { Level: 60, Name: '▸ 60 • Ký Ức Thủ Hộ · Keeper of Memories ◂' },
                { Level: 64, Name: '▸ 64 • Truyền Đăng Sứ Giả · Bearer of Hope ◂' },
                { Level: 68, Name: '▸ 68 • Vạn Thương Trị Dũ · Mender of Wounds ◂' },
                { Level: 72, Name: '▸ 72 • Yêu Quái Tri Kỷ · Friend of the Youkai ◂' },
                { Level: 76, Name: '▸ 76 • Thất Vĩ Thượng Khách · Guest of the Seven Tails ◂' },
                { Level: 80, Name: '▸ 80 • Mê Vụ Dẫn Lộ · Guide Through the Mist ◂' },
                { Level: 84, Name: '▸ 84 • Cổ Thoại Truyền Nhân · Teller of Old Tales ◂' },
                { Level: 88, Name: '▸ 88 • Âm Dương Điều Hòa · Keeper of Balance ◂' },
                { Level: 92, Name: '▸ 92 • Vô Danh Anh Hùng · The Nameless Hero ◂' },
                { Level: 96, Name: '▸ 96 • Trấn Giới Hộ Thần · Guardian of the World ◂' },
                { Level: 100, Name: '▸ 100 • Truyền Thuyết LazyTale · Legend of LazyTale ◂' }
            ],
            TotalExp: [
                { Total: 10000, Role: '967803874259898388' }, // ﹝🔒﹞Secret Access
                { Total: 30000, Role: '900750143605866516' }  // ﹝🔥﹞True Member
            ]
        }
    },
    // All Factor (no ranking roles)
    '1466822964350812222': {
        Lang: 'vi',
        LevelUpChannel: '1472646633945563300',
        NoExpChannels: [
            "1481132414121152645",
            "1481130652358152192",
            "1489675171978547261",
            "1503033593755340901",
            "1472646633945563300",
        ]
    }
}

// EXP per message and the per-user cooldown (seconds), both are [min, max)
// EventMultiplier: what /exp-event can set (whole numbers), the EXP of a message x that between its dates, same cooldown
// (Functions/Ranking/exp-event.js)
const Exp = {
    Normal: { Exp: [1, 5], Cooldown: [5, 15] },
    EventMultiplier: { Min: 2, Max: 5 },
    // Minigames, single player only (owner, v2.17.0: no EXP in multiplayer): Functions/Ranking/game-exp.js. Points = as they are shown, with the
    // multiplier of the mods. Quiz = /quick-math + Iochi Mari's /song-guess: the square root of the points, so a right answer is worth about the
    // same during the whole game, more on a harder difficulty. /game-2048: points / Per2048. Both = about 2 - 10 EXP per minute, chatting gives
    // more. PerDay = the most one person gets per server and day (UTC+7) from all of them together, about 240 messages (owner's number)
    // Gacha = a draw of her /song-gacha (10 cards, owner: by rarity): Draw for the draw itself + what its cards of 4 - 6 stars add (the owner's
    // numbers, v2.19.0). About 11 per draw, one every 2 minutes
    Games: { PerDay: 600, Per2048: 150, Gacha: { Draw: 3, Stars: { 4: 5, 5: 30, 6: 100 } } },
    // A stamp of /stamp-book gives EXP by its stars, 1 - 6 (v2.19.0, owner's idea): once per stamp and server, so without a limit per day. All of them
    // together = 24,200, 12% of the way to level 100. Functions/Fun/stamp-book.js GiveStamps
    Stamps: [10, 20, 50, 100, 250, 500]
}

// Penalty codes from /exp-penalty -> EXP multiplier
const Restrictions = {
    'Code-0': 1,
    'Code-1': 0,
    'Code-2': 0.5,
    'Code-3': 0.25
}

module.exports = { Guilds, Exp, Restrictions }
