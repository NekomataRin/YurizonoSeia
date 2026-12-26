/*
Changelog of one version, posted by /changelog (one file per version: vX.Y.Z.js)
- Image: file in Assets/Misc (optional)
- Sections: embed fields, each Value must stay under 1024 characters
- En (optional): English version (Title / Description / Sections) for people reading /changelog in English.
  The announcement itself is always the Vietnamese one
*/
const Changelog = {
    Version: '1.5.0',
    Color: '#FB8BFF',
    Image: 'Changelog.png',
    Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog v1.5.0**',
    Description: `<:SeiaSip:1244890166116618340> Chào các Sensei! Ở bản **\`1.5.0\`**, \`/quick-math\` chơi được cùng cả kênh, còn bảng xếp hạng với thống kê thì em vẽ hẳn thành ảnh cho dễ nhìn~`,

    Sections: [
        {
            Name: '<:MomoiNi:1260866228671479849> /quick-math - Nhiều người chơi',
            Value: `▸ Lệnh giờ hỏi \`mode\` thay cho \`difficulty\`: **[Chơi Đơn]** hoặc **[Nhiều Người]**, độ khó thì chọn trong menu
▸ **Nhiều người:** chủ phòng chọn độ khó, thời gian mỗi câu (10 - 60 giây) và số câu (10 - 50). Cả kênh cùng gõ đáp án, ai đúng trước thì ăn câu đó
▸ Trả lời càng nhanh càng nhiều điểm, rồi nhân với độ chính xác. Ván hoàn hảo là \`1000\` điểm
▸ Cuối ván có ảnh xếp hạng, kết quả không được lưu lại
▸ **Chơi đơn:** cách chơi, cách tính điểm và kỷ lục trong \`/quick-math-top\` vẫn như cũ`
        },
        {
            Name: '<a:LYG_Star:1084085189174632538> /leaderboard bằng ảnh',
            Value: `▸ Mỗi trang là một ảnh 10 người, hàng của ai thì lót nền rank card của người đó
▸ **Bảng toàn cầu:** chọn \`scope: [Global]\` để xem EXP của mỗi người ở mọi server gộp lại, level toàn cầu có công thức riêng (khó hơn level server)
▸ Không còn chung hạng nữa: nếu bằng EXP thì ai đạt tới trước sẽ đứng trên (\`/rank\` cũng tính như vậy)`
        },
        {
            Name: '<:LYG_Omikuji:1084322622491344937> /omikuji-stats bằng ảnh',
            Value: `▸ Số lần rút của từng bậc, tỉ lệ thực tế so với tỉ lệ gốc, trung bình bao nhiêu lượt mới ra một thẻ SS / EX, và các thẻ đặc biệt đã rút được`
        },
        {
            Name: '<:imgay:1356678016348197047> /howgay-stats bằng ảnh',
            Value: `▸ **Người dùng:** 4 biểu đồ cho check đơn và check trung bình, gồm 100 lần gần nhất và toàn bộ
▸ **Server:** số lần ra của từng khoảng và mọi case đặc biệt
-# Phần "toàn bộ" bắt đầu từ 100 lần gần nhất em còn giữ, từ giờ trở đi thì lần nào cũng được tính`
        },
        {
            Name: '<:CastoriceMelon:1384990166619394089> Ảnh welcome / goodbye mới',
            Value: `▸ Ảnh chào thành viên được vẽ lại theo format mới: Hifumi đón người mới, Noa đón người quay lại, Hoshino tiễn người rời đi
▸ **All Factor** giờ cũng có tin nhắn khi có người vào hoặc rời server`
        },
        {
            Name: '<a:ShirokoSparkle:1230151011205648504> Tên hiển thị & chuyển trang',
            Value: `▸ Tên trong mọi ảnh hiện đúng chữ Hán (Nhật, Trung, Đài), chữ Hàn, chữ Thái, chữ kiểu 𝓝𝓮𝓴𝓸 và ký hiệu như ★ ♪, không còn ô vuông
▸ Bảng dài hơn 5 trang có thêm 2 nút nhảy nhanh 5 trang`
        },
        {
            Name: '<:NoaNoted:1247028261847040050> Mod / Owner & những thứ khác',
            Value: `▸ Lệnh mới \`/omikuji-stats-reset\` và \`/howgay-stats-reset\`: xoá thống kê của cả server hoặc của một người, có lưu backup trước khi xoá
▸ \`/announcement\`: chủ bot cũng dùng được, đăng được cả vào thread và chat của kênh voice
▸ Lựa chọn của \`/quick-math-top\`, \`/game-2048\`, \`/game-2048-top\` và \`/minigames\` có thêm tiếng Việt`
        }
    ],

    En: {
        Description: `<:SeiaSip:1244890166116618340> Hello Sensei! In **\`1.5.0\`** the whole channel can play \`/quick-math\` together, and I now draw the leaderboard and the stats as pictures~`,
        Sections: [
            {
                Name: '<:MomoiNi:1260866228671479849> /quick-math - Multiplayer',
                Value: `▸ The command now asks for a \`mode\` instead of a \`difficulty\`: **[Single Player]** or **[Multiplayer]**, the difficulty is picked in a menu
▸ **Multiplayer:** the host picks the difficulty, the time per question (10 - 60 seconds) and the number of questions (10 - 50). The whole channel types answers, the first right one takes the question
▸ Faster answers give more points, then your score is multiplied by your accuracy. A perfect game is \`1000\` points
▸ The final ranking is a picture, the results aren't saved
▸ **Single player:** the game, the score and the \`/quick-math-top\` records work like before`
            },
            {
                Name: '<a:LYG_Star:1084085189174632538> /leaderboard as a picture',
                Value: `▸ Each page is a picture of 10 players, each row on that player's own rank card background
▸ **Global board:** \`scope: [Global]\` adds up everyone's EXP of all servers, global levels have their own (harder) formula
▸ No more shared ranks: with the same EXP, whoever reached it first ranks higher (\`/rank\` counts the same way)`
            },
            {
                Name: '<:LYG_Omikuji:1084322622491344937> /omikuji-stats as a picture',
                Value: `▸ Draws of every tier, the real rate next to the set rate, how many draws one SS / EX card takes on average, and the special cards drawn so far`
            },
            {
                Name: '<:imgay:1356678016348197047> /howgay-stats as a picture',
                Value: `▸ **User:** 4 charts for single and average checks, the last 100 and all time
▸ **Server:** how often each range came out, and every special case
-# "All time" starts from the last 100 results I still had, every check counts from now on`
            },
            {
                Name: '<:CastoriceMelon:1384990166619394089> New welcome / goodbye pictures',
                Value: `▸ Drawn again in the new format: Hifumi greets new members, Noa the ones who come back, and Hoshino says goodbye
▸ **All Factor** now gets a message when someone joins or leaves too`
            },
            {
                Name: '<a:ShirokoSparkle:1230151011205648504> Names & pages',
                Value: `▸ Names in every picture show Han characters (Japanese, Chinese), Korean, Thai, fancy letters like 𝓝𝓮𝓴𝓸 and symbols like ★ ♪ correctly, no more empty boxes
▸ Boards with more than 5 pages have 2 more buttons that jump 5 pages`
            },
            {
                Name: '<:NoaNoted:1247028261847040050> Mods / Owners & the rest',
                Value: `▸ New \`/omikuji-stats-reset\` and \`/howgay-stats-reset\`: delete the stats of the whole server or of one user, a backup is saved first
▸ \`/announcement\`: bot owners can use it too, and it can post in threads and voice channel chats
▸ The choices of \`/quick-math-top\`, \`/game-2048\`, \`/game-2048-top\` and \`/minigames\` also have Vietnamese names`
            }
        ]
    }
}

module.exports = (Changelog)
