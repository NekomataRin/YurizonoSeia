/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.14.3',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.14.3**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.14.3\`** dành cho ai dùng Discord trên máy tính~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> Chi tiết của `/how-gay-stats`',
            Value: `▸ Hai ảnh giờ bằng nhau trên cả máy tính lẫn điện thoại
▸ Ảnh trên là 100 lần gần nhất, ảnh dưới là toàn bộ kèm case đặc biệt`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.14.3\`** is for those using Discord on a computer~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> Details of `/how-gay-stats`',
                Value: `▸ Both pictures have the same size now, on a computer and on a phone
▸ The first one is the last 100 checks, the second one all time with the special cases`
            }
        ]
    }
}

module.exports = (Changelog)
