/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional), shown under the changelog with its artist (artists.js)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.12.0',
    Color: '#FF9A1F',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.12.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Lỡ em có vấp ở đâu thì từ giờ em sẽ nói rõ là vấp chỗ nào, để bố sửa cho nhanh~`,

    Sections: [
        {
            Name: '<a:LYG_Star:1084085189174632538> Báo lỗi rõ ràng hơn',
            Value: `▸ Khi lệnh hay nút bấm gặp lỗi, em ghi thêm một dòng nhỏ gồm mã lỗi và nguyên nhân ngắn gọn
▸ Lỗi cũng được gửi thẳng cho bố em kèm đúng mã đó, Sensei không cần chụp màn hình hay kể lại
▸ Câu trả lời đang ẩn thì dòng báo lỗi cũng ẩn`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! From now on, when I trip over something, I say what it was, so my dad can fix it faster~`,
        Sections: [
            {
                Name: '<a:LYG_Star:1084085189174632538> Clearer errors',
                Value: `▸ When a command or a button breaks, I add a small line with an error code and a short reason
▸ My dad gets the error with the same code right away, no need to send a screenshot or explain it
▸ When the answer is hidden, the error line is hidden too`
            }
        ]
    }
}

module.exports = (Changelog)
