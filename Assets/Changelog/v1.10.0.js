/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.10.0',
    Color: '#FFD84A',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.10.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Từ giờ lỡ em có ngủ quên giữa ván thì điểm của Sensei vẫn còn nguyên nhé~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Minigame không còn mất điểm',
            Value: `▸ Em bị tắt giữa ván \`/quick-math\` thì khi quay lại sẽ chốt điểm và đăng kết quả đến lúc đó, cả chơi đơn lẫn nhiều người
▸ Ván bị gián đoạn không tính cooldown, Sensei mở ván mới được ngay
▸ Kết quả luôn hiện ra trước, database có trục trặc thì em tự lưu lại sau`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> /game-2048',
            Value: `▸ Điểm của ván bỏ dở được tính vào \`/game-2048-top\` trước khi Sensei bấm **[Ván mới]**
▸ Bấm nút mượt hơn khi mạng chậm`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> /restart',
            Value: `▸ Lệnh riêng của chủ bot: em tự tải bản mới, chạy thử rồi khởi động lại. Bản mới bị lỗi thì em vẫn thức với bản cũ`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! From now on, if I doze off in the middle of a game, your score is still there~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Minigames don\'t lose scores anymore',
                Value: `▸ When I'm closed in the middle of \`/quick-math\`, I count the score and post the result so far once I'm back, in both modes
▸ A game cut short starts no cooldown, you can open a new one right away
▸ Results are always shown first, and I save them later by myself when the database has a problem`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> /game-2048',
                Value: `▸ The score of an unfinished game counts for \`/game-2048-top\` before you press **[New Game]**
▸ The buttons answer faster on a slow network`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> /restart',
                Value: `▸ For the bot owner only: I download the new version, try it, then restart. If it's broken I stay awake with the old one`
            }
        ]
    }
}

module.exports = (Changelog)
