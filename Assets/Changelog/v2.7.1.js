/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.7.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.7.1**',
    Description: `<:SeiaSip:1244890166116618340> Bản vá nhỏ **\`2.7.1\`**: em tự ghi lại những lúc trả lời không kịp~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> Nhật ký của em',
            Value: `▸ Lệnh hay nút nào em trả lời quá 3 giây thì log có ghi lại, kèm lý do là em bận hay mạng chậm. Nhờ vậy chủ bot biết chỗ mà sửa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> A small fix, **\`2.7.1\`**: I write down when I was too slow to answer~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> My log',
                Value: `▸ Commands and buttons I couldn\'t answer within 3 seconds leave a line in the log, with the reason: me being busy, or the connection`
            }
        ]
    }
}

module.exports = (Changelog)
