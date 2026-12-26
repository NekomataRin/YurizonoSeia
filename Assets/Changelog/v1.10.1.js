/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.10.1',
    Color: '#FFD84A',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.10.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.10.1\`** vá nốt vài chỗ em bỏ sót ở bản trước~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /quick-math',
            Value: `▸ Mất mạng đúng lúc hết ván thì khi có mạng lại em sẽ tự đăng kết quả, trước đây kết quả không hiện ra luôn
▸ Ván đã xong không còn bị đăng hai lần sau khi em mất kết nối`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.10.1\`** fixes a few things I missed last time~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /quick-math',
                Value: `▸ If the internet drops right when a game ends, I post the result once it's back. Before, it was never shown
▸ A finished game isn't posted twice anymore after I lose my connection`
            }
        ]
    }
}

module.exports = (Changelog)
