/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.12.2',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.12.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.12.2\`** thêm kênh log cho admin bên All Factor~`,

    Sections: [
        {
            Name: '<:NoaNoted:1247028261847040050> Kênh log ở All Factor',
            Value: `▸ Tin nhắn bị xoá hoặc sửa ở All Factor giờ được em ghi lại trong \`#seia-log\`, giống bên Lazy Gang
▸ Các lệnh \`/ban\`, \`/kick\`, \`/timeout\`, \`/warn\`... cũng được ghi vào đó
▸ Kênh này chỉ admin của server xem được`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.12.2\`** adds a log channel for the admins of All Factor~`,
        Sections: [
            {
                Name: '<:NoaNoted:1247028261847040050> Log channel in All Factor',
                Value: `▸ Messages deleted or edited in All Factor are now logged in \`#seia-log\`, like in Lazy Gang
▸ \`/ban\`, \`/kick\`, \`/timeout\`, \`/warn\`... are logged there too
▸ Only the admins of the server can see that channel`
            }
        ]
    }
}

module.exports = (Changelog)
