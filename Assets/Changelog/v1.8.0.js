/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.8.0',
    Color: '#C603FC',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.8.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! \`/quick-math\` có thang điểm mới: chơi càng khó thì càng đáng công~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /quick-math - Hệ số điểm mới',
            Value: `▸ Hệ số giờ nhân cho **toàn bộ** điểm, ở cả hai chế độ:
> **Easy** x0.5 • **Normal** x1 • **Hard** x2 • **Lunatic** x3.5
> **Extra** x5 • **Phantasm** x7.5 • **Asian** x10
▸ Điểm mỗi câu đúng = (số câu đúng tính cả câu này + 1 + phần thời gian còn lại, từ 0 đến 1) × hệ số`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Nhiều người và chơi đơn',
            Value: `▸ **Nhiều người:** ván hoàn hảo là 1,000 điểm × hệ số, từ 500 (Easy) đến 10,000 (Asian), thay vì độ khó nào cũng 1,000
▸ **Chơi đơn:** kỷ lục trước bản này vẫn nằm trong \`/quick-math-top\`, tính theo công thức cũ`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! \`/quick-math\` has a new score scale: harder games are finally worth it~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /quick-math - New score multipliers',
                Value: `▸ The multiplier now counts for the **whole** score, in both modes:
> **Easy** x0.5 • **Normal** x1 • **Hard** x2 • **Lunatic** x3.5
> **Extra** x5 • **Phantasm** x7.5 • **Asian** x10
▸ Points of a right answer = (right answers with this one + 1 + part of the time left, 0 to 1) × the multiplier`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Multiplayer and single player',
                Value: `▸ **Multiplayer:** a perfect game is 1,000 points × the multiplier, from 500 (Easy) to 10,000 (Asian), instead of 1,000 for every difficulty
▸ **Single player:** best scores from before this version stay in \`/quick-math-top\`, with the old formula`
            }
        ]
    }
}

module.exports = (Changelog)
