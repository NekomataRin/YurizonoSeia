/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.3.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.3.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.3.0\`** mang mod vào \`/game-2048\`, từ bàn cờ xoay vòng tới bom hẹn giờ, và tìm lại thống kê \`/how-gay\` ngày xưa~`,

    Sections: [
        {
            Name: '<:title_2048:1086287514790268939> /game-2048 có mod',
            Value: `▸ **11 mod** để ghép vào ván 2048, chọn tối đa **3 mod**, có Blitz thì **4**. Mỗi mod có hệ số điểm, ghép lại thì nhân với nhau
▸ **Xoay vần** x1.25 • **Băng giá** x1.25 • **Blitz** (đua thời gian) x1.75 • **Bàn cờ ẩn** x2
▸ **Trọng lực** x2.25 • **Song sinh** x2.25 • **Đổi chỗ** x2.5 • **Đá tảng** x2.75
▸ **3 loại bom**: **hẹn giờ** x2.25 (10 nước), **ngẫu nhiên** x2.75 (ô 2 tới 64), **giờ thật** x3.25 (30 giây). Không gộp kịp là gg
▸ Vài cặp không ghép được vì gần như không ai chơi nổi, em sẽ báo ngay trên bảng`
        },
        {
            Name: '<a:LYG_Arrow:1093051541667196949> Chọn ván và lưu ván',
            Value: `▸ Bảng chọn ván làm lại thành 2 bước: **ván đang lưu** trước, rồi mới tới **mod của ván mới**
▸ Lưu được **10 ván** cùng lúc, mỗi bộ mod một ván. Mở ván mới không còn đè lên ván khác
▸ Ván chạy theo giờ thật tính theo đồng hồ của Discord, lúc em vẽ bàn cờ thì đồng hồ dừng
▸ \`/game-2048-top\` có bảng chung cho mọi mod, điểm đã nhân hệ số. Kỷ lục cũ vẫn còn nguyên`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> 80 ấn mới',
            Value: `▸ **Game 2048** có mục riêng trong Sổ Ấn với 72 ấn. Mỗi mod hiện sẵn ấn thấp nhất (ô 256), lấy được nó thì các ấn cao hơn mới hiện ra. Còn 17 ấn ẩn với những điều kiện hơi lạ, có gợi ý
▸ \`/quick-math\`: mỗi độ khó có 3 mốc điểm (cao nhất là 5000, Asian 3000), thêm 2 ấn cho ai leo từ Lunatic hoặc Hard tới Asian trong một ván
▸ Mỗi nhân vật của \`/omikuji\` có một ấn (Lazy Gang), mặt ấn là khuôn mặt của họ. Chưa gặp thì vẫn là dấu "?"
▸ Ấn Thần Tốc đổi tên thành **Tinh Gọn**, ai có rồi thì vẫn giữ`
        },
        {
            Name: '<:imgay:1356678016348197047> Tìm lại thống kê /how-gay cũ',
            Value: `▸ Em đọc lại những tin nhắn kết quả của chính em và đếm lại \`/how-gay-stats\` từ ngày đầu, cả phần từng bị mất hoặc bị xoá
▸ Em đếm từ từ sau khi khởi động, có thể mất gần một tiếng. Xong là số mới tự hiện
▸ Ai đủ mốc thì ấn của \`/how-gay\` cũng về theo
▸ Tin nhắn đã xoá thì em không đếm được, còn những người được miễn kiểm tra vẫn không tính`
        },
        {
            Name: '<a:LYG_Clock:1084322030331105370> /check-cooldown rõ ràng hơn',
            Value: `▸ Lệnh **đang chờ** nằm riêng ở trên, cái nào sắp xong thì đứng trước
▸ Lệnh **hết cooldown** gom theo nhóm như \`/help\`, bấm vào tên lệnh là dùng được luôn
▸ Ghi rõ những lệnh dùng chung một cooldown`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! **\`2.3.0\`** brings mods to \`/game-2048\`, from a turning board to time bombs, and the old \`/how-gay\` stats are back~`,
        Sections: [
            {
                Name: '<:title_2048:1086287514790268939> Mods for /game-2048',
                Value: `▸ **11 mods** to put on a game of 2048: **3** at once, **4** with Blitz. Each has a score multiplier, together they are multiplied
▸ **Rotate** x1.25 • **Frozen** x1.25 • **Blitz** x1.75 • **Hidden** x2
▸ **Gravity** x2.25 • **Twins** x2.25 • **Swap** x2.5 • **Stone** x2.75
▸ **3 kinds of bombs**: **Time Bomb** x2.25 (10 moves), **Random Bomb** x2.75 (tiles 2 to 64), **True Time Bomb** x3.25 (30 seconds). Too late = gg
▸ A few pairs don't fit because hardly anybody could play them, I'll tell you right on the card`
            },
            {
                Name: '<a:LYG_Arrow:1093051541667196949> Picking and saving games',
                Value: `▸ The setup has 2 steps now: your **saved games** first, then the **mods of a new game**
▸ **10 saved games** at once, one per set of mods. A new game doesn't replace another one anymore
▸ Games on real time use Discord's clock, and it stops while I draw the board
▸ \`/game-2048-top\` has a board for every mod together, with the multipliers. Your old records are all there`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> 80 new stamps',
                Value: `▸ **Game 2048** has its own section in the Stamp Book with 72 stamps. Every mod shows its lowest one (tile 256), getting it shows the higher ones. 17 more are secret, with odd conditions and a hint
▸ \`/quick-math\`: 3 score milestones on every difficulty (5000 at most, Asian 3000), and 2 for climbing from Lunatic or Hard to Asian in one game
▸ Every character of \`/omikuji\` has a stamp (Lazy Gang) with their own face, a "?" until you meet them
▸ The stamp Godspeed is called **Lean** now, whoever has it keeps it`
            },
            {
                Name: '<:imgay:1356678016348197047> The old /how-gay stats are back',
                Value: `▸ I read my own old result messages again and count \`/how-gay-stats\` from the first day, also what was lost or reset
▸ I count slowly after I start, it can take almost an hour. The new numbers show up by themselves
▸ Whoever reached one gets their \`/how-gay\` stamps too
▸ Deleted messages can't be counted, and people who are exempt from checks still aren't`
            },
            {
                Name: '<a:LYG_Clock:1084322030331105370> A clearer /check-cooldown',
                Value: `▸ Commands still **on cooldown** come first, the one that is ready soonest on top
▸ The **ready** ones are sorted by category like in \`/help\`, click a command to use it
▸ It says which commands share one cooldown`
            }
        ]
    }
}

module.exports = (Changelog)
