/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.19.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.19.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Từ bản **\`2.19.0\`**, mỗi ấn trong sổ đều cho EXP đó~`,

    Sections: [
        {
            Name: '<:SeiaPeek:1244890461592621147> EXP từ Sổ Ấn',
            Value: `▸ Mỗi ấn trong **/stamp-book** cho EXP theo số sao
> 1★ **10** • 2★ **20** • 3★ **50** • 4★ **100** • 5★ **250** • 6★ **500**
▸ **Ấn Sensei đã có từ trước cũng được cộng**, ngay sau lệnh kế tiếp Sensei dùng
▸ Mỗi ấn chỉ cho một lần, không tính vào mức EXP mỗi ngày của minigame
▸ Ấn **tính chung mọi server** thì server nào Sensei dùng em cũng được cộng, mỗi nơi một lần. Bảng toàn cầu chỉ cộng một lần
▸ Ấn của Iochi Mari cũng có. Ấn theo level (chức vị, cảnh giới) và ấn đã hết hạn thì không`
        },
        {
            Name: '<:seiaheh:1244128244664504392> Ấn mới cho gacha',
            Value: `▸ Mốc thẻ khác nhau đều hơn: thêm **Thư Phòng** (225), **Bách Khoa** (575) và **Vạn Quyển** (700)
▸ Ấn **Toàn Thư** ghi rõ Sensei đã đủ bao nhiêu thẻ, ở phiên bản nào của Iochi Mari và Arcaea. Đủ một lần là giữ mãi, sau này có bài mới cũng không mất`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Xếp lại số sao',
            Value: `▸ Em đo lại xem mỗi ấn tốn bao nhiêu công sức, rồi chỉnh số sao của **43 ấn** cho đúng (20 ấn lên, 23 ấn xuống)
▸ Ấn bí mật của Game 2048 giờ ghi rõ cần **mod nào**, cả trong gợi ý
▸ Ấn Sensei đã có thì vẫn giữ nguyên, chỉ số sao là đổi`
        },
        {
            Name: '<:SeiaSip:1244890166116618340> Gacha cho nhiều EXP hơn',
            Value: `▸ **/song-gacha** của Iochi Mari: mỗi lượt **3 EXP** (trước là 2), thẻ 4 sao **+5** (trước 2), thẻ 5 sao **+30** (trước 15), thẻ 6 sao vẫn **+100**`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! From **\`2.19.0\`** on, every stamp in your book gives EXP~`,
        Sections: [
            {
                Name: '<:SeiaPeek:1244890461592621147> EXP from the Stamp Book',
                Value: `▸ Every stamp in **/stamp-book** gives EXP by its stars
> 1★ **10** • 2★ **20** • 3★ **50** • 4★ **100** • 5★ **250** • 6★ **500**
▸ **The stamps you already have count too**, right after the next command you use
▸ Once per stamp, apart from the daily EXP of the minigames
▸ A stamp that **counts on every server** gives it on each server where you use me, once. The global board gets it once
▸ Iochi Mari's stamps count too. None for the stamps of a level (positions, realms) and for expired ones`
            },
            {
                Name: '<:seiaheh:1244128244664504392> New stamps for the gacha',
                Value: `▸ More even steps for different cards: **Private Study** (225), **Encyclopedia** (575) and **Ten Thousand Scrolls** (700)
▸ **Complete Works** says how many cards you had, with which version of Iochi Mari and Arcaea. Complete once is complete for good, new songs don't take it away`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> The stars, measured again',
                Value: `▸ I measured how much work every stamp takes, and corrected the stars of **43 stamps** (20 up, 23 down)
▸ The secret stamps of Game 2048 say **which mod** they need now, in the hints too
▸ You keep every stamp you have, only its stars changed`
            },
            {
                Name: '<:SeiaSip:1244890166116618340> More EXP from the gacha',
                Value: `▸ Iochi Mari's **/song-gacha**: **3 EXP** per draw (2 before), 4-star cards **+5** (2 before), 5-star cards **+30** (15 before), 6-star cards still **+100**`
            }
        ]
    }
}

module.exports = (Changelog)
