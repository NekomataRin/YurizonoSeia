/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.3.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.3.1**',
    Description: `<:SeiaSip:1244890166116618340> Bản vá nhỏ **\`2.3.1\`**: giữ cho thống kê \`/how-gay\` cũ quay về mà không lệch một lần nào~`,

    Sections: [
        {
            Name: '<:imgay:1356678016348197047> Khôi phục /how-gay chắc hơn',
            Value: `▸ Lúc em chép số cũ vào sổ thì \`/how-gay\` tạm nghỉ **chưa tới một phút**, không tính cooldown. Còn lúc em ngồi đếm thì Sensei cứ dùng như thường
▸ \`/how-gay-stats-reset\` đợi em đếm xong hẳn mới xoá được, để số vừa xoá không tự hiện lại`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> A small fix, **\`2.3.1\`**: the old \`/how-gay\` stats come back without missing a single check~`,
        Sections: [
            {
                Name: '<:imgay:1356678016348197047> A safer /how-gay restore',
                Value: `▸ While I write the old numbers into my book, \`/how-gay\` takes a break of **less than a minute**, without a cooldown. While I'm only counting you can use it as always
▸ \`/how-gay-stats-reset\` waits until I'm done counting, so what you deleted doesn't come back by itself`
            }
        ]
    }
}

module.exports = (Changelog)
