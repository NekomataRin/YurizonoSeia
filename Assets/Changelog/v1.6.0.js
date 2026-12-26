/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.6.0',
    Color: '#FFD84A',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.6.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`1.6.0\`** có thêm **EXP toàn cầu**: Sensei chat ở server nào em cũng tính chung vào một chỗ~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> EXP toàn cầu',
            Value: `▸ Xem bằng \`/leaderboard\` với \`scope: [Global]\`. Không chọn gì thì vẫn là bảng của server như cũ
▸ Đây là EXP riêng, tách khỏi EXP của từng server: chat ở server nào có EXP cũng được cộng, và không mất khi một server reset bảng
▸ Level toàn cầu có công thức riêng, khó lên hơn level server
▸ Mọi người bắt đầu từ tổng EXP đang có ở các server, nên không ai phải cày lại từ đầu cả`
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Mod / Owner',
            Value: `▸ \`/leaderboard-reset\` và \`/exp-set\` có thêm \`scope\` để chỉnh riêng EXP toàn cầu. Reset toàn cầu chỉ chủ bot dùng được, và có lưu backup trước khi xoá
▸ \`/data-transfer\` chuyển luôn phần EXP toàn cầu kiếm được ở server đó`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Sửa nhỏ',
            Value: `▸ EXP từ 7 chữ số trở lên hiện đẹp hơn trong ảnh \`/leaderboard\``
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! **\`1.6.0\`** brings the **global EXP**: whichever server you chat on, I count it all in one place~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Global EXP',
                Value: `▸ See it with \`/leaderboard\` and \`scope: [Global]\`. Without a scope it's still the server's board
▸ It's its own EXP, apart from the EXP of each server: chatting on any server that gives EXP adds to it, and it stays when a server resets its board
▸ Global levels have their own formula, they are harder to reach than server levels
▸ Everyone starts with the EXP they already have on the servers, nobody has to start over`
            },
            {
                Name: '<:NoaNoted:1247028261847040050> Mods / Owners',
                Value: `▸ \`/leaderboard-reset\` and \`/exp-set\` have a \`scope\` for the global EXP. The global reset is for bot owners only, a backup is saved first
▸ \`/data-transfer\` also moves the global EXP earned on that server`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Small fix',
                Value: `▸ EXP with 7 digits or more looks better in the \`/leaderboard\` picture`
            }
        ]
    }
}

module.exports = (Changelog)
