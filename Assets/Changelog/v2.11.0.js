/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.11.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.11.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.11.0\`** thêm ấn cho hai mod mới của \`/song-guess\` bên **Iochi Mari**~`,

    Sections: [
        {
            Name: '<:Mari_Pray:1269896593554018314> 3 ấn cho Úp Bài và Nhớ Chỗ',
            Value: `▸ **Đi Guốc Trong Bụng**: đúng 10 câu một ván với **Úp Bài**
▸ **Nhớ Như In**: đúng 10 câu một ván với **Nhớ Chỗ**. Có ấn này rồi mới mở được **Bộ Nhớ Không Đáy**
▸ Cả ba chỉ tính ván bắt đầu từ **Master** trở lên, nên cày ở Easy không ăn thua đâu nhé
▸ Cần Mari từ bản \`2.15.0\` trở lên`
        },
        {
            Name: '<:SeiaSip:1244890166116618340> 3 ấn cũ khó hơn một chút',
            Value: `▸ **Khắc Cốt Ghi Tâm** (Ẩn), **Thần Tốc** (Blitz) và **Sinh Tử** (Hardcore) giờ cũng chỉ tính ván bắt đầu từ **Master** trở lên
▸ Sensei nào có rồi thì vẫn giữ, em không đòi lại đâu
▸ **Hoài Cổ**, **Nghiêng Ngả** và **Vỡ Vụn** vẫn tính ở mọi độ khó như trước`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.11.0\`** brings stamps for the two new mods of **Iochi Mari**'s \`/song-guess\`~`,
        Sections: [
            {
                Name: '<:Mari_Pray:1269896593554018314> 3 stamps for Face Down and Memory',
                Value: `▸ **Read Like a Book**: 10 right in a game with **Face Down**
▸ **Clear as Day**: 10 right in a game with **Memory**. It opens the next one, **Bottomless Memory**
▸ All three only count games that started on **Master** or harder, so farming them on Easy won't work
▸ Needs Mari \`2.15.0\` or newer`
            },
            {
                Name: '<:SeiaSip:1244890166116618340> 3 older stamps are a little harder',
                Value: `▸ **Etched in Memory** (Hidden), **Godspeed** (Blitz) and **Life or Death** (Hardcore) now also need a game that started on **Master** or harder
▸ If you already have them, you keep them
▸ **Old Movie**, **Tilted** and **In Pieces** still count on every difficulty`
            }
        ]
    }
}

module.exports = (Changelog)
