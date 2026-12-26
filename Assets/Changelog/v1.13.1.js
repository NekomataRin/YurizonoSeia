/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.13.1',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.13.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.13.1\`** chỉnh vài chỗ thôi~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Chỉnh nhỏ',
            Value: `▸ Dòng chữ dưới tin nhắn của em giờ ghi đúng là \`LYG Code V3\`, vì code đã được viết lại rồi
▸ \`/announcement\`: dán emoji của server mà em không ở thì em báo cho người đăng biết`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.13.1\`** only touches up a few things~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Small touches',
                Value: `▸ The line under my messages now says \`LYG Code V3\`, since the code was rewritten
▸ \`/announcement\`: I tell whoever posts it when a pasted emoji is from a server I'm not in`
            }
        ]
    }
}

module.exports = (Changelog)
