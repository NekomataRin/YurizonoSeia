/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.6.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.6.1**',
    Description: `<:SeiaSip:1244890166116618340> Bản vá nhỏ **\`2.6.1\`**: hai ấn gacha của Mari về đúng số sao~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn',
            Value: `▸ **Thạch Anh Tím** (đủ thẻ 4 sao) là ấn 4 sao, **Hoàng Kim** (đủ thẻ 5 sao) là ấn 5 sao. Trước đó em xếp ngược mất rồi`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> A small fix, **\`2.6.1\`**: two gacha stamps of Mari have the right stars now~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamp Book',
                Value: `▸ **Amethyst** (every 4-star card) has 4 stars, **Solid Gold** (every 5-star card) has 5. I had them the wrong way round`
            }
        ]
    }
}

module.exports = (Changelog)
