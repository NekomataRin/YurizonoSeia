const OmikujiConfig = require('./config')

/*
Every card of /omikuji. Key = name of its picture (Scenes/<Key>.jpg, Thumbs/<Key>.jpg), of its long text (Texts/) and of its count in the
database (`Cards` of Database/Fun/omikuji.js): never rename one. Order = number of the card (1 - 52).
[Place, Time, Fortune, line in Vietnamese, line in English]
*/
const Deck = [
    ['1', 'dawn', '末小吉', 'Uống một ngụm nước đã, rừng sương mù vẫn còn ở đó', 'Have a sip of water first, the misty forest can wait'],
    ['1', 'noon', '半凶', 'Ốc đảo ngay trước mắt, đi mãi vẫn còn ngay trước mắt', 'The oasis is right ahead, and after a long walk it still is'],
    ['1', 'dusk', '小凶', 'Bóng của cột đá dài hơn cả quãng đường vừa đi', 'The pillar\'s shadow is longer than the road behind you'],
    ['1', 'night', '凶', 'Hết cát là hết thế giới, đừng đếm sao mà quên nhìn chân', 'The sand ends and so does the world, so watch your feet'],
    ['1b', 'dawn', '末吉', 'Cát hết từ lúc nào không hay, giày đã ướt sương rồi', 'The sand is gone, and the shoes are wet with mist'],
    ['1b', 'noon', '末小吉', 'Một nửa là nắng, một nửa là sương, đứng giữa thì vừa mát', 'Half sun, half mist, and just cool enough in between'],
    ['1b', 'dusk', '半凶', 'Dấu chân vào rừng thì có, dấu chân ra thì chưa thấy', 'Footprints lead into the forest, none seem to come out'],
    ['1b', 'night', '小凶', 'Sương bò ra khỏi rừng, như muốn xem ai vừa tới', 'Mist creeps out of the forest to see who has arrived'],
    ['2', 'dawn', '半吉', 'Sương sớm che đường, nhưng cũng che luôn cả nỗi sợ', 'Morning mist hides the road, but it hides fear as well'],
    ['2', 'noon', '末吉', 'Nắng lên tới ngọn cây, dưới gốc vẫn còn là đêm', 'The sun is in the treetops, down here it is still night'],
    ['2', 'dusk', '末吉', 'Sương tan thì thấy đường, miễn là đừng chạy', 'The road shows when the mist clears, as long as you don\'t run'],
    ['2', 'night', '末小吉', 'Nghe tiếng thác thì đi ngược lại, nghe tiếng cánh thì đứng yên', 'Hear the water, turn back. Hear wings, stand still'],
    ['2b', 'dawn', '吉', 'Chiếc lá đỏ đầu tiên rơi xuống bậc thang, coi như lời chào', 'The first red leaf lands on the stairs, call it a greeting'],
    ['2b', 'noon', '末吉', 'Đi xuống thì dễ, nhớ đếm bậc để còn đi lên', 'Going down is easy, count the steps for the way back up'],
    ['2b', 'dusk', '半吉', 'Bên này còn xanh, bên kia đã đỏ, bên nào cũng đúng mùa', 'Green on one side, red on the other, both are in season'],
    ['2b', 'night', '末小吉', 'Đèn đá không sáng, nhưng bậc thang thì chưa lừa ai', 'The stone lantern is dark, yet the stairs have never lied'],
    ['3', 'dawn', '吉', 'Phố không người, vậy mà bậc thềm nào cũng sạch lá', 'An empty town, yet every doorstep is swept clean'],
    ['3', 'noon', '半吉', 'Mái ngói thủng một lỗ, vừa đủ cho nắng ghé vào', 'A hole in the roof, just big enough for the sun to visit'],
    ['3', 'dusk', '吉', 'Đèn đã tắt từ lâu, nhưng lá vẫn còn đỏ', 'The lamps went out long ago, but the leaves are still red'],
    ['3', 'night', '末吉', 'Có tiếng chuông nhỏ đi phía sau, đừng quay lại vội', 'A small bell follows behind, don\'t turn around too soon'],
    ['3b', 'dawn', '半吉', 'Nhà bỏ không đã lâu, nhưng đường thì vẫn còn người nhớ', 'The house stands empty, yet someone remembers the road'],
    ['3b', 'noon', '吉', 'Gỗ mục nuôi rừng, chuyện cũ nuôi người', 'Old wood feeds the forest, old stories feed the people'],
    ['3b', 'dusk', '小吉', 'Lá đỏ gặp tre đỏ, không ai chịu nhường ai', 'Red leaves meet red bamboo, and neither gives way'],
    ['3b', 'night', '末吉', 'Tiếng gỗ kêu thôi mà, đi tiếp đi, đừng chạy', 'It\'s only the wood creaking, keep walking, don\'t run'],
    ['4', 'dawn', '吉', 'Tre mọc thẳng vì đêm qua đã chịu gió', 'Bamboo stands straight because it bore the wind last night'],
    ['4', 'noon', '半吉', 'Bóng tre đổi chỗ, người nóng vội sẽ lạc', 'The shadows have moved, and the impatient will get lost'],
    ['4', 'dusk', '小吉', 'Rừng đỏ lên như cháy, nhưng khói thì không có', 'The forest glows like a fire, only without the smoke'],
    ['4', 'night', '小吉', 'Tre đỏ không phải vì cháy, mà vì chưa bao giờ nguội', 'The bamboo isn\'t burning, it just never cooled down'],
    ['4b', 'dawn', '小吉', 'Thuyền nhỏ, biển lặng, đủ chỗ cho một người và một điều ước', 'A small boat, a calm sea, room for one person and one wish'],
    ['4b', 'noon', '中吉', 'Bờ bên kia trông xa, chèo một lúc là tới', 'The far shore looks distant, a little rowing gets you there'],
    ['4b', 'dusk', '小吉', 'Hoàng hôn trả lại cho biển những gì ban ngày đã mượn', 'Dusk gives back to the sea what the day has borrowed'],
    ['4b', 'night', '吉', 'Không thấy người lái đò, nhưng mái chèo vẫn còn ướt', 'No ferryman in sight, but the oar is still wet'],
    ['5', 'dawn', '中吉', 'Thuyền ra khơi sớm, cá còn chưa kịp mơ xong', 'The boats left so early, the fish were still dreaming'],
    ['5', 'noon', '中吉', 'Thủy triều nào rồi cũng quay lại', 'Every tide comes back sooner or later'],
    ['5', 'dusk', '小吉', 'Ghi lại hôm nay đi, ngày mai biển sẽ hỏi', 'Write today down, tomorrow the sea will ask'],
    ['5', 'night', '吉', 'Hải đăng không gọi ai, nó chỉ ở đó', 'The lighthouse calls no one, it is simply there'],
    ['5b', 'dawn', '中吉', 'Qua hết cầu, mùi muối nhường chỗ cho mùi hoa', 'Past the bridge, the smell of salt gives way to blossoms'],
    ['5b', 'noon', '小吉', 'Đứng giữa cầu ngắm hoa cũng được, miễn là đừng chắn lối', 'Stop on the bridge for the blossoms, just don\'t block the way'],
    ['5b', 'dusk', '大吉', 'Cánh hoa trôi ngược về phía kinh thành, cứ đi theo', 'Petals drift upstream to the capital, just follow them'],
    ['5b', 'night', '中吉', 'Trăng dưới nước hay trăng trên trời, nhìn cái nào cũng đẹp', 'The moon above or the one in the water, both are lovely'],
    ['6', 'dawn', '大吉', 'Cánh hoa đầu tiên rơi trúng tay người dậy sớm', 'The first petal falls into the hand of an early riser'],
    ['6', 'noon', '小吉', 'Đường đông vui quá, coi chừng quên mất mình đi đâu', 'Such a lively street, don\'t forget where you were going'],
    ['6', 'dusk', '中吉', 'Lồng đèn lên rồi, bậc thang nào cũng dẫn về nhà', 'The lanterns are lit, and every stairway leads home'],
    ['6', 'night', '大吉', 'Đêm nay cả kinh thành cùng thức để chờ hoa', 'Tonight the whole capital stays awake for the blossoms'],
    ['6b', 'dawn', '中吉', 'Mực còn chưa khô, người viết chắc vừa mới đứng dậy', 'The ink is still wet, the writer must have just left'],
    ['6b', 'noon', '吉', 'Sách nhiều quá thì cứ rút bừa một cuốn, sẽ trúng cuốn cần', 'So many books: pick any, it will be the one you need'],
    ['6b', 'dusk', '小吉', 'Nắng chiều dừng ở trang đang viết dở, viết nốt đi', 'The evening sun rests on a half written page, finish it'],
    ['6b', 'night', '大吉', 'Đêm nào trong điện cũng có một ngọn đèn chờ người về', 'Every night one lamp in the hall waits for someone to return'],
    ['7', 'far', '凶', 'Từ đây nhìn sang, cánh cổng bé như một dấu chấm hết', 'From here the gate is as small as a full stop'],
    ['7', 'ash', '末凶', 'Tro rơi không tiếng động, như tuyết của một nơi khác', 'The ash falls without a sound, like snow from elsewhere'],
    ['7', 'ember', '大凶', 'Đất nứt ra, dưới đó có thứ gì vẫn còn thở', 'The ground has split, and something below is still breathing'],
    ['7', 'front', '大凶', 'Cửa đóng không phải để nhốt, mà để người ta khỏi vào', 'It isn\'t shut to keep something in, but to keep you out']
]

// The character cards, in the order of the trip. ■ = a hidden character (Rin's cat form keeps her surname to herself, owner's idea)
const Characters = [
    { Key: 'hikaru', Kanji: '霧光', Name: 'Kiri Hikaru', Short: 'Hikaru', Place: '2', Fortune: '奇縁', vi: 'Đại Tengu dẫn đường', en: 'Great Tengu, the guide' },
    { Key: 'neko', Kanji: '■■鈴', Name: '■■■■■■■ Rin', Short: 'Rin', Place: '3', Fortune: '奇縁', vi: 'Hướng dẫn viên phố cổ', en: 'Guide of the old town', Note: { vi: 'hỏi họ thì chỉ cười', en: 'won\'t tell the surname' } },
    { Key: 'akira', Kanji: '星崎明', Name: 'Hoshizaki Akira', Short: 'Akira', Place: '4', Fortune: '奇縁', vi: 'Thủ lĩnh tộc Oni', en: 'Leader of the Oni' },
    { Key: 'nakao', Kanji: '中尾光雄', Name: 'Nakao Mitsuo', Short: 'Nakao', Place: '5', Fortune: '奇縁', vi: 'Nhà nghiên cứu biển', en: 'Marine researcher' },
    { Key: 'youko', Kanji: '金宮妖子', Name: 'Kinomiya Youko', Short: 'Youko', Place: '6b', Fortune: '奇縁', vi: 'Người trông coi Nanaoden', en: 'Keeper of Nanaoden' },
    { Key: 'fox', Kanji: '雪空鈴', Name: 'Yukizora Rin', Short: 'Yukizora Rin', Place: '6b', Fortune: '神託', vi: 'Chủ nhân thật sự của Nanaoden', en: 'True master of Nanaoden', Note: { vi: 'hướng về 終焉門 Chung Yên Môn', en: 'facing 終焉門 Gate of the End' }, Plate: 'snow' }
]

const Cards = [
    ...Deck.map(([Place, Time, Fortune, vi, en], i) => ({ Key: `${Place}-${Time}`, No: i + 1, Of: Deck.length, Place, Time, Fortune, vi, en })),
    ...Characters.map((c, i) => ({ ...c, No: i + 1, Of: Characters.length, Character: true }))
]

// Chance (%) of every card: the rare ones from config.js, the normal ones share the rest evenly
const Rare = Cards.reduce((n, c) => n + (OmikujiConfig.Chances[c.Fortune] ?? 0), 0)
for (const c of Cards) c.Chance = OmikujiConfig.Chances[c.Fortune] ?? (100 - Rare) / Deck.length

const FindCard = (key) => Cards.find(c => c.Key === key) ?? null

// One draw: a number from 0 to 100, the card it falls on
function DrawCard(random = Math.random) {
    let roll = random() * 100
    return Cards.find(c => (roll -= c.Chance) < 0) ?? Cards[0]
}

module.exports = { Cards, FindCard, DrawCard }
