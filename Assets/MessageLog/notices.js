/*
First message in a log channel Seia made (Utils/config.js MessageLog), by guild ID, no entry = none.
Same shape as a changelog (Assets/Changelog/vX.Y.Z.js), sent once: changing it later doesn't send it again
*/
const Notices = {
    // All Factor
    '1466822964350812222': {
        Color: '#FF9A1F',
        Image: 'Changelog.png',
        Title: '<:SeiaMenacing:1244890322090201162> **Tin từ chủ bot: CẤM XOÁ KÊNH NÀY**',
        Description: '<:SeiaSip:1244890166116618340> Chào các Sensei quản lý All Factor! Em chuyển lời của chủ bot nè~',

        Sections: [
            {
                Name: '<a:LYG_Declined:911168125289005166> Vì sao không được xoá?',
                Value: `▸ Đây là kênh log của em: tin nhắn bị xoá hoặc sửa trong server đều được ghi lại ở đây
▸ Ai bị \`/ban\`, \`/kick\`, \`/timeout\`, \`/warn\`... bằng lệnh của em, lí do và người thực hiện cũng nằm ở đây
▸ Xoá kênh là mất hết log cũ, và em cũng không tự tạo lại đâu
▸ Chỉ admin xem được kênh này, các Sensei cứ đổi tên hay dời chỗ thoải mái`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> All Factor chính thức mở full access',
                Value: `▸ Mọi lệnh của em giờ đều dùng được ở đây, lệnh quản lý thì vẫn cần role Mod
▸ Trừ \`/omikuji\`, \`/omikuji-stats\` và \`/lore\`: All Factor chưa có lore riêng nên chưa thể làm bộ quẻ riêng cho server`
            }
        ]
    }
}

module.exports = (Notices)
