/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.2.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.2.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.2.0\`** có quà chào mừng \`/omikuji\` mới, và \`/game-2048\` được làm lại từ bàn cờ tới nút bấm~`,

    Sections: [
        {
            Name: '<:LYG_Omikuji:1084322622491344937> 20 quẻ chào mừng (Lazy Gang)',
            Value: `▸ Mỗi Sensei được mở **20 quẻ** miễn phí, **một lần duy nhất**. Dùng \`/omikuji\` là thấy nút mở quà, kể cả khi quẻ hôm nay đã rút rồi
▸ Tỉ lệ y như quẻ mỗi ngày, có cả thẻ nhân vật. Tất cả được tính vào \`/omikuji-stats\` và Sổ Ấn
▸ Không có hạn chót: ai vào server sau này cũng có phần`
        },
        {
            Name: '<:title_2048:1086287514790268939> /game-2048 làm lại',
            Value: `▸ Bàn cờ giờ là **ảnh**: thấy rõ ô mới, ô vừa gộp, 2 ô vừa đổi chỗ, kèm điểm, kỷ lục, và còn mấy nước nữa thì bàn cờ ẩn / hiện / đổi chỗ
▸ **Bảng thiết lập** mới: chọn chế độ, xem kỷ lục và ván đang lưu trước khi chơi
▸ Nút X cũ thật ra là nút lưu, nên giờ có 2 nút rõ ràng: **Lưu, chơi sau** và **Kết thúc ván** (bấm hai lần mới kết thúc)
▸ Mở ván mới khi đang có ván lưu thì em hỏi lại, không âm thầm ghi đè nữa
▸ Bấm nhanh không còn bị nghẽn, nước nào cũng được tính`
        },
        {
            Name: '<:hoshinooops:1230898513186000996> Sửa lỗi 2048',
            Value: `▸ Undo ở chế độ **Hidden** / **Swap** / **Anomaly** giờ hiện lại đúng những ô Sensei đã thấy trước nước đó
▸ Một Sensei không còn mở được 2 bảng của cùng một ván`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> 5 ấn mới',
            Value: `▸ Mốc **ô 1024** cho cả 4 chế độ 2048: **Dung Hợp**, **Tuệ Nhãn**, **Ứng Biến**, **Kỳ Tích**
▸ **Bát Quái**: ô 1024 ở đủ cả 4 chế độ
▸ Ấn "Khi Sensei Thấy Nó" chỉ tính khi ván 2048 đã xong hẳn, lưu giữa chừng thì chưa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! **\`2.2.0\`** brings a gift for the new \`/omikuji\`, and \`/game-2048\` redone from the board to the buttons~`,
        Sections: [
            {
                Name: '<:LYG_Omikuji:1084322622491344937> 20 welcome slips (Lazy Gang)',
                Value: `▸ Every Sensei can open **20 slips** for free, **only once**. Use \`/omikuji\` and press the button, also when you already drew today's slip
▸ The same chances as the daily slip, character cards too. They all count in \`/omikuji-stats\` and for the Stamp Book
▸ No end date: whoever joins later gets them as well`
            },
            {
                Name: '<:title_2048:1086287514790268939> /game-2048 redone',
                Value: `▸ The board is a **picture** now: new, merged and swapped tiles stand out, with your score, best score, and how many moves until the board hides / comes back / swaps
▸ A new **setup card**: pick a mode, see your best scores and your saved game before you play
▸ The old X button really was a save button, so there are 2 clear ones: **Save for later** and **End the game** (press it twice)
▸ Starting a new game over a saved one asks first, nothing is overwritten silently
▸ Fast clicking doesn't get stuck anymore, every move counts`
            },
            {
                Name: '<:hoshinooops:1230898513186000996> 2048 fixes',
                Value: `▸ Undo in **Hidden** / **Swap** / **Anomaly** shows exactly the tiles you saw before that move
▸ You can't open the same game twice anymore`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> 5 new stamps',
                Value: `▸ **Tile 1024** in each of the 4 modes of 2048: **Fusion**, **Eye of Wisdom**, **Quick to Adapt**, **Miracle**
▸ **Eight Trigrams**: tile 1024 in all 4 modes
▸ "When You See It" only counts for a 2048 game that is really over, not for a saved one`
            }
        ]
    }
}

module.exports = (Changelog)
