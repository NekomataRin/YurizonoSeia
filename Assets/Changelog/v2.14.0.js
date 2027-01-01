/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.14.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.14.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.14.0\`** có mod **giảm độ khó** cho ai muốn chơi thong thả, và **Úp Bài** giờ là lật bài thật rồi~`,

    Sections: [
        {
            Name: '<:MikaDonut1:1416618285285376061> Mod giảm độ khó',
            Value: `▸ \`/game-2048\`: **Quay Ngược** x0.60 (Undo 5 nước liền), **Cứu Nguy** x0.50 (hết nước đi hay bom nổ thì được cứu 3 lần), **Chổi Quét** x0.70 (cứ 20 nước quét đi một ô nhỏ nhất)
▸ \`/quick-math\`: **Bớt Đáp Án** x0.50, **Thong Thả** x0.30 (gấp đôi thời gian), **Thêm Mạng** x0.40 (6 mạng)
▸ Ghép chung với mod khó vẫn được. Nhưng ván có mod dễ thì **không tính ấn** nhé, kể cả khi ghép với mod khó`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> /quick-math: Úp Bài lật theo hàng',
            Value: `▸ Đáp án úp hết. Bấm một lá thì **cả hàng** của lá đó mở ra trong **3 giây** rồi úp lại
▸ Bấm vào lá **đang mở** là chọn lá đó. Lỡ bấm đúp thì em không tính đâu
▸ Mỗi lúc chỉ mở một hàng: mở hàng khác thì hàng cũ úp lại ngay
▸ Lật bao nhiêu lần cũng được, miễn còn giờ. Để hàng úp lại thì **không còn mất mạng** như trước
▸ Mỗi câu được thêm **2 giây cho mỗi hàng**: Easy 29 giây, Asian 16 giây`
        },
        {
            Name: '<:title_2048:1086287514790268939> /game-2048: phá băng',
            Value: `▸ Mod **Băng giá**: đẩy một ô **cùng số** vào ô đóng băng là gộp luôn và vỡ băng, khỏi phải chờ tan`
        },
        {
            Name: '<:title_2048:1086287514790268939> /minigames: bảng mod mới',
            Value: `▸ Hai ảnh thay cho cái bảng to: mod nào làm gì, và mod nào không đi được với mod nào`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.14.0\`** brings mods that make games **easier**, and in **Face Down** you really turn cards over now~`,
        Sections: [
            {
                Name: '<:MikaDonut1:1416618285285376061> Mods that make it easier',
                Value: `▸ \`/game-2048\`: **Rewind** x0.60 (undo 5 moves in a row), **Second Wind** x0.50 (stuck or blown up: saved 3 times), **Broom** x0.70 (every 20 moves a smallest tile is swept away)
▸ \`/quick-math\`: **Fewer Answers** x0.50, **Half Time** x0.30 (twice as much time), **Extra Lives** x0.40 (6 lives)
▸ They go together with the hard ones. But a game with an easy mod **doesn't count for stamps**, whatever else is on`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> /quick-math: Face Down, row by row',
                Value: `▸ All answers are face down. Press a card and its **whole row** opens for **3 seconds**
▸ Press an **open** card to pick it. A double click by accident doesn't count
▸ Only one row is open at a time: open another one and the first closes
▸ Turn them over as often as you like while there's time. Letting a row close **doesn't cost a life** anymore
▸ A question has **2 seconds more for every row**: 29 seconds on Easy, 16 on Asian`
            },
            {
                Name: '<:title_2048:1086287514790268939> /game-2048: break the ice',
                Value: `▸ **Frozen**: push the **same number** into a frozen tile and they merge, which breaks the ice. No need to wait for it to melt`
            },
            {
                Name: '<:title_2048:1086287514790268939> /minigames: new mod pictures',
                Value: `▸ Two pictures instead of the big table: what every mod does, and which ones don't go together`
            }
        ]
    }
}

module.exports = (Changelog)
