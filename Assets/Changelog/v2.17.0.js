/*
Changelog of one version, shown by /changelog (one file per version: vX.Y.Z.js). X.0.0 and X.Y.0 announce themselves at the first
start of that version (Functions/Server/announce.js), a fix (X.Y.Z) only with `Announce: true` here
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '2.17.0',
    Color: '#FFC83D',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v2.17.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Từ bản **\`2.17.0\`**, chơi minigame cũng có EXP nha~`,

    Sections: [
        {
            Name: '<:SeiaSip:1244890166116618340> EXP từ minigame',
            Value: `▸ **/quick-math** chơi đơn, **/game-2048**, và cả **/song-guess** chơi đơn của Iochi Mari: điểm càng cao càng nhiều EXP, cuối ván em báo cho
▸ Tối đa **600 EXP mỗi ngày** ở mỗi server, tính chung cả 3 game. Hôm nay được bao nhiêu thì xem ở **/rank**
▸ Ván 2048 lưu lại rồi chơi tiếp chỉ tính **phần điểm tăng thêm**
▸ Chơi nhiều người, hoặc ván có mod giảm độ khó, thì không có EXP`
        },
        {
            Name: '<:seiaheh:1244128244664504392> Kỷ lục cũ của Quick Math',
            Value: `▸ Kỷ lục từ trước **v2.16.0** được quy điểm và level về luật mới, để không ai ngồi ở level mà luật bây giờ chưa ai tới được
▸ Bảng tự luận cũ giữ nguyên như xưa`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello, Sensei! From **\`2.17.0\`** on, minigames give EXP too~`,
        Sections: [
            {
                Name: '<:SeiaSip:1244890166116618340> EXP from minigames',
                Value: `▸ **/quick-math** single player, **/game-2048**, and Iochi Mari's **/song-guess** single player: the more points, the more EXP, I tell you at the end of a game
▸ **600 EXP a day** at most on each server, for all 3 games together. **/rank** shows how much you got today
▸ A saved 2048 game that goes on only counts **the points it gained**
▸ No EXP in multiplayer, nor for a game with a mod that makes it easier`
            },
            {
                Name: '<:seiaheh:1244128244664504392> Older Quick Math records',
                Value: `▸ The points and levels of records from before **v2.16.0** are shown as the rules of today would have them, so nobody sits on a level nobody can reach now
▸ The old board with typed answers stays as it was`
            }
        ]
    }
}

module.exports = (Changelog)
