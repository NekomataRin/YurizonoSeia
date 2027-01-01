/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.15.3',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.15.3**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.15.3\`** nhỏ xíu thôi~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> Sổ ấn',
            Value: `▸ Có thêm **một ấn bí mật** mới. Là ấn gì thì em không nói đâu nha`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.15.3\`** is a tiny one~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> Stamp Book',
                Value: `▸ There is **one more secret stamp**. Which one? My lips are sealed`
            }
        ]
    }
}

module.exports = (Changelog)
