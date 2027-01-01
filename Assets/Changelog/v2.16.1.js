/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.16.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.16.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.16.1\`** dọn lại sổ điểm của /quick-math cho khớp với level mới~`,

    Sections: [
        {
            Name: '<:seiaheh:1244128244664504392> Quick Math',
            Value: `▸ Kỷ lục cũ trên **/quick-math-top** giờ ghi level theo cách chia mới (10 câu một level), điểm không đổi
▸ Ấn **/quick-math** tính điểm **đã nhân hệ số mod**, đúng như điểm hiện ra cuối ván`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.16.1\`** makes the /quick-math records fit the new levels~`,
        Sections: [
            {
                Name: '<:seiaheh:1244128244664504392> Quick Math',
                Value: `▸ Older records on **/quick-math-top** show their level in the new way (10 questions per level), the scores stay the same
▸ The **/quick-math** stamps count the points **with the multiplier of the mods**, as they are shown at the end of a game`
            }
        ]
    }
}

module.exports = (Changelog)
