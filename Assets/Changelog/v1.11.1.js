/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.11.1',
    Color: '#B3FFF6',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.11.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.11.1\`** chỉ dọn dẹp bên trong, Sensei không thấy gì khác đâu~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Nhật ký của bot',
            Value: `▸ Em không còn báo nhầm là mất kết nối database mỗi lần khởi động lại`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.11.1\`** only cleans up behind the scenes, you won't notice anything~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> The bot\'s log',
                Value: `▸ I don't say I lost the database by mistake anymore every time I restart`
            }
        ]
    }
}

module.exports = (Changelog)
