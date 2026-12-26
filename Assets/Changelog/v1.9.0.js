/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.9.0',
    Color: '#F2ABF5',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.9.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Giờ Sensei xem được rank card của mình ở mọi server cùng một lúc rồi nhé~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /background-owned scope:[Global]',
            Value: `▸ Xem mọi rank card đã nhận, chia thành card có ở server này và card chỉ có ở server khác
▸ Hiện luôn card đang dùng trên ảnh toàn cầu của \`/rank\` và \`/leaderboard\`, kèm hình
▸ Không chọn \`scope\` thì vẫn xem card ở server này như trước`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! You can now see your rank cards of every server at once~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /background-owned scope:[Global]',
                Value: `▸ Every rank card you obtained, split into cards you have on this server and cards you only have on other servers
▸ It also shows the card used by the global pictures of \`/rank\` and \`/leaderboard\`, with its art
▸ Without \`scope\` you still see the cards of this server, like before`
            }
        ]
    }
}

module.exports = (Changelog)
