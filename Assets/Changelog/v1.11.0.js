/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.11.0',
    Color: '#B3FFF6',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.11.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Từ giờ mỗi ngày em đều cất một bản sao EXP, card và kỷ lục của mọi người ở nơi an toàn~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Sao lưu dữ liệu mỗi ngày',
            Value: `▸ Toàn bộ dữ liệu của em được sao lưu tự động mỗi ngày vào nơi riêng tư, chỉ chủ bot xem được
▸ Lỡ database gặp sự cố thì vẫn lấy lại được dữ liệu của những ngày gần nhất
▸ Chủ bot có thêm lệnh \`/backup\` để sao lưu ngay`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! From now on I put a copy of everyone's EXP, cards and best scores somewhere safe every day~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Daily backups',
                Value: `▸ All of my data is backed up automatically every day in a private place only the bot owner can see
▸ If something happens to the database, the data of the last days can be brought back
▸ The bot owner has a new command, \`/backup\`, to make one right away`
            }
        ]
    }
}

module.exports = (Changelog)
