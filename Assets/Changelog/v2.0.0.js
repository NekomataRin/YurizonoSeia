/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.0.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.0.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản lớn **\`2.0.0\`** tới rồi đây: quẻ mới, level mới, quà cho mọi người, và một cuốn sổ để đóng ấn~`,

    Sections: [
        {
            Name: '<:LYG_Omikuji:1084322622491344937> /omikuji làm lại từ đầu (Lazy Gang)',
            Value: `▸ Quẻ giờ là cả thế giới **LazyTale**: **52 thẻ** phong cảnh ở 13 nơi và **6 thẻ nhân vật**, thẻ nào cũng có tranh riêng
▸ **14 vận** từ Đại Hung tới Thần Dụ, kèm một câu quẻ và vài lời phán ngắn gọn
▸ Mỗi thẻ nhân vật có **1%** cơ hội, riêng **Yukizora Rin** là **0.7%**
▸ \`/omikuji-stats\` có thêm trang bộ sưu tập: thẻ nào gặp rồi thì sáng lên
▸ Lượt rút của mùa trước vẫn còn trong thống kê. Các lệnh omikuji giờ chỉ hiện ở Lazy Gang`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn - /stamp-book',
            Value: `▸ Thành tựu đã trở lại: **92 ấn** (All Factor: **72**) cho trò chuyện, dùng lệnh, minigame, \`/how-gay\` và \`/omikuji\`, xếp từ 1 tới 6 sao
▸ Cày level là tu tiên: từ **Luyện Khí** tới **Phi Thăng**, lên level toàn cầu thì từ **Nhân Tiên** tới **Thánh Nhân**
▸ Menu bên dưới mở trang chi tiết: lời em viết cho từng ấn, và bao nhiêu người đã có
▸ Có cả những **ấn bí mật**... em chỉ gợi ý được thôi
▸ Không phải làm lại từ đầu: Sensei dùng một lệnh bất kỳ là em xem lại những gì đã làm rồi đóng ấn luôn. Riêng số lần dùng lệnh thì đếm từ bản này`
        },
        {
            Name: '<:MikaSurprised:1416618240720900167> Level',
            Value: `▸ Level server từ 10 trở lên dễ lên hơn nhiều: **level 100** cần \`198,070\` EXP thay vì hơn 1 triệu. Không ai bị tụt level
▸ Level toàn cầu giữ công thức cũ, cố ý khó hơn server, đỉnh là **level 50**
▸ Tier trên \`/rank\` chia lại: Lustrous ở level 100 (toàn cầu: 50), nên màu của Sensei có thể khác trước
▸ Tin lên level có màu theo tier, và báo khi Sensei sang tier mới
▸ Lazy Gang: role level kéo dài tới **level 100**, 25 role mang tên các vùng đất và danh hiệu của LazyTale`
        },
        {
            Name: '<:KikyouLove:1415972689822093383> Quà 2.0.0',
            Value: `▸ Ai đã có mặt trong bảng xếp hạng đều được tặng **3000 EXP**, ai cũng như ai
▸ Cộng ở cả bảng của từng server lẫn bảng toàn cầu, thứ hạng của mọi người giữ nguyên
▸ Quà này chỉ có một lần, cho riêng bản lớn này thôi nha`
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Những thứ khác',
            Value: `▸ Từ giờ có bản mới là em tự thông báo, \`/changelog\` chỉ còn để đọc lại
▸ Ảnh nhỏ ở cuối tin nhắn không còn đổi qua đổi lại trong lúc một lệnh đang chạy
▸ \`/game-2048\` nhớ thêm số lần Undo và số bước của ván, để tính các thử thách trong Sổ Ấn
▸ Icon của Sổ Ấn: [game-icons.net](https://game-icons.net) (CC BY 3.0)`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The big **\`2.0.0\`** is here: new slips, new levels, a gift for everyone, and a book to collect stamps in~`,
        Sections: [
            {
                Name: '<:LYG_Omikuji:1084322622491344937> /omikuji, redone from scratch (Lazy Gang)',
                Value: `▸ The slips are the whole world of **LazyTale** now: **52 scenery cards** of 13 places and **6 character cards**, each with its own picture
▸ **14 fortunes** from Great Misfortune to Divine Oracle, with a saying and a few short verdicts
▸ Each character card has a **1%** chance, **Yukizora Rin** has **0.7%**
▸ \`/omikuji-stats\` has a collection page: the cards you met light up
▸ The draws of last season are still in the stats. The omikuji commands only show up on Lazy Gang now`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamp Book - /stamp-book',
                Value: `▸ Achievements are back: **92 stamps** (All Factor: **72**) for chatting, commands, minigames, \`/how-gay\` and \`/omikuji\`, from 1 to 6 stars
▸ Levels are the realms of cultivation: from **Qi Refining** to **Ascension**, and global levels from **Human Immortal** to **Saint**
▸ The menu below opens the details: a few words from me about each stamp, and how many people have it
▸ There are **secret stamps** too... I can only give you a hint
▸ Nobody starts over: use any command, and I look back at what you did and stamp your book. Only the number of commands counts from this version on`
            },
            {
                Name: '<:MikaSurprised:1416618240720900167> Levels',
                Value: `▸ Server levels are much easier from level 10 on: **level 100** takes \`198,070\` EXP instead of over 1 million. Nobody loses a level
▸ Global levels keep their old formula, harder than a server's on purpose, their top is **level 50**
▸ The tiers of \`/rank\` were spread again: Lustrous at level 100 (global: 50), so your colour may be another one
▸ Level up messages have the colour of the tier, and tell you when you reach a new one
▸ Lazy Gang: level roles go up to **level 100**, 25 roles named after the lands and titles of LazyTale`
            },
            {
                Name: '<:KikyouLove:1415972689822093383> The gift of 2.0.0',
                Value: `▸ Everyone who is on a leaderboard gets **3000 EXP**, the same for all
▸ On each server's board and on the global one, everybody keeps their rank
▸ Only this once, for this big version`
            },
            {
                Name: '<:NoaNoted:1247028261847040050> Other things',
                Value: `▸ New versions announce themselves from now on, \`/changelog\` is only for reading them again
▸ The small picture at the end of a message no longer changes while a command is running
▸ \`/game-2048\` remembers the undos and the moves of a game, for the challenges of the Stamp Book
▸ Icons of the Stamp Book: [game-icons.net](https://game-icons.net) (CC BY 3.0)`
            }
        ]
    }
}

module.exports = (Changelog)
