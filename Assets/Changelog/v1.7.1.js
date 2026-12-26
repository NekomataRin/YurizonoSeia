/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.7.1',
    Color: '#FF7A14',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.7.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.7.1\`** cho top 3 bộ màu mới, và \`/quick-math-top\` không còn đồng hạng nữa~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Top 3 có màu gradient',
            Value: `▸ Theo màu độ hiếm của Arknights: Endfield:
> **#1** cam đỏ như 6 sao • **#2** vàng như 5 sao • **#3** tím như 4 sao
▸ Số hạng trong \`/rank\` và \`/leaderboard\`, cả khung, avatar và điểm của top 3 trong \`/leaderboard\` và \`/quick-math\` nhiều người chơi đều dùng màu này
▸ Từ #4 trở đi vẫn là màu bậc của osu!`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> /quick-math-top - Không còn đồng hạng',
            Value: `▸ Cùng điểm thì ai đạt được trước sẽ xếp trên, giống bảng xếp hạng EXP`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.7.1\`** gives the top 3 new colors, and \`/quick-math-top\` has no more shared ranks~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Gradient colors for the top 3',
                Value: `▸ They follow the rarity colors of Arknights: Endfield:
> **#1** orange red like 6 stars • **#2** gold like 5 stars • **#3** purple like 4 stars
▸ Used by the rank number of \`/rank\` and \`/leaderboard\`, and by the frame, avatar and score of the top 3 on \`/leaderboard\` and multiplayer \`/quick-math\`
▸ From #4 on, the ranks keep osu!'s tier colors`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> /quick-math-top - No more shared ranks',
                Value: `▸ With the same score, whoever reached it first ranks higher, like the EXP leaderboard`
            }
        ]
    }
}

module.exports = (Changelog)
