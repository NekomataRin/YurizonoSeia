/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.14.0',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.14.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`1.14.0\`** làm lại bảng thống kê độ gay, thêm hệ số nhân cho event EXP~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> `/how-gay-stats` mới',
            Value: `▸ Thống kê của từng người giờ đẹp như của server: tỉ lệ từng bậc, độ may mắn và các case đặc biệt đã tìm ra
▸ Nút **Chi tiết**: 4 biểu đồ check đơn / trung bình, thêm bảng case đặc biệt
▸ Các bậc có tên hẳn hoi, từ \`Giga Chad\` tới \`MAX GAY\``
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Event EXP nhân mấy lần cũng được',
            Value: `▸ Mỗi event giờ có hệ số riêng, từ x2 tới x5 EXP cho mỗi tin nhắn`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Sửa lỗi',
            Value: `▸ \`/how-gay-stats\` hiện lại được ảnh, mấy bản gần đây chỉ còn mỗi chữ
▸ Dòng báo lỗi theo đúng ngôn ngữ Sensei chọn ở \`/setup-language\``
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! **\`1.14.0\`** redoes the gayness stats and adds a multiplier to EXP events~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> New `/how-gay-stats`',
                Value: `▸ The stats of a user look like the server's now: rate of every range, luck, and the special cases they found
▸ **Details** button: 4 charts of the single / average checks, plus a table of the special cases
▸ The ranges have real names, from \`Giga Chad\` to \`MAX GAY\``
            },
            {
                Name: '<:NoaNoted:1247028261847040050> EXP events with a multiplier',
                Value: `▸ Every event has its own now, from x2 to x5 EXP for each message`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Fixes',
                Value: `▸ \`/how-gay-stats\` shows its picture again, the last few versions only had text
▸ The error line follows the language you chose with \`/setup-language\``
            }
        ]
    }
}

module.exports = (Changelog)
