/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.7.0',
    Color: '#F2ABF5',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.7.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Sau 2 năm, card \`/rank\` có áo mới rồi đây. Vẫn là dáng quen thuộc đó, chỉ là đẹp hơn thôi~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> /rank - Card mới',
            Value: `▸ Vẽ lại theo cùng kiểu với các ảnh khác, vẫn giữ cạnh xéo bên avatar, khung tên và thanh EXP gắn lục giác
▸ Hạng nằm riêng ở góc trên bên trái, avatar to hơn và có icon server ở góc
▸ Hình rank card hiện trọn vẹn và nét hơn
▸ Có thêm số EXP còn thiếu để lên level tiếp theo`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> /rank scope:[Global]',
            Value: `▸ Card hạng toàn cầu: EXP và level tính từ mọi server, không có icon server
▸ Rank card lấy từ server Sensei kiếm nhiều EXP nhất mà có gắn card, chưa gắn ở đâu thì không hiện danh hiệu
▸ \`/leaderboard scope:[Global]\` cũng dùng đúng card đó`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Bậc level kiểu osu!',
            Value: `▸ Viền lục giác đổi màu theo level:
> **Iron** từ level 0 • **Bronze** 8 • **Silver** 16 • **Gold** 24
> **Platinum** 32 • **Rhodium** 40 • **Radiant** 48 • **Lustrous** 60
▸ Hai bậc cao nhất còn phát sáng nữa đó nha~
▸ Số hạng trong \`/rank\` và \`/leaderboard\` cũng có màu bậc, riêng top 3 là vàng / bạc / đồng:
> **Lustrous** #4 - 10 • **Radiant** đến #25 • **Rhodium** #50 • **Platinum** #100
> **Gold** #250 • **Silver** #500 • **Bronze** #1000 • còn lại **Iron**`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! After 2 years the \`/rank\` card gets a new outfit. It's still the shape you know, just prettier~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> /rank - New card',
                Value: `▸ Drawn again in the same style as the other pictures, the slanted side with the avatar, the name box and the EXP bar with its hexagon are still there
▸ The rank has its own corner at the top left, the avatar is bigger and has the server's icon on its corner
▸ The whole rank card art shows, and it's sharper
▸ It also tells how much EXP is left to the next level`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> /rank scope:[Global]',
                Value: `▸ Your global rank card: EXP and level of every server, without a server icon
▸ The rank card comes from the server where you earned the most EXP among those with a card equipped, no title when you have none
▸ \`/leaderboard scope:[Global]\` uses the same card`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Level tiers like osu!',
                Value: `▸ The border of the hexagon changes its colours with your level:
> **Iron** from level 0 • **Bronze** 8 • **Silver** 16 • **Gold** 24
> **Platinum** 32 • **Rhodium** 40 • **Radiant** 48 • **Lustrous** 60
▸ The two highest tiers even glow~
▸ The rank numbers of \`/rank\` and \`/leaderboard\` have tier colours too, the top 3 stay gold / silver / bronze:
> **Lustrous** #4 - 10 • **Radiant** up to #25 • **Rhodium** #50 • **Platinum** #100
> **Gold** #250 • **Silver** #500 • **Bronze** #1000 • then **Iron**`
            }
        ]
    }
}

module.exports = (Changelog)
