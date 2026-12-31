/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.12.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.12.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.12.0\`** có mod **Đếm nước** cho \`/game-2048\`, và bảng xem mod nào ghép được với mod nào~`,

    Sections: [
        {
            Name: '<:title_2048:1086287514790268939> /game-2048: Đếm nước (x3)',
            Value: `▸ Từ **ô 256** trở lên, ô nào cũng phải ra kịp trong số nước tối thiểu + 10%: **256** trong 130 nước, **512** trong 259, **1024** trong 517, **2048** trong 1033
▸ Hết lượt mà chưa ra ô đó là thua. Nước đã **Undo** vẫn tính, nên đi đâu nhớ nghĩ trước nhé
▸ Không ghép được với Song sinh
▸ 3 ấn mới: **Tiết Kiệm**, **Thần Cơ Diệu Toán** và một ấn ẩn`
        },
        {
            Name: '<:momoishock:1230898036205682778> Loạn phím đi được với mọi mod',
            Value: `▸ Mod này chỉ tráo 4 nút mũi tên chứ không đụng tới bàn cờ, nên giờ ghép với mod nào cũng được, kể cả bom. Khó thì Sensei ráng chịu nha`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> /minigames: mod nào đi với mod nào',
            Value: `▸ Xem \`/minigames\` là có luôn bảng ghép mod của **Game 2048** và **Quick Math**: sáng là ghép được, gạch đỏ là không`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.12.0\`** brings **Move Limit** for \`/game-2048\`, and a chart of which mods go together~`,
        Sections: [
            {
                Name: '<:title_2048:1086287514790268939> /game-2048: Move Limit (x3)',
                Value: `▸ From **tile 256** on, every tile has to come within the fewest moves possible + 10%: **256** within 130 moves, **512** within 259, **1024** within 517, **2048** within 1033
▸ Out of moves without that tile = game over. Moves you **undo** count too, so think before you slide
▸ Not with Twins
▸ 3 new stamps: **Thrifty**, **Master Strategist** and a secret one`
            },
            {
                Name: '<:momoishock:1230898036205682778> Crossed Wires goes with every mod',
                Value: `▸ It only mixes up the 4 arrow buttons and never touches the board, so now it fits with everything, bombs too. Too hard? You asked for it, Sensei`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> /minigames: which mods go together',
                Value: `▸ \`/minigames\` now has a chart for **Game 2048** and **Quick Math**: bright = they fit, red cross = they don't`
            }
        ]
    }
}

module.exports = (Changelog)
