/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.0.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.0.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`2.0.1\`** có tin lên level mới, và cuốn Sổ Ấn dễ nhìn hơn~`,

    Sections: [
        {
            Name: '<:MikaSurprised:1416618240720900167> Tin lên level',
            Value: `▸ Em viết lại hết lời nhắn rồi, và giờ em nói theo ngôn ngữ mà Sensei đã chọn. Ai chưa chọn thì em nói tiếng Việt, đổi bằng \`/setup-language\`
▸ Tới các mốc tu luyện (level 1, 5, 10, 20...) thì có tin **Đột Phá Cảnh Giới** riêng, kèm con dấu của cảnh giới đó
▸ Các level khác thì em xem tu vi cho: đang ở cảnh giới nào, Sơ kỳ hay sắp Đỉnh phong, kèm một lời **đánh giá** của em
▸ Tin ghi rõ tier mới, role mới, ấn mới, và còn bao nhiêu EXP nữa là tới level kế tiếp`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> /stamp-book',
            Value: `▸ Mỗi hàng giờ có **6 ấn** thay vì 4, mỗi ấn là một thẻ đứng: con dấu ở trên, tên, sao và điều kiện ở dưới
▸ Hai ảnh chia nhóm đều hơn, bớt khoảng trống. Bảng tổng kết theo sao nằm ở ảnh nào còn chỗ
▸ Trang chi tiết của từng nhóm vẫn như cũ`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`2.0.1\`** has new level up messages, and a tidier Stamp Book~`,
        Sections: [
            {
                Name: '<:MikaSurprised:1416618240720900167> Level up messages',
                Value: `▸ I wrote all of them anew, and they are in the language you chose now. Never chose one? Then it's Vietnamese, \`/setup-language\` changes it
▸ The levels of cultivation (1, 5, 10, 20...) have their own **Breakthrough** message, with the seal of that realm
▸ At the other levels I look at your cultivation: which realm, early or almost at its peak, and my **opinion** about it
▸ They show the new tier, roles and stamps, and how much EXP is left to the next level`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> /stamp-book',
                Value: `▸ **6 stamps** per row instead of 4, each one an upright card: the seal on top, its name, stars and condition below
▸ The sections are shared more evenly between the two pictures. The numbers per star go under the one with room left
▸ The details of each section stay the same`
            }
        ]
    }
}

module.exports = (Changelog)
