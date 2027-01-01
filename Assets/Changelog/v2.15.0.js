/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.15.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.15.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.15.0\`** có mod **Gợi Ý** cho \`/quick-math\` và thêm hai mốc dùng lệnh vào sổ ấn~`,

    Sections: [
        {
            Name: '<:MikaDonut1:1416618285285376061> /quick-math: mod Gợi Ý (x0.30)',
            Value: `▸ Khi còn **30% thời gian** thì em mách đáp án nằm trong khoảng nào, loại được một nửa số nút
▸ Là mod dễ nên ván đó không tính ấn nhé
▸ Hệ số mod dễ giờ giống bên **Iochi Mari**: **Bớt Đáp Án** x0.30, **Thong Thả** x0.40, **Thêm Mạng** x0.40. Điểm cũ tự tính lại`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Hai ấn dùng lệnh mới',
            Value: `▸ **Đồng Cam Cộng Khổ**: 7500 lệnh
▸ **Kinh Thiên Động Địa**: 15000 lệnh, mốc cuối cùng đó
▸ **Bất Ly Thân** (2500 lệnh) giờ là 4 sao
▸ Lệnh của em và của **Iochi Mari** đều được tính, cộng ở mọi server`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.15.0\`** brings the mod **Hint** for \`/quick-math\` and two more marks for using commands~`,
        Sections: [
            {
                Name: '<:MikaDonut1:1416618285285376061> /quick-math: the mod Hint (x0.30)',
                Value: `▸ With **30% of the time** left I tell you between which numbers the answer is, which leaves half of the buttons
▸ It's an easy mod, so that game doesn't count for stamps
▸ The easy mods have the same multipliers as **Iochi Mari**'s now: **Fewer Answers** x0.30, **Half Time** x0.40, **Extra Lives** x0.40. Older scores follow by themselves`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> Two new stamps for commands',
                Value: `▸ **Through Thick and Thin**: 7500 commands
▸ **Earth-Shattering**: 15000 commands, the very last one
▸ **Inseparable** (2500 commands) has 4 stars now
▸ My commands and the ones of **Iochi Mari** both count, added up over all servers`
            }
        ]
    }
}

module.exports = (Changelog)
