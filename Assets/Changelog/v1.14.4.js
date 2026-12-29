/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.14.4',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.14.4**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.14.4\`** để gửi vài lời cảm ơn~`,

    Sections: [
        {
            Name: '<:KikyouLove:1415972689822093383> Special Thanks',
            Value: `▸ Trang Credits của \`/help\` có thêm <@912514337602666526>, người góp ý tưởng và art style năm 2024 cho các nhân vật của \`/omikuji\``
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Lore LazyTale',
            Value: `▸ Credits có mục mới cho những người cùng dựng lore: <@892054339072438303> (tác giả **Kinomiya Youko**) và <@1185196954561560616> (tác giả **Nakao Mitsuo**)`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.14.4\`** is here to say thank you~`,
        Sections: [
            {
                Name: '<:KikyouLove:1415972689822093383> Special Thanks',
                Value: `▸ The Credits page of \`/help\` now has <@912514337602666526>, for the ideas and the art style reference of 2024 behind the characters of \`/omikuji\``
            },
            {
                Name: '<:NoaNoted:1247028261847040050> Lore LazyTale',
                Value: `▸ Credits have a new part for the people who built the lore: <@892054339072438303> (author of **Kinomiya Youko**) and <@1185196954561560616> (author of **Nakao Mitsuo**)`
            }
        ]
    }
}

module.exports = (Changelog)
