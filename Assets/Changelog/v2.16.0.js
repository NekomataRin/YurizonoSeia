/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.16.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.16.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.16.0\`** cho /quick-math đỡ dài dòng, và dọn lại mấy ô còn khoá trong sổ ấn~`,

    Sections: [
        {
            Name: '<:seiaheh:1244128244664504392> Quick Math chơi đơn',
            Value: `▸ Mỗi level còn **10 câu** (trước là 20), nên hồi mạng cũng nhanh gấp đôi
▸ Cứ **3 level** lên một độ khó (level 4, 7, 10...) và 3 level phép tính dài thêm một số (level 3, 6, 9, 12)
▸ Cách tính điểm không đổi, kỷ lục cũ giữ nguyên`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Ấn đang khoá',
            Value: `▸ Ấn nào phải **có ấn trước nó** mới mở được thì giờ hiện **mắt xích**, và ghi rõ cần ấn nào
▸ Ấn **/quick-math** của cùng một độ khó cũng mở lần lượt như vậy
▸ Chia lại mốc cao nhất của **/quick-math** cho đều: **Asian 1500** (trước là 3000), mỗi độ khó thấp hơn thêm 125, tới Easy là 2250
▸ Dấu **?** chỉ còn dành cho ấn **bí mật** thôi
▸ Sửa ấn **Dò Đường** bị trống hình`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.16.0\`** makes /quick-math less of a marathon, and tidies up the stamps that are still closed~`,
        Sections: [
            {
                Name: '<:seiaheh:1244128244664504392> Quick Math, single player',
                Value: `▸ A level is **10 questions** now (20 before), so lives come back twice as fast
▸ The difficulty goes up every **3 levels** (level 4, 7, 10...), and the equations get one number longer every 3 levels (level 3, 6, 9, 12)
▸ Points are counted like before, old best scores stay`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> Locked stamps',
                Value: `▸ A stamp that needs **the one before it** shows a **chain link** now and says which one opens it
▸ The **/quick-math** stamps of one difficulty open one after the other too
▸ The highest **/quick-math** goals are even now: **1500 on Asian** (was 3000), 125 more for each easier difficulty, up to 2250 on Easy
▸ The **?** is only for the **secret** ones
▸ The picture of **Feeling the Way** isn't empty anymore`
            }
        ]
    }
}

module.exports = (Changelog)
