/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.10.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.10.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`2.10.0\`** có hai mod giấu đáp án cho \`/quick-math\` và mod **Loạn phím** cho \`/game-2048\`~`,

    Sections: [
        {
            Name: '<:MomoiNi:1260866228671479849> Mod mới: Nhớ Chỗ (x1.5)',
            Value: `▸ Đáp án chỉ hiện trong **40% thời gian** của câu hỏi, sau đó nút nào cũng thành \`?\`
▸ Nút vẫn bấm được, nên Sensei nhớ chỗ mà bấm. Tính kịp trước lúc đó thì càng tốt
▸ Ấn mới: **Quen Tay**, qua 20 câu trong ván bắt đầu từ Hard trở lên`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Mod mới: Úp Bài (x1.25)',
            Value: `▸ Đáp án bị úp hết, nút nào cũng chỉ hiện \`?\`
▸ Tính xong thì bấm **Lật đáp án**. Lật rồi chỉ có **3 giây** để chọn, nên đừng lật sớm nhé
▸ Úp Bài không ghép được với Nhớ Chỗ, còn lại ghép thoải mái, tối đa 4 mod
▸ Ấn mới: **Chắc Như Đinh**, qua 20 câu với Úp Bài trong ván bắt đầu từ Hard trở lên`
        },
        {
            Name: '<:title_2048:1086287514790268939> /game-2048: Loạn phím (x2.5)',
            Value: `▸ Cứ **10 nước** thì 4 nút mũi tên bị tráo ngầm, bấm Lên chưa chắc đã đi lên. Hết thời bấm theo phản xạ rồi nhé
▸ Bấm thử là biết, em có ghi nút vừa bấm đi hướng nào. Dò sai thì vẫn còn **Undo**
▸ Không ghép được với Song sinh, Đổi chỗ, Đá tảng và các loại bom. Ghép với Blitz thì được, chúc Sensei may mắn
▸ 3 ấn mới: **Bấm Nhầm**, **Dò Đường**, **Vô Chiêu Thắng Hữu Chiêu**`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> Ấn 2048 bớt khê',
            Value: `▸ Mấy mod cực khó giờ chỉ cần tới **ô 512**: ba loại **bom**, và **Bàn cờ ẩn + Đổi chỗ**
▸ **Đổi chỗ**, **Loạn phím**, **Blitz**, **Trọng lực**, **Đá tảng** thì tới **ô 1024** là hết bậc
▸ Sensei nào đã từng tới mốc mới thì có ấn ngay sau ván \`/game-2048\` kế tiếp. Ấn đã có thì vẫn giữ nguyên`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Sửa lỗi',
            Value: `▸ Bảng xếp hạng, bảng kết quả và \`/help\` không còn ping nhầm những người có tên trong đó nữa. Em xin lỗi các Sensei nhiều lắm!
▸ Trang Changelog của \`/help\` tóm tắt luôn nội dung, kèm mấy bản gần đây`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! **\`2.10.0\`** brings two mods that hide the answers of \`/quick-math\`, and **Crossed Wires** for \`/game-2048\`~`,
        Sections: [
            {
                Name: '<:MomoiNi:1260866228671479849> New mod: Memory (x1.5)',
                Value: `▸ The answers can be seen for **40% of the time** of a question, then every button says \`?\`
▸ The buttons still work, so press the right place from memory. Even better if you have the answer before that
▸ New stamp: **Muscle Memory**, 20 questions in a game that started on Hard or harder`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> New mod: Face Down (x1.25)',
                Value: `▸ The answers are face down, every button just says \`?\`
▸ Work it out, then press **Turn over**. After that there are only **3 seconds** to pick one, so don't turn them over too early
▸ Doesn't fit with Memory, everything else is fine, 4 mods at most
▸ New stamp: **Dead Certain**, 20 questions with Face Down in a game that started on Hard or harder`
            },
            {
                Name: '<:title_2048:1086287514790268939> /game-2048: Crossed Wires (x2.5)',
                Value: `▸ Every **10 moves** the 4 arrow buttons are secretly mixed up, Up may not go up anymore. No more playing by muscle memory
▸ Try one and you know, I write down where the last button went. A bad try can still be **undone**
▸ Doesn't fit with Twins, Swap, Stone and the bombs. It does with Blitz, good luck
▸ 3 new stamps: **Wrong Button**, **Feeling the Way**, **The Technique of No Technique**`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> Kinder 2048 stamps',
                Value: `▸ The hardest mods only go up to **tile 512** now: the three **bombs**, and **Hidden + Swap**
▸ **Swap**, **Crossed Wires**, **Blitz**, **Gravity** and **Stone** end at **tile 1024**
▸ If you have reached one of the new goals before, the stamp comes after your next \`/game-2048\`. Stamps you have stay yours`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> Fixes',
                Value: `▸ Leaderboards, result cards and \`/help\` don't ping the people whose names are in them anymore. I'm so sorry, everyone!
▸ The Changelog page of \`/help\` says what changed now, and shows the last few versions too`
            }
        ]
    }
}

module.exports = (Changelog)
