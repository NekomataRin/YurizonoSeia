/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.4.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.4.1**',
    Description: `<:SeiaSip:1244890166116618340> Bản vá nhỏ **\`2.4.1\`**: điểm trắc nghiệm và điểm gõ đáp án của \`/quick-math\` có bảng riêng~`,

    Sections: [
        {
            Name: '<:MomoiNi:1260866228671479849> /quick-math-top có 2 bảng',
            Value: `▸ **Trắc Nghiệm** là bảng mặc định, bắt đầu lại từ đầu cho công bằng
▸ **Tự Luận** giữ nguyên mọi kỷ lục thời gõ đáp án, xem bằng \`/quick-math-top board:[Tự Luận]\`. Bảng này đã đóng, không ai vượt được nữa
▸ Ấn trong Sổ Ấn thì vẫn tính cả hai`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> A small fix, **\`2.4.1\`**: multiple choice and typed scores of \`/quick-math\` each have their own leaderboard~`,
        Sections: [
            {
                Name: '<:MomoiNi:1260866228671479849> /quick-math-top has 2 boards',
                Value: `▸ **Multiple Choice** is the default one and starts from zero, so it's fair for everybody
▸ **Typed** keeps every record from the days of typed answers: \`/quick-math-top board:[Typed]\`. It's closed, nobody can beat them anymore
▸ The stamps of the Stamp Book still count both`
            }
        ]
    }
}

module.exports = (Changelog)
