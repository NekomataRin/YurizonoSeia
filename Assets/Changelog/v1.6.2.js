/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.6.2',
    Color: '#7FD8FF',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.6.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Ở bản nhỏ **\`1.6.2\`**, em viết lại tên vài lệnh cho thống nhất: tên có nhiều từ thì nối bằng dấu \`-\`~`,

    Sections: [
        {
            Name: '<:NoaNoted:1247028261847040050> Lệnh đổi tên',
            Value: `▸ \`/howgay\` → \`/how-gay\`
▸ \`/howgay-stats\` → \`/how-gay-stats\`
▸ \`/howgay-stats-reset\` → \`/how-gay-stats-reset\`
▸ \`/checkalive\` → \`/check-alive\`
▸ \`/coinflip\` → \`/coin-flip\`
▸ \`/shiprate\` → \`/ship-rate\`
-# Chỉ đổi tên thôi, cách dùng và thống kê cũ vẫn y nguyên nhé!`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Option đổi tên',
            Value: `▸ \`/roll\`: \`minlimit\` → \`min-limit\`, \`maxlimit\` → \`max-limit\`
▸ \`/ship-rate\`: \`user1\` → \`user-1\`, \`user2\` → \`user-2\``
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! In the small **\`1.6.2\`** I rewrote a few command names so they all follow one rule: several words are joined with \`-\`~`,
        Sections: [
            {
                Name: '<:NoaNoted:1247028261847040050> Renamed commands',
                Value: `▸ \`/howgay\` → \`/how-gay\`
▸ \`/howgay-stats\` → \`/how-gay-stats\`
▸ \`/howgay-stats-reset\` → \`/how-gay-stats-reset\`
▸ \`/checkalive\` → \`/check-alive\`
▸ \`/coinflip\` → \`/coin-flip\`
▸ \`/shiprate\` → \`/ship-rate\`
-# Only the names changed, everything works like before and the old stats are kept!`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Renamed options',
                Value: `▸ \`/roll\`: \`minlimit\` → \`min-limit\`, \`maxlimit\` → \`max-limit\`
▸ \`/ship-rate\`: \`user1\` → \`user-1\`, \`user2\` → \`user-2\``
            }
        ]
    }
}

module.exports = (Changelog)
