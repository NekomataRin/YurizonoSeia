/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.13.2',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.13.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.13.2\`** dành cho ai cày level cao~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Ô level của `/rank`',
            Value: `▸ Từ level 100 trở lên, số không còn đè lên viền của ô lục giác và luôn nằm ngay giữa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.13.2\`** is for the high level grinders~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> The level badge of `/rank`',
                Value: `▸ From level 100 on, the number doesn't touch the border of the hexagon anymore and stays right in the middle`
            }
        ]
    }
}

module.exports = (Changelog)
