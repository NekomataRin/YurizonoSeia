/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.9.2',
    Color: '#F5D58A',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.9.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.9.2\`** ghi lại tên người đã vẽ bức tranh xinh xắn bên dưới~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /changelog - Ghi nguồn tranh',
            Value: `▸ Mọi changelog giờ đều ghi tên hoạ sĩ kèm link tranh gốc, kể cả các bản cũ`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.9.2\`** credits the artist of the lovely picture below~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /changelog - Artwork credit',
                Value: `▸ Every changelog now shows the artist with a link to the original picture, older versions too`
            }
        ]
    }
}

module.exports = (Changelog)
