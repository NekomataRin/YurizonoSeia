/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.4.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.4.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.4.0\`** đổi \`/quick-math\` chơi đơn thành trắc nghiệm, và sửa hết mấy cái nút hay "tương tác không thành công"~`,

    Sections: [
        {
            Name: '<:MomoiNi:1260866228671479849> /quick-math: chơi đơn là trắc nghiệm',
            Value: `▸ **Chơi Đơn**: bấm nút chọn đáp án, **chỉ một đáp án đúng**. Easy → Lunatic có \`4\` đáp án, từ Extra trở lên \`6\` đáp án
▸ Cả ván có **3 mạng**: sai hoặc hết giờ thì mất 1, qua mỗi level (20 câu) được hồi 1
▸ Cả ván nằm gọn trong **một tin nhắn**, không trôi kênh nữa
▸ **Nhiều Người** vẫn gõ đáp án như cũ. Trả lời thật nhanh lúc mạng chậm cũng không bị lọt nữa`
        },
        {
            Name: '<:title_2048:1086287514790268939> /game-2048',
            Value: `▸ Bấm nút là em nhận **ngay**, vẽ bàn cờ sau. Mạng chậm thì ảnh ra trễ chứ nút không hỏng nữa
▸ **Bom hẹn giờ** dày gấp đôi: cứ \`5\` nước một quả, hệ số \`x2.5\`. Không ghép với Đá tảng được nữa
▸ **Bàn cờ ẩn + Đổi chỗ**: lúc ẩn, 2 ô đổi chỗ chỉ hiện **vị trí** chứ không hiện số
▸ Em bị tắt giữa ván thì ván vẫn được lưu, mở lệnh rồi bấm **Chơi tiếp**. Bấm nhanh **Kết thúc ván** hai lần cũng không mất ván`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn',
            Value: `▸ Menu chỉ còn chọn nhóm, trong nhóm thì lật trang bằng nút. \`/help\` cũng vậy
▸ Ấn ẩn của từng mod mở **từng nấc một**: có 256 thì thấy 1024, có 1024 mới thấy 2048
▸ **Số sao được chấm lại** theo độ khó thật: 5 sao chỉ còn 4 ấn, 6 sao đúng 1 ấn
▸ **Tứ Tượng** / **Bát Quái** = ô 256 với 4 mod / ô 1024 với 8 mod khác nhau, ghép kiểu nào cũng tính
▸ **Chớp Nhoáng** giờ là 3 câu đúng liền, mỗi câu dưới 2 giây. Ấn đã có thì vẫn còn`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.4.0\`** turns the single player \`/quick-math\` into multiple choice and fixes the buttons that said "This interaction failed"~`,
        Sections: [
            {
                Name: '<:MomoiNi:1260866228671479849> /quick-math: single player is multiple choice',
                Value: `▸ **Single Player**: press the answer, **only one is right**. \`4\` choices from Easy to Lunatic, \`6\` from Extra on
▸ **3 lives** for the whole game: a wrong answer or none in time costs one, each level (20 questions) gives one back
▸ The whole game stays on **one message**, no more flooded channel
▸ **Multiplayer** is still typed. A very quick answer on a slow connection isn't lost anymore`
            },
            {
                Name: '<:title_2048:1086287514790268939> /game-2048',
                Value: `▸ I answer a button **right away** and draw the board after that. On a slow connection the picture comes later, but the button works
▸ **Time Bomb** twice as often: one every \`5\` moves, \`x2.5\`. It doesn't fit with Stone anymore
▸ **Hidden + Swap**: while the board is hidden, 2 swapped tiles only show **where** they are, not their numbers
▸ If I'm closed in the middle of a game it's saved: use the command and press **Go on**. Pressing **End the game** twice in a hurry doesn't end it anymore`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamp Book',
                Value: `▸ The menu only picks the section, buttons turn its pages. \`/help\` works the same way
▸ The hidden stamps of a mod open **one step at a time**: 256 shows 1024, and only 1024 shows 2048
▸ **New stars** by how hard a stamp really is: only 4 stamps have 5 stars, and just one has 6
▸ **Four Symbols** / **Eight Trigrams** = tile 256 with 4 / tile 1024 with 8 different mods, in any combination
▸ **In a Flash** is now 3 right answers in a row, under 2 seconds each. Stamps you have stay yours`
            }
        ]
    }
}

module.exports = (Changelog)
