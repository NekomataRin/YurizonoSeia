/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.15.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.15.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.15.1\`** trả bảng xếp hạng về cho những ván chơi sòng phẳng~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Mod dễ không lên bảng xếp hạng',
            Value: `▸ Ván có **mod giảm độ khó** không còn nằm trong \`/quick-math-top\` và \`/game-2048-top\` nữa
▸ Điểm vẫn được lưu làm kỷ lục riêng của Sensei với bộ mod đó`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.15.1\`** keeps the leaderboards fair~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> No easy mods on the leaderboards',
                Value: `▸ Games with a mod that makes them **easier** are not in \`/quick-math-top\` and \`/game-2048-top\` anymore
▸ Their scores are still kept as your own best with these mods`
            }
        ]
    }
}

module.exports = (Changelog)
