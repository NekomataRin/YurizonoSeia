/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.13.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.13.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.13.1\`** chỉnh nhỏ cho mod **Đếm nước** của \`/game-2048\`~`,

    Sections: [
        {
            Name: '<:title_2048:1086287514790268939> Đếm nước: ván cũ cũng theo mốc mới',
            Value: `▸ Ván lưu từ trước bản \`2.13.0\` giờ cũng tính theo số nước mới, và bấm **Undo** cũng tốn thêm 1 nước như ván mới
▸ Ván nào tính theo mốc mới mà chỉ còn **10 nước** trở xuống thì riêng ô đang nhắm được giữ mốc cũ, để Sensei không vừa mở lên đã thua
▸ Những lần Undo đã bấm trước đó thì em không tính thêm`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.13.1\`** is a small change for **Move Limit** in \`/game-2048\`~`,
        Sections: [
            {
                Name: '<:title_2048:1086287514790268939> Move Limit: older games follow the new limits',
                Value: `▸ Games saved before \`2.13.0\` count with the new limits now, and an **Undo** costs a move there too
▸ If that leaves a game with **10 moves** or less, the tile it's on its way to keeps the old limit, so you never open a game that's already lost
▸ Undos you made before that cost nothing more`
            }
        ]
    }
}

module.exports = (Changelog)
