/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.13.0',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.13.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Bản **\`1.13.0\`** có event EXP hẹn giờ được và thông báo đẹp hơn~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Event EXP có lịch hẳn hoi',
            Value: `▸ \`/exp-event\` (chủ bot): đặt lúc bắt đầu và kết thúc event EXP cho mọi server, hẹn trước cũng được
▸ Trong event, mỗi tin nhắn cho 5 - 24 EXP thay vì 1 - 4
▸ Em có khởi động lại thì event vẫn chạy tiếp`
        },
        {
            Name: '<:SeiaPeek:1244890461592621147> Thông báo mới',
            Value: `▸ \`/announcement\` tải được ảnh và file từ máy, tối đa 10, ảnh hiện ngay trong thông báo
▸ Gõ \`:tên_emoji:\` là em tự đổi thành emoji của server`
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Góc khoe art',
            Value: `▸ Đăng ảnh ở \`#art-dumping\` (All Factor) là em tự thả 2 react để mọi người vote, một tin nhiều ảnh hay gửi bằng link (X, pixiv...) đều được
▸ \`Cute Not Lewd\` (Lazy Gang) cũng theo luật mới: chat và bình luận thoải mái, em không xoá tin nữa
▸ Up ảnh kèm link nguồn X, Reddit, Facebook... thì tin được giữ nguyên, không còn bị mất ảnh`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! **\`1.13.0\`** brings EXP events on schedule and nicer announcements~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> EXP events with real dates',
                Value: `▸ \`/exp-event\` (bot owners): sets when the EXP event starts and ends on every server, planned ahead or right away
▸ During an event, a message gives 5 - 24 EXP instead of 1 - 4
▸ The event goes on after I restart`
            },
            {
                Name: '<:SeiaPeek:1244890461592621147> New announcements',
                Value: `▸ \`/announcement\` takes pictures and files from your device, 10 at most, pictures are shown right in the announcement
▸ Type \`:emoji_name:\` and I turn it into the server's emoji`
            },
            {
                Name: '<:NoaNoted:1247028261847040050> Art corner',
                Value: `▸ Post pictures in \`#art-dumping\` (All Factor) and I add 2 reactions for everyone to vote, several pictures in one message or a link (X, pixiv...) are fine
▸ \`Cute Not Lewd\` (Lazy Gang) follows the same new rule: chat and comment freely, I don't delete messages anymore
▸ Pictures uploaded together with their source link (X, Reddit, Facebook...) stay as they are, they were lost before`
            }
        ]
    }
}

module.exports = (Changelog)
