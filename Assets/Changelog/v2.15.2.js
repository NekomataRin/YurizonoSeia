/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.15.2',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.15.2**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.15.2\`** thay áo mới cho mấy ngôi sao~`,

    Sections: [
        {
            Name: '<:EndfieldStar:1588382196824277032> Sao trong tin báo ấn',
            Value: `▸ Tin báo ấn mới và tin lên level giờ hiện sao giống hệt trong ảnh sổ ấn <:EndfieldStar:1588382196824277032><:EndfieldStar:1588382196824277032><:EndfieldStar:1588382196824277032>`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.15.2\`** dresses up the little stars~`,
        Sections: [
            {
                Name: '<:EndfieldStar:1588382196824277032> Stars in the stamp messages',
                Value: `▸ The messages about new stamps and level ups show the same stars as the pictures of the stamp book <:EndfieldStar:1588382196824277032><:EndfieldStar:1588382196824277032><:EndfieldStar:1588382196824277032>`
            }
        ]
    }
}

module.exports = (Changelog)
