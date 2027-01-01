/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.13.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.13.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.13.0\`** chỉnh lại điểm của các mod và hai mod của \`/game-2048\`~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Hệ số mod kiểu osu!',
            Value: `▸ Hệ số của mod giờ nhỏ thôi, như trong osu!: **Ẩn** x1.06, **Hardcore** x1.12, khó nhất là **Bom hẹn giờ** x1.16. Áp dụng cho cả \`/game-2048\` lẫn \`/quick-math\`
▸ Hệ số theo độ khó của \`/quick-math\` vẫn như cũ
▸ Điểm cũ tự tính lại theo hệ số mới, nên thứ hạng trên bảng có thể thay đổi`
        },
        {
            Name: '<:title_2048:1086287514790268939> Loạn phím: nút đổi chỗ thật',
            Value: `▸ Cứ **10 nước** thì 4 mũi tên đổi chỗ cho nhau. Nút chỉ hướng nào thì đi đúng hướng đó, không còn nói dối nữa
▸ Vẫn luôn đủ 4 hướng, nhưng bấm theo thói quen là toi nhé`
        },
        {
            Name: '<:title_2048:1086287514790268939> Đếm nước: càng về sau càng gắt',
            Value: `▸ **256** trong 130 nước, **512** trong 249, **1024** trong 489, **2048** trong 967, **4096** trong 1915
▸ Bấm **Undo** cũng tốn thêm 1 nước, còn đúng 1 nước thì Undo bị khoá
▸ Ván đang lưu từ trước thì giữ nguyên luật cũ`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Sổ ấn',
            Value: `▸ **Liều Ăn Nhiều** giờ cần hệ số từ **x1.20** (trước là x10)
▸ **Vô Chiêu Thắng Hữu Chiêu** còn 3 sao, vì Loạn phím đã dễ thở hơn`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.13.0\`** reworks the scores of the mods and two mods of \`/game-2048\`~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Mod multipliers like in osu!',
                Value: `▸ The multipliers of the mods are small now, like in osu!: **Hidden** x1.06, **Hardcore** x1.12, and **Time Bomb**, the hardest, x1.16. For both \`/game-2048\` and \`/quick-math\`
▸ The multipliers of the difficulties in \`/quick-math\` stay the same
▸ Older scores follow the new multipliers by themselves, so places on the leaderboards may change`
            },
            {
                Name: '<:title_2048:1086287514790268939> Crossed Wires: the buttons really move',
                Value: `▸ Every **10 moves** the 4 arrows trade places. A button always goes where it points, no more lies
▸ All 4 directions are always there, but your muscle memory won't save you`
            },
            {
                Name: '<:title_2048:1086287514790268939> Move Limit: tighter with every tile',
                Value: `▸ **256** within 130 moves, **512** within 249, **1024** within 489, **2048** within 967, **4096** within 1915
▸ An **Undo** costs a move too, and is locked when only one is left
▸ Games you saved before keep their old rules`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> Stamp Book',
                Value: `▸ **High Stakes** needs a multiplier of **x1.20** now (x10 before)
▸ **The Technique of No Technique** has 3 stars, Crossed Wires got easier`
            }
        ]
    }
}

module.exports = (Changelog)
