/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.5.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.5.1**',
    Description: `<:SeiaSip:1244890166116618340> Bản vá nhỏ **\`2.5.1\`**: xem Sổ Ấn của người khác không còn lộ bí mật nữa~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Sổ Ấn của người khác',
            Value: `▸ Xem sổ của ai đó bằng \`/stamp-book user:\` thì chỉ thấy những gì **sổ của chính Sensei** cũng thấy
▸ Ấn họ có mà Sensei chưa mở sẽ hiện **???**, chỉ còn số sao, ngày nhận và gợi ý. Mặt nhân vật \`/omikuji\` chưa gặp cũng vậy
▸ Mở được ấn đó rồi thì xem sổ ai cũng thấy đầy đủ`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> A small fix, **\`2.5.1\`**: looking at somebody else's Stamp Book doesn't give secrets away anymore~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> The books of others',
                Value: `▸ With \`/stamp-book user:\` you only see what **your own book** shows you too
▸ Stamps they have and you haven't found are **???**: only the stars, the day and the hint are left. The same goes for the faces of \`/omikuji\` characters you haven't met
▸ Once you have a stamp yourself, you see it in every book`
            }
        ]
    }
}

module.exports = (Changelog)
