/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.9.3',
    Color: '#F2ABF5',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.9.3**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.9.3\`** làm ô chọn người dùng rõ ràng hơn~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Chọn người dùng',
            Value: `▸ Các lệnh về dữ liệu thành viên không nhận bot nữa, em sẽ nhắc Sensei chọn người khác: \`/rank\`, \`/background-owned\`, \`/check-cooldown\`, \`/ship-rate\` và các lệnh quản lý EXP, rank card
▸ Để trống ô người dùng hay chọn chính mình đều như nhau: xem của Sensei
▸ \`/avatar\` và \`/user-info\` vẫn xem được bot`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Menu của /how-gay-stats và /omikuji-stats',
            Value: `▸ Chỉ còn những người đã có thống kê, không có bot, kèm số lần của từng người
▸ Sensei luôn đứng đầu danh sách, đông quá thì có nút lật trang
▸ Người được miễn \`/how-gay\` nằm ở cuối, chọn thử sẽ có bất ngờ~`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.9.3\`** makes picking a user clearer~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Picking a user',
                Value: `▸ Commands about members' data don't take bots anymore, I'll ask you to pick someone else: \`/rank\`, \`/background-owned\`, \`/check-cooldown\`, \`/ship-rate\` and the staff commands for EXP and rank cards
▸ Leaving the user empty or picking yourself is the same: you see your own
▸ \`/avatar\` and \`/user-info\` still work on bots`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Menu of /how-gay-stats and /omikuji-stats',
                Value: `▸ It only lists people who have stats, no bots, with how many each of them has
▸ You're always at the top, and long lists have page buttons
▸ People exempt from \`/how-gay\` are at the end, pick one for a surprise~`
            }
        ]
    }
}

module.exports = (Changelog)
