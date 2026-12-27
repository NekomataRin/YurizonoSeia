/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.14.2',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.14.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.14.2\`** gọn gàng hơn một chút~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> `/avatar` kèm banner',
            Value: `▸ Avatar và banner giờ nằm chung một khung, không tách thành 2 tin nữa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.14.2\`** is a bit tidier~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> `/avatar` with the banner',
                Value: `▸ The avatar and the banner share one box now, not two messages`
            }
        ]
    }
}

module.exports = (Changelog)
