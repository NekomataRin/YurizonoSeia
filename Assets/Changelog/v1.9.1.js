/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.9.1',
    Color: '#F2ABF5',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.9.1**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản nhỏ **\`1.9.1\`** đổi chỗ đăng thông báo ở All Factor, và em biết tự sửa bio của mình rồi~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Kênh đăng changelog của All Factor',
            Value: `▸ Changelog của Seia giờ được đăng ở #tay-roi, không còn nằm chung với thông báo lên level nữa`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Bio tự cập nhật',
            Value: `▸ Số phiên bản trong bio của em giờ luôn đúng với bản đang chạy`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! The small **\`1.9.1\`** moves the announcements on All Factor, and I can update my own bio now~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Changelog channel of All Factor',
                Value: `▸ Seia's changelogs are now posted in #tay-roi, no longer in the channel of the level up messages`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> The bio updates itself',
                Value: `▸ The version in my bio now always matches the one that is running`
            }
        ]
    }
}

module.exports = (Changelog)
