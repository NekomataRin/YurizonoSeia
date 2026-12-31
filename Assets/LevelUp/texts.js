const Peek = '<:SeiaPeek:1244890461592621147>', Ehem = '<:seiaehem:1244128370669650060>', Heh = '<:seiaheh:1244128244664504392>', Sip = '<:SeiaSip:1244890166116618340>', Smug = '<:SeiaSmug:1250768503431233616>'

/*
What Seia says when somebody levels up (Functions/Ranking/level-up.js), in the language of that person. One at random:
- Normal: any level
- Tier: the level starts a new osu! tier ({tier})
- Position: a server level with a stamp of /stamp-book = a new position in the sect ({realm} = its name, {note} = what Seia says about it in
  Assets/Achievements/notes.js)
- Realm: the same for a global level = a new realm of cultivation
- Role: a new role without a level up (the total EXP roles)
- Rating: how Seia judges their cultivation, per realm (key = the global level it starts at, like the global stamps of /stamp-book)
- Peak: the same on the last global level of a realm ({next} = the realm after it)
{name} = the member. Everybody reads it: Seia talks about them, "Sensei" is fine too
*/
module.exports = {
    vi: {
        Normal: [
            `${Sip} Em vừa rót xong chén trà thì {name} đã lên level rồi.`,
            `${Peek} Đêm qua em mơ thấy {name} lên level. Mở mắt ra thì đúng thật luôn.`,
            `${Ehem} E hèm... Theo lời tiên tri của em, {name} sẽ lên level ngay bây giờ. Thấy chưa?`,
            `${Heh} {name} lại lên level nữa rồi. Cứ đà này em đuổi theo không kịp mất.`,
            `${Smug} Em biết thế nào {name} cũng lên level mà. Em không ngạc nhiên chút nào đâu... chắc vậy.`,
            `${Sip} Nói chuyện nhiều vậy mà không khát sao? Chúc mừng {name} lên level, uống chút trà đi nè.`,
            `${Peek} Suỵt... có nghe thấy gì không? Tiếng {name} lên level đó.`,
            `${Heh} Em mới ngủ gật có một chút mà {name} đã lên level mất tiêu.`,
            `${Ehem} Cuốn sổ của em có thêm một dòng mới: hôm nay, {name} lên level.`,
            `${Peek} Trời đẹp, trà ngon, và {name} thì lên level. Một ngày tốt lành.`
        ],
        Tier: [
            `${Heh} Viền level của {name} vừa đổi sang màu **{tier}**. Hợp lắm đó, Sensei!`,
            `${Smug} Chào mừng {name} tới bậc **{tier}**. Ghế em để dành sẵn rồi đây.`,
            `${Peek} Có gì đó lấp lánh quá... À, là {name} vừa lên bậc **{tier}**.`
        ],
        Position: [
            `${Heh} Chiêng trống nổi lên! {name} vừa được thăng làm **{realm}**!\n-# {note}`,
            `${Ehem} Tông môn có thông báo: kể từ hôm nay, {name} chính thức là **{realm}** của server này!\n-# {note}`
        ],
        Realm: [
            `${Heh} Trời đất rung chuyển! {name} vừa đột phá cảnh giới: **{realm}**!\n-# {note}`,
            `${Ehem} Linh khí bốn phương xoáy lại một chỗ... {name} đã bước vào **{realm}**!\n-# {note}`
        ],
        Role: [
            `${Peek} {name} vừa chạm tới một cột mốc mới, em có quà đây.`
        ],
        Rating: {
            1: [
                'Linh căn tốt, chỉ là còn hơi ham chơi.',
                'Hít thở đều rồi đó. Mai nhớ quay lại tu tiếp nha.',
                'Mới nhập môn mà đã nói nhiều thế này, tiềm năng lớn lắm.'
            ],
            5: [
                'Căn cơ vững như cái bàn trà của em.',
                'Tiến bộ đều, chưa thấy dấu hiệu tẩu hỏa nhập ma.',
                'Nền thì có rồi, giờ chỉ cần kiên nhẫn thôi.'
            ],
            10: [
                'Kim đan tròn và sáng, em suýt thả nhầm vào chén trà.',
                'Khí tức ổn định, gõ phím nghe có tiếng gió.',
                'Đủ sức một mình đi dạo trong server lúc nửa đêm.'
            ],
            15: [
                'Nguyên Anh khỏe mạnh, chỉ có giờ ngủ là lệch.',
                'Nói một câu mà cả kênh phải ngoảnh lại.',
                'Tu vi cao rồi, nhưng vẫn phải ăn sáng nhé.'
            ],
            20: [
                'Thần thức phủ khắp mọi server, ai nói gì cũng biết.',
                'Tâm tĩnh như mặt hồ, cho tới khi có người ping.',
                'Tới cảnh giới này mà vẫn khiêm tốn, em cho điểm cao.'
            ],
            25: [
                'Đã hòa vào hư không, có lúc em tưởng kênh chat không có ai.',
                'Chưa thấy gõ mà tin nhắn đã hiện. Em chưa giải thích được.',
                'Đạo tâm thì vững, giờ giấc thì hư thật.'
            ],
            30: [
                'Người và bàn phím là một, tách ra là mất nửa công lực.',
                'Thân pháp nhanh tới mức em trả lời không kịp.',
                'Gom hết các server lại chắc cũng chỉ có vài người tới được đây.'
            ],
            35: [
                'Thiên lôi đánh hoài mà không trúng. Em nghi là trời cũng nể.',
                'Qua được kiếp này thì kiếp mạng lag cũng qua được.',
                'Cháy xém một chút thôi, đạo tâm vẫn còn nguyên.'
            ],
            40: [
                'Đã là bậc tiền bối rồi. Em đang ngồi thẳng lưng đây.',
                'Một lời nói ra là đệ tử chép lại thành kinh.',
                'Em không còn gì để dạy nữa. Còn trà thì em vẫn pha.'
            ],
            50: [
                'Không đo được nữa, dụng cụ của em bốc khói rồi.',
                'Trên trời có wifi không? Nhớ nhắn tin về cho em nha.',
                'Em xin phép ngừng đánh giá, từ giờ chỉ ngước nhìn thôi.'
            ]
        },
        Peak: [
            'Khí tức cuồn cuộn rồi... sắp đột phá **{next}** đó!',
            'Bình cảnh đã lung lay, thêm chút nữa là tới **{next}**.',
            'Con dấu **{next}** em chuẩn bị sẵn rồi, còn chờ gì nữa.'
        ]
    },
    en: {
        Normal: [
            `${Sip} I had just poured my tea, and {name} already leveled up.`,
            `${Peek} I dreamed of {name} leveling up last night. I open my eyes, and here it is.`,
            `${Ehem} Ahem... My prophecy says that {name} will level up right about now. See?`,
            `${Heh} {name} leveled up again. At this pace I can't keep up anymore.`,
            `${Smug} I knew {name} would level up. I'm not surprised at all... probably.`,
            `${Sip} All that talking, and you're not thirsty? Congratulations, {name}, have some tea.`,
            `${Peek} Shh... do you hear that? It's the sound of {name} leveling up.`,
            `${Heh} I only dozed off for a moment, and {name} leveled up already.`,
            `${Ehem} A new line in my notebook: today, {name} leveled up.`,
            `${Peek} Nice weather, good tea, and {name} leveled up. A fine day.`
        ],
        Tier: [
            `${Heh} The level frame of {name} turned **{tier}**. It suits you, Sensei!`,
            `${Smug} Welcome to **{tier}**, {name}. I kept a seat for you.`,
            `${Peek} Something is sparkling... Ah, {name} just reached **{tier}**.`
        ],
        Position: [
            `${Heh} Gongs and drums! {name} was promoted to **{realm}**!\n-# {note}`,
            `${Ehem} An announcement of the sect: from today on, {name} holds the position of **{realm}** on this server!\n-# {note}`
        ],
        Realm: [
            `${Heh} Heaven and earth are shaking! {name} broke through to a new realm: **{realm}**!\n-# {note}`,
            `${Ehem} The qi of all four directions gathers in one place... {name} has entered **{realm}**!\n-# {note}`
        ],
        Role: [
            `${Peek} {name} reached a new milestone, and I have a gift.`
        ],
        Rating: {
            1: [
                'Good spiritual roots, just a little playful.',
                'The breathing is steady now. Come back and train tomorrow.',
                'This talkative as a beginner? Great potential.'
            ],
            5: [
                'A foundation as solid as my tea table.',
                'Steady progress, no sign of going berserk.',
                'The base is there. All it takes now is patience.'
            ],
            10: [
                'A round and shiny core. I almost dropped it in my tea.',
                'A stable aura. There is wind in that typing.',
                'Strong enough to walk the server alone at midnight.'
            ],
            15: [
                'A healthy nascent soul. Only the sleep schedule is off.',
                'One sentence, and the whole channel looks up.',
                'High cultivation, but breakfast is still needed.'
            ],
            20: [
                'A divine sense that covers every server. Nothing goes unheard.',
                'A mind as calm as a lake, until somebody pings.',
                'Still humble at this realm. High marks from me.'
            ],
            25: [
                'One with the void. Sometimes I think the channel is empty.',
                'Messages appear before the typing does. I can\'t explain it yet.',
                'The heart is firm. The daily schedule is the real void.'
            ],
            30: [
                'One with the keyboard. Take it away, and half the power is gone.',
                'So quick that I can\'t answer in time.',
                'Count all servers together, and only a few people ever get here.'
            ],
            35: [
                'The thunder keeps missing. I think heaven is being polite.',
                'Whoever survives this can survive the lag too.',
                'A little burnt, but the heart is intact.'
            ],
            40: [
                'An elder now. I\'m sitting up straight.',
                'One word, and the disciples write it down.',
                'I have nothing left to teach. I still make the tea, though.'
            ],
            50: [
                'Beyond measure. My instruments are smoking.',
                'Is there wifi in heaven? Write to me sometimes.',
                'I\'ll stop rating now, and just look up.'
            ]
        },
        Peak: [
            'The aura is surging... a breakthrough to **{next}** is close!',
            'The bottleneck is cracking. Just a little more to **{next}**.',
            'The seal of **{next}** is ready. What are you waiting for?'
        ]
    }
}
