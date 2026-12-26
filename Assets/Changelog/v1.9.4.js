/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.9.4',
    Color: '#F2ABF5',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.9.4**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.9.4\`** sửa lỗi tìm phiên bản trong \`/changelog\`~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /changelog - Ô version',
            Value: `▸ Gõ \`v1.9.2\` giờ đã tìm ra, trước đây phải bỏ chữ \`v\` mới được
▸ Gõ tắt \`1.9\` thì em mở bản \`1.9.x\` mới nhất`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.9.4\`** fixes the version search of \`/changelog\`~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /changelog - The version option',
                Value: `▸ Typing \`v1.9.2\` works now, it only did without the \`v\` before
▸ A short \`1.9\` opens the newest \`1.9.x\``
            }
        ]
    }
}

module.exports = (Changelog)
