/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.5.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.5.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.5.0\`** mời **Iochi Mari** vào Sổ Ấn: quay \`/song-gacha\` bên Mari giờ cũng có ấn~`,

    Sections: [
        {
            Name: '<:Mari_Pray:1269896593554018314> 22 ấn cho /song-gacha của Mari',
            Value: `▸ Từ lượt quay đầu tiên tới lượt thứ \`1000\`, từ thẻ 5 sao đầu tiên tới đủ cả bộ sưu tập
▸ Gom xong mỗi bậc sao là được một viên đá quý: **Đá Cuội**, **Lục Bảo**, **Lam Ngọc**, **Thạch Anh Tím**, **Hoàng Kim**, **Hồng Ngọc**
▸ 4 ấn bí mật cho những lượt quay không ai quên được, kể cả lượt nhọ nhất
▸ Lượt quay và thẻ từ trước tới giờ đều được tính. Có ấn mới thì em báo riêng ở lệnh kế tiếp của em`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn',
            Value: `▸ Lệnh của Iochi Mari được cộng chung vào nhóm **Dùng lệnh**
▸ Cả cuốn sổ chia thành từng trang, mỗi trang một ảnh, lật bằng nút nên không phải lướt dài nữa
▸ Server nào không có Mari thì mấy ấn này được dán nhãn **VẮNG MARI** và không tính vào tổng, ấn đã có thì vẫn sáng
▸ Ấn **Đổi Đời** đổi mặt mới`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.5.0\`** invites **Iochi Mari** into the Stamp Book: her \`/song-gacha\` has stamps now~`,
        Sections: [
            {
                Name: '<:Mari_Pray:1269896593554018314> 22 stamps for Mari\'s /song-gacha',
                Value: `▸ From the first draw to number \`1000\`, from the first 5-star card to the complete collection
▸ Every finished set of stars is a gem: **Pebble**, **Emerald**, **Sapphire**, **Amethyst**, **Solid Gold**, **Ruby**
▸ 4 secret stamps for draws nobody forgets, the unluckiest one included
▸ All your draws and cards so far count. I tell you about new stamps in private, after your next command with me`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamp Book',
                Value: `▸ Commands of Iochi Mari count together with mine in **Commands**
▸ The whole book has pages now, one picture each, turned with buttons: no more long scrolling
▸ On a server without Mari these stamps have a **NO MARI HERE** tape and aren't counted, the ones you have stay bright
▸ **Change of Fortune** has a new face`
            }
        ]
    }
}

module.exports = (Changelog)
