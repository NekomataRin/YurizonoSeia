/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.9.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.9.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.9.0\`** thêm ấn cho các mod của \`/quick-math\`~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> 8 ấn cho mod của /quick-math',
            Value: `▸ Mỗi mod một ấn: **Đại Số**, **Móc Xích**, **Chuẩn Từng Li**, **Thoáng Qua**, **Chạy Nước Rút**, **Được Ăn Cả**
▸ **Trí Nhớ Siêu Phàm** cho ai chơi Ẩn cùng Nối Tiếp, **Ẩn Số** cho ai dám chồng 4 mod
▸ Cách lấy: qua **20 câu** trong một ván bắt đầu từ **Hard** trở lên. Easy với Normal không tính đâu nhé
▸ Một ván nhiều mod thì tính cho ấn của từng mod trong ván đó`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.9.0\`** brings stamps for the mods of \`/quick-math\`~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> 8 stamps for the mods of /quick-math',
                Value: `▸ One per mod: **Algebra**, **Chained Up**, **To the Inch**, **Just a Glimpse**, **Final Sprint**, **All or Nothing**
▸ **Superhuman Memory** for Hidden with Linked List, **The Unknown** for 4 mods at once
▸ How: get through **20 questions** in a game that started on **Hard** or harder. Easy and Normal don't count
▸ A game with several mods counts for the stamp of each of them`
            }
        ]
    }
}

module.exports = (Changelog)
