/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.12.1',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.12.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.12.1\`** có chút quà nhỏ cho những người viết nên **LazyTale**~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> /lore: nhân vật của chính mình',
            Value: `▸ Sensei nào viết ra nhân vật nào thì mở \`/lore\` là thấy luôn chân dung nhân vật đó, khỏi cần rút trúng trong \`/omikuji\`
▸ Kèm luôn ấn của nhân vật ấy trong \`/stamp-book\`
▸ Nhân vật của người khác thì vẫn phải gặp trong \`/omikuji\` nha`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.12.1\`** has a small present for the people who wrote **LazyTale**~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> /lore: your own character',
                Value: `▸ If you wrote a character, \`/lore\` always shows you its portrait, no need to draw it in \`/omikuji\`
▸ You also get the stamp of that character in \`/stamp-book\`
▸ Everybody else's characters still have to be met in \`/omikuji\``
            }
        ]
    }
}

module.exports = (Changelog)
