/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.1.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.1.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Từ bản **\`2.1.0\`**, Sổ Ấn không bắt Sensei làm lại từ đầu ở từng server nữa, và ảnh thì dễ đọc hơn hẳn~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Ấn tính chung mọi server',
            Value: `▸ Gồm có: **level toàn cầu**, **dùng lệnh**, **minigame** và **\`/how-gay\`**
▸ Số lần được cộng dồn: dùng 6000 lệnh ở server này và 4000 lệnh ở server kia là đủ 10000
▸ Điểm \`/quick-math\` và ô \`/game-2048\` thì em lấy kết quả tốt nhất trong các server
▸ Có ấn ở một nơi là sổ của Sensei ở mọi server đều có`
        },
        {
            Name: '<:arona:1245354648651563101> Ấn riêng của từng server',
            Value: `▸ **Level server**, vì EXP của mỗi server là riêng
▸ **\`/omikuji\`**, vì lệnh này chỉ có ở Lazy Gang`
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Trong cuốn sổ',
            Value: `▸ Mỗi nhóm ghi rõ là tính chung hay riêng
▸ Ấn đã có thì vẫn còn nguyên. Những gì Sensei đã làm ở các server được cộng lại luôn, mở \`/stamp-book\` là thấy
▸ Bảng xếp hạng và thống kê của từng server vẫn tính riêng như trước`
        },
        {
            Name: '<:MikaSurprised:1416618240720900167> Ảnh mới, chữ to',
            Value: `▸ Ảnh của \`/stamp-book\` và \`/omikuji-stats\` có khổ mới, chữ to hơn nhiều: trên PC hay điện thoại đều đọc được mà không cần bấm vào ảnh
▸ Trang đầu của Sổ Ấn bày hết con dấu. Tên, điều kiện và lời em viết nằm ở trang chi tiết, mỗi trang 10 ấn
▸ \`/omikuji-stats\`: nhân vật chưa gặp giờ chỉ hiện dấu **?**, em không để lộ trước đâu`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! From **\`2.1.0\`** on, the Stamp Book doesn't make you start over on every server, and the pictures are much easier to read~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Stamps counted over every server',
                Value: `▸ These are: **global level**, **commands**, **minigames** and **\`/how-gay\`**
▸ Numbers are added up: 6000 commands on one server and 4000 on another make 10000
▸ Of your \`/quick-math\` scores and \`/game-2048\` tiles, the best one of all servers counts
▸ A stamp you got on one server is in your book on all of them`
            },
            {
                Name: '<:arona:1245354648651563101> Stamps of one server',
                Value: `▸ **Server level**, because every server has its own EXP
▸ **\`/omikuji\`**, because only Lazy Gang has that command`
            },
            {
                Name: '<:NoaNoted:1247028261847040050> In the book',
                Value: `▸ Every section says whether it's counted together or for this server only
▸ You keep every stamp you have. What you did on your servers is added up right away, open \`/stamp-book\` to see it
▸ The leaderboards and stats of each server stay separate, like before`
            },
            {
                Name: '<:MikaSurprised:1416618240720900167> New pictures, bigger texts',
                Value: `▸ The pictures of \`/stamp-book\` and \`/omikuji-stats\` have a new shape and much bigger texts: readable on PC and phone without opening them
▸ The first page of the Stamp Book shows every seal. Names, conditions and my notes are in the details, 10 stamps per page
▸ \`/omikuji-stats\`: a character you haven't met is just a **?** now, I won't spoil it`
            }
        ]
    }
}

module.exports = (Changelog)
