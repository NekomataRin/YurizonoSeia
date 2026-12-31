/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.6.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.6.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.6.0\`** kể chuyện **LazyTale**, làm bom của \`/game-2048\` khó hơn, thêm đáp án cho \`/quick-math\`, và xếp lại chức vụ, tu vi của Sổ Ấn~`,

    Sections: [
        {
            Name: '<:NoaNoted:1247028261847040050> /lore: thế giới LazyTale',
            Value: `▸ Tóm tắt mọi thứ phía sau \`/omikuji\`: bản đồ, **7 vùng đất**, **5 con đường**, **9 nhân vật**, cốt truyện với hai kết cục
▸ Chọn phần muốn đọc bằng menu, lật trang bằng nút
▸ Nhân vật nào Sensei chưa gặp trong \`/omikuji\` thì em kể chuyện thôi, còn chân dung em giấu
▸ Chỉ có ở Lazy Gang, vì đây là lore của Lazy Gang mà`
        },
        {
            Name: '<:MomoiNi:1260866228671479849> /quick-math: 4, 6 hoặc 8 đáp án',
            Value: `▸ Càng khó càng nhiều đáp án: Easy và Normal \`4\`, Hard tới Extra \`6\`, Phantasm và Asian \`8\`
▸ Vẫn chỉ có **một đáp án đúng**, và vẫn không có mẹo nào để đoán đâu nhé`
        },
        {
            Name: '<:momoishock:1230898036205682778> /game-2048: bom khó hơn hẳn',
            Value: `▸ **Bom đôi** (Double Trouble, trước là Bom hẹn giờ): **2 quả** một lượt, rơi vào ô bất kỳ từ 2 tới 64, hệ số x3.25
▸ **Bom hẹn giờ** (trước là Bom giờ thật): còn **20 giây** thay vì 30, hệ số x3.75
▸ **Bom ngẫu nhiên**: **15 nước** một quả thay vì 30, hệ số x3
▸ Ván càng dài, bom ra **càng dày**
▸ Sửa lỗi có **Băng giá** thì đôi khi tới lượt mà bom không rơi. Gỡ được quả nào thì em đếm luôn cho Sensei thấy
▸ Ván đang lưu, điểm và ấn cũ vẫn còn. Ấn **Chuyên Gia Gỡ Bom** cần 50 quả thay vì 100`
        },
        {
            Name: '<a:LYG_Planet:1084085941821513789> Chức vụ ở server, tu vi toàn cầu',
            Value: `▸ Mỗi server là một tông môn, nên level server là **chức vụ**: từ **Tạp Dịch** quét lá tới **Lão Tổ**
▸ Level toàn cầu là **tu vi**: từ **Luyện Khí** tới **Phi Thăng**. Một người chỉ có một tu vi, đi server nào cũng mang theo
▸ Tin lên level hiện cả hai, và lúc đột phá cảnh giới thì em báo liền`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Số sao của Sổ Ấn',
            Value: `▸ Sao giờ chia theo **hình chuông**: ít ấn 1 sao và 6 sao, nhiều nhất là 3 và 4 sao
▸ Có tới **11 ấn 6 sao**, nhóm nào cũng có ít nhất một ấn đỉnh để Sensei nhắm tới
▸ Chỉ đổi số sao, ấn đã có và điều kiện thì vẫn vậy`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.6.0\`** tells the story of **LazyTale**, makes the bombs of \`/game-2048\` harder, gives \`/quick-math\` more answers, and puts the positions and the cultivation of the Stamp Book where they belong~`,
        Sections: [
            {
                Name: '<:NoaNoted:1247028261847040050> /lore: the world of LazyTale',
                Value: `▸ Everything behind \`/omikuji\` in short: the map, the **7 regions**, the **5 roads**, **9 characters**, and the story with its two endings
▸ Pick a section with the menu, turn the pages with the buttons
▸ Characters you haven't met in \`/omikuji\` keep their portrait hidden, their story is there
▸ Only on Lazy Gang, because it's the lore of Lazy Gang`
            },
            {
                Name: '<:MomoiNi:1260866228671479849> /quick-math: 4, 6 or 8 answers',
                Value: `▸ The harder, the more answers: Easy and Normal \`4\`, Hard to Extra \`6\`, Phantasm and Asian \`8\`
▸ Still only **one of them is right**, and there is still no trick to guess it`
            },
            {
                Name: '<:momoishock:1230898036205682778> /game-2048: the bombs mean it now',
                Value: `▸ **Double Trouble** (was Time Bomb): **2 bombs** at once on any tile from 2 to 64, x3.25
▸ **Time Bomb** (was True Time Bomb): **20 seconds** instead of 30, x3.75
▸ **Random Bomb**: one every **15 moves** instead of 30, x3
▸ The longer a game lasts, the **more often** they come
▸ Fixed: with **Frozen** a bomb sometimes didn't land when it was due. Defused bombs are counted on the screen now
▸ Saved games, scores and stamps are kept. **Bomb Squad** takes 50 bombs instead of 100`
            },
            {
                Name: '<a:LYG_Planet:1084085941821513789> Position on the server, cultivation everywhere',
                Value: `▸ Every server is a sect, so the server level is your **position**: from the **Errand Runner** to **The Ancestor**
▸ The global level is your **cultivation**: from **Qi Refining** to **Ascension**. You only have one, and it goes with you everywhere
▸ Level up messages show both, and I tell everybody when you break through to a new realm`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Stars of the Stamp Book',
                Value: `▸ The stars follow a **bell** now: few stamps with 1 or 6 stars, most of them with 3 and 4
▸ There are **11 stamps with 6 stars**, and every section has at least one to aim for
▸ Only the stars changed: your stamps and what they take are the same`
            }
        ]
    }
}

module.exports = (Changelog)
