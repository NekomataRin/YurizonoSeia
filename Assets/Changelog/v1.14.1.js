/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.14.1',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.14.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.14.1\`** cho dễ nhìn hơn thôi~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> Chi tiết của `/how-gay-stats`',
            Value: `▸ Tách thành 2 ảnh: 4 biểu đồ ở trên, case đặc biệt ở dưới, bấm vào ảnh nào thì xem to ảnh đó`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.14.1\`** only makes things easier to read~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> Details of `/how-gay-stats`',
                Value: `▸ Two pictures now: the 4 charts, then the special cases, open the one you want to see bigger`
            }
        ]
    }
}

module.exports = (Changelog)
