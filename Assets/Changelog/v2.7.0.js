/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.7.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.7.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.7.0\`** thêm cả một mục ấn cho \`/song-guess\` của **Iochi Mari**~`,

    Sections: [
        {
            Name: '<:Mari_Pray:1269896593554018314> 25 ấn cho /song-guess của Mari',
            Value: `▸ Từ câu đúng đầu tiên tới câu thứ \`2000\`, từ ván 10 câu tới ván 40 câu
▸ Mỗi mod một ấn, ghép mod và độ khó cao thì có ấn riêng. Đỉnh nhất là **Nhìn Một Biết Mười**: Re:Asian cùng Hardcore
▸ **Hỗn Loạn**, **Đã Thấy Là Nhớ** và **Lên Đời** chỉ tính từ Master trở lên, nên cày ở Easy không ăn thua đâu nhé
▸ 2 ấn bí mật, một trong số đó dành cho những ván không ai muốn kể lại
▸ Chỉ tính ván chơi đơn trắc nghiệm. Có ấn mới thì em báo riêng ở lệnh kế tiếp của em`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn',
            Value: `▸ **Nghe Kể Chuyện**: mở \`/lore\` nghe em kể chuyện (Lazy Gang)
▸ **Hồng Ngọc** (đủ thẻ 6 sao) lên thành ấn 6 sao, còn **Âm Nhân Phẩm** (chạm bảo hiểm) thì em cất đi, vì chẳng ai muốn có nó cả
▸ Cả cuốn giờ có **224 ấn**, chia thành 5 trang`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Sửa lỗi',
            Value: `▸ Mạng chập chờn làm em phải gửi lại ảnh thì ảnh không còn bị Discord từ chối nữa
▸ \`/quick-math\` nhiều người: chọn xong bấm **Bắt đầu** liền tay thì bảng chọn không còn đè lên ván chơi`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.7.0\`** brings a whole section of stamps for **Iochi Mari**'s \`/song-guess\`~`,
        Sections: [
            {
                Name: '<:Mari_Pray:1269896593554018314> 25 stamps for Mari\'s /song-guess',
                Value: `▸ From the first right answer to number \`2000\`, from a game with 10 to one with 40
▸ One for each mod, more for sets of mods and the hard difficulties. The top one is **See One, Know Ten**: Re:Asian with Hardcore
▸ **Chaos**, **Seen Once, Never Forgotten** and **Moving Up** only count from Master up, so farming them on Easy won't work
▸ 2 secret ones, one of them for games nobody likes to talk about
▸ Only single player with multiple choice counts. I tell you about new ones after your next command with me`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamp Book',
                Value: `▸ **Story Time**: open \`/lore\` and listen (Lazy Gang)
▸ **Ruby** (every 6-star card) has 6 stars now, and **Karma Below Zero** (the pity) is gone, because nobody ever wanted it
▸ The book has **224 stamps** on 5 pages`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> Fixes',
                Value: `▸ A picture I have to send again because of a bad connection isn't refused by Discord anymore
▸ \`/quick-math\` multiplayer: pressing **Start** right after a choice no longer leaves the setup card on top of the game`
            }
        ]
    }
}

module.exports = (Changelog)
