const { Places } = require('../Omikuji/config')
const { Cards } = require('../Omikuji/cards')

/*
/lore: LazyTale in short, in the order of its menu. Source = the posts of the forum "big-project-kinda" on Lazy Gang (written in 2024 - 2025, partly
with an old AI), corrected to what /omikuji shows today: names of places and characters come from Assets/Omikuji, never typed here.
A section = { Key, Emoji, vi / en: [name, line in the menu], Pages }, a page = {
    Kanji?, vi / en: { Title?, Sub?, Text }     Place / Card = takes its title from that place / character card of /omikuji
    Scene: a picture of Assets/Omikuji/Scenes without a character, or 'map'
    Card: the character's own picture is only shown to those who met them in /omikuji (owner's rule, like /omikuji-stats), the Scene until then
    By: who wrote it (user ID): with a Card it's their character, they always see its picture and get its stamp. Color
}
At most ~1400 characters a page: it's a summary. No birthday, height or allergies of Rin here: they are the owner's real ones.
*/
const P = (key) => `**${Places[key].vi}**`, E = (key) => `**${Places[key].en}**`
const N = (key) => `**${Cards.find(c => c.Key === key).Name}**`
const Colors = { sand: '#e0a93f', mist: '#5bb398', red: '#e2533f', bamboo: '#f07a35', sea: '#3f8ddb', blossom: '#f48fc0', stone: '#9a8cb8', world: '#8fb4ff' }

module.exports = [
    {
        Key: 'world', Emoji: '1084085941821513789', vi: ['Thế Giới', 'Bản đồ, và thế giới có trước nó'], en: ['The World', 'The map, and the world before this one'],
        Pages: [
            {
                Kanji: '微睡郷', Scene: 'map', Color: Colors.world,
                vi: {
                    Title: 'Vi Thụy Hương', Sub: 'Madoromi-kyō',
                    Text: `Cái tên nghĩa là "xứ sở của giấc ngủ lơ mơ". Dân ở đây quen gọi nó là **LazyGang**, nghe là biết họ siêng tới cỡ nào rồi.

Con người và youkai sống chung dưới một bầu trời. Bên này còn đèn đá và làng mái tranh, qua một vịnh biển đã là hải đăng, đèn dầu và phòng nghiên cứu.

Thế giới này được dựng lại trên phần còn sót của một thế giới cũ đã bị phá hủy. Cư dân bây giờ chính là những người sống sót sau cùng của nơi đó.

Muốn đi hết thì đi từ Tây sang Đông, qua **7 vùng đất** và **5 con đường** nối chúng lại, từ ${P('1')} tới ${P('7')}. Còn chỗ \`？？？\` trên bản đồ là gì thì Sensei xem trang sau nhé.`
                },
                en: {
                    Title: 'Land of Slumber', Sub: 'Madoromi-kyō',
                    Text: `The name means "home of a light sleep". The people here just call it **LazyGang**, which tells you how hard they work.

Humans and youkai live under one sky. On this side there are stone lanterns and thatched villages, across the bay a lighthouse, oil lamps and a laboratory.

This world was rebuilt on what was left of an old one that had been destroyed. The people of today are the last survivors of that place.

The whole trip goes from West to East, through **7 regions** and the **5 roads** between them, from the ${E('1')} to the ${E('7')}. And the \`？？？\` on the map? Turn the page, Sensei.`
                }
            },
            {
                Scene: '7-far', Color: Colors.stone,
                vi: {
                    Title: 'KonoIce', Sub: 'Thế giới cũ',
                    Text: `Trước LazyGang từng có một thế giới khác tên là **KonoIce**. Nó chìm trong hỗn loạn, và người tự tay kết thúc nó là **Rin**. Vì sao phải làm tới mức ấy thì Rin chưa kể với ai, chỉ nói là có lí do riêng.

Về KonoIce giờ chỉ còn đúng một địa danh được nhắc lại: **Đồng Băng Rực Cháy**.

Nguồn cơn của sự hỗn loạn thì không mất hẳn. Nó còn đó dưới hình một bóng đen không rõ mặt, đi tìm người chịu nghe nó nói.

Tàn tích của thế giới cũ vẫn thấy được ở ${P('7')}. Người ta đoán phần còn lại nằm sau cánh cổng, mà cổng thì chưa ai mở.`
                },
                en: {
                    Title: 'KonoIce', Sub: 'The old world',
                    Text: `Before LazyGang there was another world called **KonoIce**. It drowned in chaos, and the one who ended it was **Rin**. Why it had to go that far, Rin has never told anyone: "personal reasons", that's all.

Only one place of KonoIce is still remembered by name: the **Burning Ice Plain**.

The source of that chaos isn't gone for good. It is still around as a black shadow without a face, looking for somebody who will listen.

The ruins of the old world can still be seen at the ${E('7')}. The rest is said to lie behind the gate, and nobody has ever opened it.`
                }
            }
        ]
    },
    {
        Key: 'regions', Emoji: '900881584121610300', vi: ['Vùng Đất', '7 vùng đất và Nanaoden'], en: ['Regions', 'The 7 regions and Nanaoden'],
        Pages: [
            {
                Place: '1', Scene: '1-noon', Color: Colors.sand,
                vi: { Sub: 'Vùng đất thứ 1', Text: `Rìa phía Tây của thế giới, nơi mọi chuyến đi bắt đầu. Hết cát là hết đất: đứng ở mép nhìn xuống chỉ còn mây và mấy tảng đá trôi lơ lửng.

Gọi là sa mạc nhưng không khắc nghiệt tới mức không sống nổi, giữa cát vẫn có một ốc đảo xanh. Những cột đá gãy quanh đó là đồ của thế giới cũ, tới giờ chưa ai dọn.

▸ **Đi tiếp:** ${P('1b')}` },
                en: { Sub: 'Region 1', Text: `The western edge of the world, where every journey begins. Where the sand ends, the land ends too: look down and there are only clouds and a few drifting rocks.

It is a desert, but not a cruel one, there is even a green oasis in the middle of it. The broken pillars around it belong to the old world. Nobody has cleaned them up yet.

▸ **Next:** ${E('1b')}` }
            },
            {
                Place: '2', Scene: '2-dusk', Color: Colors.mist,
                vi: { Sub: 'Vùng đất thứ 2', Text: `Khu rừng xanh quanh năm, ẩm tới mức sương không bao giờ tan hẳn. Lạc ở đây là chuyện thường, may là có một Đại Tengu tốt bụng hay dẫn đường: ${N('hikaru')}.

Đứng trên tảng đá cạnh thác nước mà nhìn xuống sẽ thấy cả khu phố cũ đỏ rực lá phong. Đó là chặng kế tiếp.

▸ **Đi tiếp:** ${P('2b')}` },
                en: { Sub: 'Region 2', Text: `A forest that stays green all year, so damp that the mist never really lifts. Getting lost here is normal. Luckily a kind Great Tengu likes to show people the way: ${N('hikaru')}.

From the rock beside the waterfall you can see the whole old town below, red with maple leaves. That is the next stop.

▸ **Next:** ${E('2b')}` }
            },
            {
                Place: '3', Scene: '3-dusk', Color: Colors.red,
                vi: { Sub: 'Vùng đất thứ 3', Text: `Một thành phố cổ giờ chỉ còn di tích: nhà sập mỗi căn một kiểu, lá phong mọc trùm lên tất cả, riêng cổng torii đỏ vẫn đứng đó. Đèn đá hai bên đường không bao giờ sáng, vì đâu còn ai ở lại để thắp.

Vậy mà bậc thềm nào cũng sạch lá, và khách tham quan thì chưa bao giờ thiếu. Hỏi ra mới biết có một hướng dẫn viên tự phong, hai đuôi, hay lui tới nơi này.

▸ **Đi tiếp:** ${P('3b')}` },
                en: { Sub: 'Region 3', Text: `An ancient city, only ruins now: every house has collapsed in its own way, maples grow over all of it, and only the red torii still stands. The stone lanterns along the road are never lit, because nobody is left to light them.

And yet every doorstep is swept clean, and there are always visitors. It turns out that a self-appointed guide with two tails likes to hang around here.

▸ **Next:** ${E('3b')}` }
            },
            {
                Place: '4', Scene: '4-night', Color: Colors.bamboo,
                vi: { Sub: 'Vùng đất thứ 4', Text: `Rừng tre lâu đời nằm sau thành phố cổ. Thân tre đỏ như đang cháy, nhưng không hề có khói. Giữa rừng là ngôi làng của tộc Oni, cùng một tảng đá thiêng quấn dây thừng shimenawa.

Làng từng bị người ngoài tràn vào đốt phá, nhiều người không qua khỏi. Từ đó, ai muốn vào đây đều phải qua mắt thủ lĩnh ${N('akira')} trước đã.

▸ **Đi tiếp:** ${P('4b')}` },
                en: { Sub: 'Region 4', Text: `An old bamboo forest behind the ancient city. The stems are as red as fire, but there is never any smoke. In the middle lies the village of the Oni, and a sacred rock with a shimenawa rope around it.

Outsiders once broke in and burned the village, and many didn't survive. Since then, whoever wants to enter has to get past its leader first: ${N('akira')}.

▸ **Next:** ${E('4b')}` }
            },
            {
                Place: '5', Scene: '5-dusk', Color: Colors.sea,
                vi: { Sub: 'Vùng đất thứ 5', Text: `Thành phố hiện đại nhất thế giới này: tường trắng, mái ngói xanh, ngọn hải đăng xây theo dáng đèn đá và một cổng torii đỏ đứng giữa biển.

Du khách tới vì bãi biển, còn các nhà nghiên cứu tới vì những thứ nằm dưới nó. Phòng nghiên cứu nhìn thẳng ra vịnh là của ${N('nakao')}, từ cửa sổ thấy được cả đồi anh đào ở bờ bên kia.

▸ **Đi tiếp:** ${P('5b')}` },
                en: { Sub: 'Region 5', Text: `The most modern city of this world: white walls, blue roofs, a lighthouse shaped like a stone lantern and a red torii standing in the sea.

Travellers come for the beach, researchers for what lies beneath it. The laboratory that looks straight over the bay belongs to ${N('nakao')}. From its window you can see the hills of cherry trees on the other shore.

▸ **Next:** ${E('5b')}` }
            },
            {
                Place: '6', Scene: '6-dawn', Color: Colors.blossom,
                vi: { Sub: 'Vùng đất thứ 6', Text: `Trung tâm của thế giới. Đại lộ rộng, nhà gỗ xếp hàng, và anh đào trồng khắp thành phố, đứng đâu cũng có cánh hoa rơi trúng người.

Trên cao là ${P('6b')}, ở chỗ nào trong kinh thành cũng nhìn thấy. Việc cai quản nơi này do ${N('youko')} lo hết, còn chủ nhân thật sự thì... ít khi có mặt.

▸ **Ghé vào:** ${P('6b')}` },
                en: { Sub: 'Region 6', Text: `The centre of the world. Wide avenues, rows of wooden houses, and cherry trees all over the city: wherever you stand, a petal will land on you.

High above it stands the ${E('6b')}, visible from every street. ${N('youko')} takes care of running the capital, and its true master... is rarely around.

▸ **Step inside:** ${E('6b')}` }
            },
            {
                Place: '6b', Scene: '6b-dusk', Color: Colors.blossom,
                vi: { Sub: 'Bên trong vùng đất thứ 6', Text: `Tòa điện nhiều tầng trên núi, nhìn xuống cả kinh thành. Tên của nó lấy từ bảy cái đuôi của chủ nhân.

Chủ nhân đó giao điện lại cho ${N('youko')} rồi đi chơi mất, nên bên trong giờ là một phòng sách khổng lồ: sách xếp tới trần, giấy chất thành đống, mực còn chưa khô, và mấy quả chanh để ngay bên cạnh.

Nghe nói có đêm người ta thấy ai đó ngồi trên mái điện, mặt hướng về ${P('7')}.

▸ **Đi tiếp:** ${P('7')}` },
                en: { Sub: 'Inside region 6', Text: `A hall of many storeys on the mountain, looking down on the whole capital. It is named after the seven tails of its master.

That master left the place to ${N('youko')} and went off to have fun, so inside it has become one huge library: books up to the ceiling, piles of paper, ink that is still wet, and a few lemons right beside it.

They say that on some nights somebody sits on the roof, facing the ${E('7')}.

▸ **Next:** ${E('7')}` }
            },
            {
                Place: '7', Scene: '7-front', Color: Colors.stone,
                vi: { Sub: 'Vùng đất thứ 7', Text: `Gọi là cổng, nhưng thật ra là cả một vùng đất chết: tàn tích của thế giới cũ, với cột gãy, cầu đá đổ, cây khô và tro rơi như tuyết. Thời gian ở đây đứng yên, không có sáng cũng chẳng có tối. Rất ít người đặt chân tới được.

Ở giữa là một cánh cổng chưa từng mở. Nó đóng không phải để nhốt thứ gì, mà để người ta khỏi vào.

Mọi chuyến đi đều kết thúc ở đây. Kết thúc thế nào thì Sensei xem phần **Cốt Truyện** nhé.` },
                en: { Sub: 'Region 7', Text: `It is called a gate, but really it is a whole dead land: the ruins of the old world, with broken pillars, fallen stone bridges, dry trees and ash that falls like snow. Time stands still here, there is neither day nor night. Very few people ever get this far.

In the middle stands a gate that has never been opened. It isn't shut to keep something in, but to keep people out.

Every journey ends here. How it ends is told in **The Story**, Sensei.` }
            }
        ]
    },
    {
        Key: 'roads', Emoji: '1247028616609534072', vi: ['Con Đường', '5 con đường nối các vùng đất'], en: ['Roads', 'The 5 roads between the regions'],
        Pages: [
            {
                Place: '1b', Scene: '1b-dawn', Color: Colors.sand,
                vi: { Sub: `Từ ${Places['1'].vi} tới ${Places['2'].vi}`, Text: `Đồng cỏ nằm giữa sa mạc và rừng: một nửa là nắng, một nửa là sương, mà sương thì cứ bò dần ra phía cát. Có con suối chảy từ chân thác xuống, đi ngược dòng là tới bìa rừng.` },
                en: { Sub: `From the ${Places['1'].en} to the ${Places['2'].en}`, Text: `A meadow between the desert and the forest: half of it is sun, half of it is mist, and the mist keeps creeping towards the sand. A stream comes down from the waterfall. Follow it upwards and you reach the edge of the forest.` }
            },
            {
                Place: '2b', Scene: '2b-dusk', Color: Colors.mist,
                vi: { Sub: `Từ ${Places['2'].vi} tới ${Places['3'].vi}`, Text: `Con dốc lát đá đi từ rừng xuống phố cổ. Bên này cây còn xanh, bên kia lá phong đã đỏ. Từ cây đèn đá bên đường trở đi thì không còn ngọn đèn nào sáng nữa.` },
                en: { Sub: `From the ${Places['2'].en} to the ${Places['3'].en}`, Text: `A paved slope from the forest down to the old town. The trees are still green on one side and maple red on the other. From the stone lantern beside the road onwards, no lamp is ever lit.` }
            },
            {
                Place: '3b', Scene: '3b-noon', Color: Colors.red,
                vi: { Sub: `Từ ${Places['3'].vi} tới ${Places['4'].vi}`, Text: `Lối đi giữa mấy căn nhà cuối cùng của phố cổ và rừng tre. Gỗ mục nằm dọc hai bên, lá phong đỏ rơi đầy gốc tre đỏ. Đi ban đêm mà nghe tiếng kẽo kẹt thì chỉ là gỗ kêu thôi, đừng chạy.` },
                en: { Sub: `From the ${Places['3'].en} to the ${Places['4'].en}`, Text: `The way between the last houses of the old town and the bamboo forest. Decayed wood lies on both sides, red leaves cover the feet of the red bamboo. If something creaks at night, it's only the wood. Don't run.` }
            },
            {
                Place: '4b', Scene: '4b-noon', Color: Colors.bamboo,
                vi: { Sub: `Từ ${Places['4'].vi} tới ${Places['5'].vi}`, Text: `Bãi biển ngay sau rừng tre, có một chiếc thuyền nhỏ buộc sẵn. Không ai thấy người lái đò bao giờ, nhưng mái chèo lúc nào cũng còn ướt.

Nghe nói ${N('akira')} hay ngồi thuyền một mình những khi muốn yên tĩnh. Có khi nào...` },
                en: { Sub: `From the ${Places['4'].en} to the ${Places['5'].en}`, Text: `A beach right behind the bamboo forest, with a small boat tied up and ready. Nobody has ever seen the ferryman, but the oar is always wet.

They say ${N('akira')} likes to sit in a boat alone when it's time for some peace and quiet. Could it be...` }
            },
            {
                Place: '5b', Scene: '5b-dusk', Color: Colors.blossom,
                vi: { Sub: `Từ ${Places['5'].vi} tới ${Places['6'].vi}`, Text: `Cây cầu đỏ cong cong dẫn vào kinh đô. Qua hết cầu thì mùi muối biển nhường chỗ cho mùi hoa. Cánh anh đào trên kênh lại trôi ngược về phía kinh thành, cứ đi theo chúng là không lạc.` },
                en: { Sub: `From the ${Places['5'].en} to the ${Places['6'].en}`, Text: `The curved red bridge into the capital. Once you are across, the smell of salt gives way to blossoms. The petals on the canal drift upstream, towards the city. Follow them and you can't get lost.` }
            }
        ]
    },
    {
        Key: 'characters', Emoji: '1415972493352632331', vi: ['Nhân Vật', 'Những người Sensei sẽ gặp trên đường'], en: ['Characters', 'The people you meet on the way'],
        Pages: [
            {
                Scene: '1-dusk', Color: Colors.sand, By: ['751225225047179324'],
                vi: { Title: 'Nakayama Kazuki', Sub: 'Người nắm giữ vận mệnh', Text: `Tỉnh dậy giữa sa mạc ở rìa thế giới, không biết vì sao mình lại nằm đó. Kazuki cũng chưa biết rằng mình là người quyết định được vận mệnh của cả nơi này.

Đi qua mỗi vùng đất, cậu để lại một trong hai thứ: hy vọng, hoặc tuyệt vọng. Để lại thứ nào là do cậu chọn.` },
                en: { Title: 'Nakayama Kazuki', Sub: 'The one who holds fate', Text: `He wakes up in the desert at the edge of the world without knowing how he got there. He also doesn't know yet that the fate of this whole place is his to decide.

In every region he passes, he leaves one of two things behind: hope or despair. Which one is up to him.` }
            },
            {
                Card: 'hikaru', Scene: '2-noon', Color: Colors.mist, By: ['912514337602666526'],
                vi: { Text: `Sống trong căn nhà nhỏ sâu giữa rừng sương, nơi lúc nào cũng có nhạc, tranh tự vẽ và bạn bè ghé chơi. Hikaru yêu tự do, nói thẳng tới mức gây sốc, và luôn đứng về phía kẻ yếu. Ai lạc trong rừng thường được cô dẫn ra tới tận phố cổ.

▸ **Sức mạnh:** gọi sương mù, điều khiển gió, thấy trước tương lai gần, nói chuyện được với linh hồn và muông thú. Từng có thời là chiến thần
▸ **Điểm yếu:** bốc đồng, ghét thua, dễ bị cảm xúc của người khác kéo theo
▸ **Bên lề:** mê thử món mới và vẽ graffiti. Đông bạn vậy mà vẫn có lúc thấy cô đơn` },
                en: { Text: `She lives in a small house deep in the misty forest, always full of music, her own paintings and friends. Hikaru loves freedom, says shocking things without blinking, and always sides with the weak. Whoever gets lost in the forest is usually led out by her, all the way to the old town.

▸ **Powers:** calls the mist, commands the wind, sees the near future, talks to spirits and animals. She was once called a god of war
▸ **Weaknesses:** acts before thinking, hates losing, easily swept along by the feelings of others
▸ **On the side:** loves new dishes and graffiti. So many friends, and still lonely at times` }
            },
            {
                Card: 'neko', Scene: '3-night', Color: Colors.red, By: ['751225225047179324'],
                vi: { Text: `Hướng dẫn viên tự phong của phố cổ: tóc đen, hai đuôi, đôi mắt đỏ sáng rực trong đêm. Vui tính và thích chơi khăm khách qua đường, nhưng chưa bao giờ thật sự hại ai, và luôn đặt lẽ phải lên trước. Hỏi tới họ thì Rin chỉ cười.

▸ **Sức mạnh:** điều khiển bóng tối, tạo ảo ảnh, trò chuyện và nhờ cậy linh hồn, học từ tộc mèo Kasha
▸ **Quen biết:** hay chọc Akira tới phát cáu, vậy mà hai bên vẫn là bạn
▸ **Bên lề:** thứ Rin giấu không chỉ là cái họ. Xem tới ${N('fox')} là Sensei hiểu` },
                en: { Text: `The self-appointed guide of the old town: black hair, two tails, red eyes that glow at night. Cheerful, and fond of playing tricks on travellers, but never one to really hurt anybody, and justice always comes first. Ask for the surname and Rin only smiles.

▸ **Powers:** commands the dark, weaves illusions, talks to spirits and asks them for help, learned from the Kasha, another clan of cats
▸ **Friends:** teases Akira until she snaps, and they are friends all the same
▸ **On the side:** the surname isn't the only thing Rin hides. You'll see when you get to ${N('fox')}` }
            },
            {
                Card: 'akira', Scene: '4-dusk', Color: Colors.bamboo, By: ['980548454231203975'],
                vi: { Text: `Hơn 2000 tuổi. Hồi nhỏ Akira hoạt bát lắm, nhưng bị giữ trong nhà để học phép nên chỉ được ngắm làng qua cửa sổ. Rồi người ngoài tràn vào, làng chìm trong lửa. Gia đình cô sống sót, nhiều người khác thì không.

Từ đó Akira lạnh lùng hẳn, và thề sẽ không để chuyện ấy lặp lại. Sự dịu dàng ngày trước vẫn còn, chỉ là ít ai được thấy.

▸ **Sức mạnh:** lửa, kiếm thuật và nghề rèn học từ cha mẹ. Ở dạng Oni thì cao hơn, da đỏ, mọc một sừng, thanh kiếm đỏ trên lưng cũng bốc cháy theo
▸ **Điểm yếu:** nước, và những trận đánh dài
▸ **Bên lề:** mê ăn đào. Là thủ lĩnh mà lễ hội nào của làng cũng trốn` },
                en: { Text: `More than 2000 years old. Akira was a lively child, but she was kept inside to study magic and only knew her village through the window. Then outsiders came, and the village went up in flames. Her family survived, many others didn't.

She has been cold ever since, and swore that it would never happen again. The gentle girl is still in there, only few get to see her.

▸ **Powers:** fire, the sword, and the art of forging she learned from her parents. In her Oni form she is taller, with red skin and one horn, and the red sword on her back burns too
▸ **Weaknesses:** water, and long fights
▸ **On the side:** loves peaches. The leader of the village, and she skips every one of its festivals` }
            },
            {
                Card: 'nakao', Scene: '5-noon', Color: Colors.sea, By: ['1185196954561560616'],
                vi: { Text: `28 tuổi, nhà hải dương học được tin cậy nhất thế giới này. Nakao điềm tĩnh, khéo nói chuyện, nhưng thích làm việc một mình để khỏi bị ai làm phiền. Anh là người thường, không phép thuật, bù lại nước biển chỉ đổi khác một chút là anh nhận ra ngay.

▸ **Thế mạnh:** kiến thức, trực giác, tới đâu cũng thích nghi được
▸ **Sở thích:** lặn biển, chụp ảnh, tìm những loài hiếm chưa ai biết tới
▸ **Bên lề:** tóc dài buộc gọn không phải vì điệu, mà vì lười chăm. Khách lạ ghé cảng rất dễ thành đề tài nghiên cứu, yên tâm là vô hại` },
                en: { Text: `28 years old, the most trusted oceanographer of this world. Nakao is calm and good with people, but prefers to work alone where nobody disturbs him. He is an ordinary human without any magic. Then again, he notices at once when the sea changes even a little.

▸ **Strengths:** knowledge, intuition, at home wherever he goes
▸ **Hobbies:** diving, photography, looking for rare creatures nobody has heard of
▸ **On the side:** the long hair is tied back because he can't be bothered with it, not for style. Strangers in the harbour easily become a research topic. Don't worry, it's harmless` }
            },
            {
                Card: 'youko', Scene: '6b-noon', Color: Colors.blossom, By: ['892054339072438303'],
                vi: { Text: `Phù thủy cáo sáu đuôi, sinh ra trong một gia tộc phù thủy danh giá. Là đàn em thân tín nhất của Rin, nên được giao cả Nanaoden lẫn việc cai quản kinh đô, còn Rin thì đi chơi. Youko hòa đồng, thích trêu, nhưng đừng cắt ngang lúc cô đang làm việc. Cũng đừng nói dối, vì cô luôn biết Sensei đang làm gì.

▸ **Sức mạnh:** thao túng tâm trí, mưa đạn, sao và tia laser, bất ngờ hiện ra sau lưng đối thủ. Đánh càng lâu càng có lợi
▸ **Điểm yếu:** chán là lơ là. Biết hàng tá phép nhưng đa số vô dụng, ví dụ như phép làm đá bào
▸ **Bên lề:** mê chanh, ra ngoài lúc nào cũng mang theo một hai quả. Tai rất to mà đội mũ vào là biến mất, tới giờ chưa ai hiểu vì sao` },
                en: { Text: `A fox witch with six tails, from a renowned family of witches. She is Rin's most trusted follower, so she was handed both Nanaoden and the running of the capital, while Rin is out having fun. Youko is friendly and likes to tease, but never interrupt her work. And don't lie to her: she always knows what you are up to.

▸ **Powers:** plays with minds, rains bullets, stars and lasers, appears right behind you. The longer the fight, the better for her
▸ **Weaknesses:** gets careless when bored. She knows dozens of spells, most of them useless, like the one that makes shaved ice
▸ **On the side:** loves lemons and never goes out without one or two. Her ears are huge, and yet they vanish under her hat. Nobody knows how` }
            },
            {
                Card: 'fox', Scene: '6-night', Color: Colors.world, By: ['751225225047179324'],
                vi: { Text: `Người trông coi cả thế giới này: tóc trắng bạc, mắt xanh lam, bảy cái đuôi. Và đây cũng chính là **Rin** ở phố cổ. Hai dòng máu Nekomata và Kitsune gặp nhau trong một người, hai hình dạng, muốn đổi lúc nào thì đổi.

Dạng này hiếm khi xuất hiện, chỉ khi nào Rin nghiêm túc. Ai đi đúng đường sẽ nhận được lời khuyên. Ai đi sai sẽ bị phán xét.

▸ **Sức mạnh:** lửa và ánh sáng, biến hình, dịch chuyển tức thời giữa thế giới con người và thế giới linh hồn
▸ **Điểm yếu:** những trận chiến kéo dài mãi không dứt
▸ **Quá khứ:** chính tay Rin đã phá hủy thế giới cũ` },
                en: { Text: `The keeper of this whole world: silver white hair, blue eyes, seven tails. And this is the very same **Rin** as in the old town. The blood of the Nekomata and the Kitsune met in one person with two forms, who changes between them at will.

This form rarely appears, only when Rin is serious. Those on the right path get advice. Those on the wrong one get judged.

▸ **Powers:** fire and light, shapeshifting, stepping between the world of humans and the world of spirits in an instant
▸ **Weakness:** fights that go on and on without an end
▸ **The past:** it was Rin who destroyed the old world` }
            },
            {
                Scene: '7-ash', Color: Colors.stone, By: ['888738277044133899'],
                vi: { Title: 'Kazamachi ?????', Sub: 'Bóng đen của thế giới cũ', Text: `Có hai dạng: một bóng đen không rõ mặt tên **Kage**, và hình dạng thật chỉ lộ ra ở cuối con đường yên bình.

Hắn từng là một đứa trẻ sống trong ngôi làng nay chỉ còn là tàn tích. Thiên tai ập tới, cha mẹ hắn mất khi đang cứu hàng xóm, còn hắn chỉ biết đứng nhìn. Hắn đi học phép điều khiển thời tiết để không bao giờ bất lực như thế nữa, nhưng càng học càng tin rằng chỉ có hỗn loạn mới thay đổi được điều gì.

Người bạn thân duy nhất không chấp nhận nổi suy nghĩ đó và bỏ đi. Từ hôm ấy, hắn chẳng còn gì để giữ lại.

-# Đây còn là bản nháp của tác giả, sau này có thể sẽ đổi.` },
                en: { Title: 'Kazamachi ?????', Sub: 'Shadow of the old world', Text: `He has two forms: a black shadow without a face called **Kage**, and his true form, which only shows at the end of the peaceful path.

He was once a child in a village that is only ruins today. Then disaster struck, his parents died while saving their neighbours, and all he could do was watch. He learned to command the weather so that he would never be that helpless again. But the more he learned, the more he believed that only chaos can change anything.

His one close friend couldn't accept that, and left. Since that day he has had nothing left to hold on to.

-# This is still the author's draft and may change.` }
            },
            {
                Scene: '7-ember', Color: Colors.stone, By: ['751225225047179324'],
                vi: { Title: 'Aoyama Mizuki', Sub: 'Kẻ phản bội năm xưa', Text: `Giống hệt Kazuki, chỉ khác là mọi màu sắc đều tương phản.

Mizuki từng được Rin dẫn dắt, đúng như Kazuki bây giờ. Rồi cậu lạc lối, bắt tay với kẻ địch và quay lưng lại với Rin. Mizuki chỉ lộ diện ở cuối con đường hủy diệt, để có một cuộc "trao đổi" nho nhỏ với Kazuki. Trao đổi chuyện gì thì tới giờ vẫn chưa ai biết.` },
                en: { Title: 'Aoyama Mizuki', Sub: 'The traitor of days past', Text: `Looks exactly like Kazuki, only with every colour turned into its opposite.

Mizuki was once guided by Rin, just like Kazuki is now. Then he lost his way, joined the enemy and turned against Rin. He only shows himself at the end of the path of destruction, for a little "talk" with Kazuki. What about? Nobody knows to this day.` }
            }
        ]
    },
    {
        Key: 'story', Emoji: '1247028261847040050', vi: ['Cốt Truyện', 'Mở đầu và hai kết cục'], en: ['The Story', 'The beginning and the two endings'],
        Pages: [
            {
                Scene: '1-dawn', Color: Colors.sand, By: ['751225225047179324'],
                vi: { Title: 'Mở Đầu', Text: `**Nakayama Kazuki** mở mắt ra giữa ${P('1')}, không biết vì sao mình lại ở đây. Sau lưng là mép thế giới, nên chỉ còn một hướng để đi: về phía Đông, tới cánh cổng ở cuối con đường.

Đi bằng cách nào thì tùy cậu. Người cậu gặp có thể thành bạn, cũng có thể thành nạn nhân. Từ xa, Rin lặng lẽ quan sát tất cả.

Ở thế giới này không ai sinh ra đã là phản diện. Ai chính ai tà, còn tùy con đường mà Kazuki chọn.` },
                en: { Title: 'The Beginning', Text: `**Nakayama Kazuki** opens his eyes in the ${E('1')} and doesn't know why he is there. Behind him the world ends, so there is only one way to go: East, to the gate at the end of the road.

How he gets there is up to him. The people he meets can become friends, or victims. From afar, Rin quietly watches it all.

Nobody in this world is born a villain. Who is good and who is evil depends on the path Kazuki takes.` }
            },
            {
                Scene: '6-noon', Color: Colors.blossom, By: ['751225225047179324'],
                vi: { Title: 'Kết Cục Yên Bình', Text: `Kazuki đi tới đâu giúp người ta tới đó. Những người từng mất cả một thế giới, lâu lắm rồi mới dám hy vọng trở lại. Rin dạng mèo có bày trò chọc cậu dọc đường, nhưng chỉ để cho vui.

Cuối chuyến đi, Rin hiện ra trong dạng cáo và đích thân dẫn đường. Tại ${P('7')}, Kazuki đối mặt với hình dạng thật của bóng đen năm xưa, và cậu thắng, vì sau lưng cậu là niềm tin của cả thế giới.

> *"Thế giới này giờ đây đã trở nên tốt đẹp và yên bình hơn, tất cả là nhờ có nhóc. Ta không ép nhóc phải ở lại, nhưng nếu thích, nhóc có thể thay ta quản lí nơi này khi ta vắng mặt đấy."*

Ở lại, cậu thành đàn em thân tín của Rin, cùng trông coi thế giới. Rời đi, cậu thành vị anh hùng mà đời sau ai cũng nhắc tới.

**Kết:** vết thương của thế giới cũ đã lành, và ai cũng có được tương lai mà mình mong muốn.` },
                en: { Title: 'The Peaceful Ending', Text: `Wherever Kazuki goes, he helps. The people, who once lost a whole world, dare to hope again for the first time in years. Rin's cat form plays a few tricks on him along the way, but only for fun.

At the end of the journey Rin appears as a fox and leads him in person. At the ${E('7')} Kazuki faces the true form of the old shadow, and he wins, because a whole world believes in him.

> *"This world has become a better and more peaceful place, and it's all thanks to you, kid. I won't force you to stay. But if you like, you can look after it for me while I'm away."*

If he stays, he becomes one of Rin's most trusted followers and watches over the world as well. If he leaves, he becomes the hero everyone will talk about for ages.

**The end:** the wounds of the old world have healed, and everybody gets the future they wished for.` }
            },
            {
                Scene: '7-ember', Color: Colors.stone, By: ['751225225047179324', '678303267637297180'],
                vi: { Title: 'Kết Cục Hủy Diệt', Text: `Vẫn điểm xuất phát đó, nhưng lần này Kazuki đi tới đâu là nơi đó tan hoang. Một giọng nói vang lên trong đầu, hứa giúp cậu đạt được tham vọng. Rồi nó hiện ra thành một bóng đen, cho cậu xem cảnh Rin phá hủy thế giới cũ.

Rin dạng mèo ra cản, không thành, đành rút lui cùng một lời cảnh cáo: cứ đi tiếp thì cậu sẽ phải đối mặt với "sự phán xét". Kazuki bỏ ngoài tai. Nanaoden thành nơi Rin tưởng niệm Youko.

Tại ${P('7')}, Rin đứng chờ sẵn trong dạng cáo:

> *"Ta đã từng có một hy vọng về nhóc, cho dù nó rất nhỏ. Nhóc làm ta nhớ đến một người mà ta từng dẫn dắt, và những gì nhóc đã làm là đủ để ta buộc phải phán xét nhóc rồi."*

Kazuki thắng. Trước khi rời đi, cậu gặp **Mizuki**, chính là người trong câu nói đó. Rồi cậu đi, không ngoảnh đầu lại.

**Kết:** LazyGang sụp đổ. Những người sống sót cuối cùng chỉ còn biết chờ ngày tàn.` },
                en: { Title: 'The Destruction Ending', Text: `The same beginning, but this time Kazuki leaves ruins wherever he goes. A voice in his head promises to help him reach his ambition. Then it appears as a black shadow, and shows him how Rin destroyed the old world.

Rin's cat form tries to stop him, fails, and retreats with a warning: if he goes on, he will have to face "the judgement". Kazuki doesn't listen. Nanaoden becomes the place where Rin mourns Youko.

At the ${E('7')} Rin is waiting for him as a fox:

> *"I once had some hope for you, small as it was. You remind me of somebody I used to guide, and what you have done is enough to make me judge you, kid."*

Kazuki wins. Before he leaves, he meets **Mizuki**, the very person Rin was talking about. Then he goes, without ever looking back.

**The end:** LazyGang falls. All that is left for the last survivors is to wait for the end.` }
            }
        ]
    },
    {
        Key: 'behind', Emoji: '1415972689822093383', vi: ['Hậu Trường', 'Ai viết, ai vẽ, và những chuyện còn bỏ ngỏ'], en: ['Behind the Scenes', 'Who wrote it, the pictures, what is still open'],
        Pages: [
            {
                Scene: '5b-noon', Color: Colors.world,
                vi: { Title: 'Hậu Trường', Text: `**LazyTale** bắt đầu từ tháng 9/2024 với tên LYGFantasy, lúc đầu định làm thành game. Game thì không thành, nhưng thế giới ấy ở lại, và giờ là lore chung của cả Lazy Gang.

**Người viết**
▸ <@751225225047179324> · thế giới, cốt truyện và Rin
▸ <@892054339072438303> · Kinomiya Youko
▸ <@1185196954561560616> · Nakao Mitsuo
▸ <@980548454231203975> · Hoshizaki Akira
▸ <@912514337602666526> · Kiri Hikaru, và bản phác thảo đầu tiên của Rin
▸ <@888738277044133899> · Kazamachi
▸ <@678303267637297180> · ý tưởng cho Kết Cục Hủy Diệt

**Còn bỏ ngỏ**
▸ Vì sao Rin phá hủy KonoIce, và thứ gì nằm sau cánh cổng
▸ Kazuki đã nói gì với Mizuki
▸ Một kết cục thứ ba, nằm giữa hai kết cục kia` },
                en: { Title: 'Behind the Scenes', Text: `**LazyTale** began in September 2024 as LYGFantasy, and was meant to be a game. The game never happened, but the world stayed, and today it is the lore of all of Lazy Gang.

**Written by**
▸ <@751225225047179324> · the world, the story and Rin
▸ <@892054339072438303> · Kinomiya Youko
▸ <@1185196954561560616> · Nakao Mitsuo
▸ <@980548454231203975> · Hoshizaki Akira
▸ <@912514337602666526> · Kiri Hikaru, and the very first sketch of Rin
▸ <@888738277044133899> · Kazamachi
▸ <@678303267637297180> · the idea of the Destruction Ending

**Still open**
▸ Why Rin destroyed KonoIce, and what lies behind the gate
▸ What Kazuki and Mizuki talked about
▸ A third ending, somewhere between the other two` }
            }
        ]
    }
]
