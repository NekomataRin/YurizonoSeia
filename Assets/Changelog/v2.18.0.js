/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.18.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.18.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.18.0\`** cho cả gacha của Iochi Mari vào sổ EXP~`,

    Sections: [
        {
            Name: '<:SeiaSip:1244890166116618340> EXP từ gacha',
            Value: `▸ Mỗi lượt **/song-gacha** của Iochi Mari được **2 EXP**, thẻ càng hiếm càng được thêm nhiều
> Thẻ 4 sao **+2** • Thẻ 5 sao **+15** • Thẻ 6 sao **+100**
▸ Tính chung vào mức **600 EXP mỗi ngày** của minigame, xem ở **/rank**
▸ Cần Iochi Mari bản mới nhất thì mới bắt đầu tính nhé`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.18.0\`** counts the gacha of Iochi Mari for your EXP too~`,
        Sections: [
            {
                Name: '<:SeiaSip:1244890166116618340> EXP from the gacha',
                Value: `▸ Every draw of Iochi Mari's **/song-gacha** gives **2 EXP**, and more the rarer your cards are
> 4-star card **+2** • 5-star card **+15** • 6-star card **+100**
▸ It counts for the **600 EXP a day** of the minigames, see **/rank**
▸ It starts with the newest version of Iochi Mari`
            }
        ]
    }
}

module.exports = (Changelog)
