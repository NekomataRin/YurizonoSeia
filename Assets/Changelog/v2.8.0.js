/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.8.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.8.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.8.0\`**: \`/quick-math\` có **mod**, và dùng lệnh của **Iochi Mari** có ấn mới là em báo liền~`,

    Sections: [
        {
            Name: '<:MomoiNi:1260866228671479849> /quick-math có mod rồi!',
            Value: `▸ Chơi đơn chọn được tới **4 mod**, hệ số nhân với nhau: **Tìm X**, **Nối Tiếp**, **Ẩn**, **Sát Nút**, **Blitz**, **Hardcore**
▸ **Nối Tiếp**: câu sau tính tiếp từ đáp án câu trước. **Sát Nút**: đáp án sai nằm sát đáp án đúng, nhẩm áng chừng là hỏng
▸ Giờ chọn xong độ khó với mod thì bấm **Bắt đầu** mới vào ván
▸ Mỗi bộ mod có kỷ lục riêng, \`/quick-math-top\` lọc được theo mod. Điểm cũ vẫn giữ nguyên
▸ Luật từng mod xem ở \`/minigames\` nhé`
        },
        {
            Name: '<:Mari_Pray:1269896593554018314> Ấn mới ngay sau lệnh của Mari',
            Value: `▸ Quay \`/song-gacha\` hay chơi xong \`/song-guess\` mà có ấn, em nhắn một dòng kèm nút ngay tại kênh đó
▸ Bấm nút thì ấn mới hiện ra, và **chỉ mình Sensei thấy** thôi
▸ Chưa kịp bấm cũng không sao: 3 phút sau em dọn dòng đó đi, rồi báo lại ở lệnh kế tiếp của em
▸ Cần Mari từ bản \`2.14.0\` trở lên`
        },
        {
            Name: '<:title_2048:1086287514790268939> /game-2048',
            Value: `▸ Bảng chọn mod: kỷ lục dài đi cùng hệ số dài không còn bị cắt mất số nữa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.8.0\`**: \`/quick-math\` has **mods**, and when a command of **Iochi Mari** gets you a stamp, I tell you right away~`,
        Sections: [
            {
                Name: '<:MomoiNi:1260866228671479849> /quick-math has mods!',
                Value: `▸ Single player takes up to **4 mods**, their multipliers are multiplied: **Find X**, **Linked List**, **Hidden**, **Close Call**, **Blitz**, **Hardcore**
▸ **Linked List**: every question goes on from the last answer. **Close Call**: the wrong answers are right next to the right one, estimating won't do
▸ Pick the difficulty and the mods, then press **Start**
▸ Every set of mods has its own best score, \`/quick-math-top\` can be filtered by mod. Old scores are kept
▸ The rules of each one are in \`/minigames\``
            },
            {
                Name: '<:Mari_Pray:1269896593554018314> New stamps right after a command of Mari',
                Value: `▸ When \`/song-gacha\` or a game of \`/song-guess\` gets you a stamp, I leave a line with a button in that channel
▸ Press it and the stamps show up, **only for you**
▸ Too late to press? After 3 minutes I clean the line up and tell you with your next command of mine
▸ Needs Mari \`2.14.0\` or newer`
            },
            {
                Name: '<:title_2048:1086287514790268939> /game-2048',
                Value: `▸ Mod select: a long best score next to a long multiplier isn't cut off anymore`
            }
        ]
    }
}

module.exports = (Changelog)
