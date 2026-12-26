/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.12.1',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.12.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.12.1\`** đổi mã lỗi thành mã chuẩn, ai cũng tra được~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Mã lỗi dễ hiểu hơn',
            Value: `▸ Dòng báo lỗi giờ dùng đúng mã của Discord, ví dụ \`50013\` là thiếu quyền, thay cho mã em tự đặt
▸ Lỗi từ nút bấm trong tin nhắn ẩn cũng được ẩn theo`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.12.1\`** uses standard error codes that anyone can look up~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Error codes that make sense',
                Value: `▸ The error line shows Discord's own code, like \`50013\` for a missing permission, instead of one I made up
▸ Errors of a button in a hidden message are hidden too`
            }
        ]
    }
}

module.exports = (Changelog)
