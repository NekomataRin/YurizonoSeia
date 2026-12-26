/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.6.1',
    Color: '#FFD84A',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.6.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.6.1\`** làm bảng xếp hạng toàn cầu gọn hơn~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /leaderboard toàn cầu',
            Value: `▸ Mỗi hàng chỉ còn username và title rank card, không hiện chi tiết EXP từng server nữa
▸ Tên và avatar lấy từ tài khoản Discord, không lấy nickname / avatar riêng của server`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.6.1\`** tidies up the global leaderboard~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Global /leaderboard',
                Value: `▸ Each row only shows the username and the rank card title, no more EXP details of each server
▸ The name and avatar are the ones of the Discord account, not the server's nickname / avatar`
            }
        ]
    }
}

module.exports = (Changelog)
