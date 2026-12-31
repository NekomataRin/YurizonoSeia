/*
/omikuji settings (shared by every language). The cards themselves: cards.js, their slips: Texts/cases.js (en-US) + Texts/cases-vn.js (vi)
*/
const OmikujiConfig = {
    // Chance (%) of ONE card of a rare fortune, owner's numbers (2026-12-30): each of the 5 characters 1%, Yukizora Rin 0.7%.
    // Everything that is left (94.3%) is shared evenly by the 52 normal cards (cards.js does it: 1.813% each)
    Chances: { '奇縁': 1, '神託': 0.7 },

    // Welcome slips: free draws everybody gets once on every server that has /omikuji (Functions/Fun/omikuji-gift.js), 10 per picture. 0 = none
    // 20 = about 4 stamps for somebody new and a character for 2 out of 3 people (10: 3 stamps, less than half meet one)
    Welcome: 20,
    // More free draws, only on the main server, once per person, open From - Until (Discord's clock). Never rename a Key: it's who already has it
    Gifts: [
        { Key: 'newyear-2027', Draws: 10, From: Date.parse('2027-01-01T00:00:00+07:00'), Until: Date.parse('2028-01-01T00:00:00+07:00'), vi: 'quẻ mừng năm mới 2027', en: 'New Year 2027 slips' }
    ],

    // Daily reset time (UTC hour)
    ResetHourUTC: 22,

    // Fortunes from the best to the worst (the 12 normal ones: the order used by Japanese temples that have all of them, 凶 comes before 小凶):
    // name per language, colour (embed, /omikuji-stats). Rare = the character cards
    Fortunes: {
        '神託': { vi: 'Thần Dụ', en: 'Divine Oracle', Color: '#8fdcff', Rare: true },
        '奇縁': { vi: 'Kỳ Duyên', en: 'Rare Encounter', Color: '#ffd426', Rare: true },
        '大吉': { vi: 'Đại Cát', en: 'Great Fortune', Color: '#ff8fbf' },
        '吉': { vi: 'Cát', en: 'Good Fortune', Color: '#d78bff' },
        '中吉': { vi: 'Trung Cát', en: 'Medium Fortune', Color: '#8f9bff' },
        '小吉': { vi: 'Tiểu Cát', en: 'Small Fortune', Color: '#5fc3ff' },
        '半吉': { vi: 'Bán Cát', en: 'Half Fortune', Color: '#4fd6c2' },
        '末吉': { vi: 'Mạt Cát', en: 'Late Fortune', Color: '#6fd67a' },
        '末小吉': { vi: 'Mạt Tiểu Cát', en: 'Late Small Fortune', Color: '#b6d957' },
        '凶': { vi: 'Hung', en: 'Misfortune', Color: '#e8c04a' },
        '小凶': { vi: 'Tiểu Hung', en: 'Small Misfortune', Color: '#f09a45' },
        '半凶': { vi: 'Bán Hung', en: 'Half Misfortune', Color: '#f0713f' },
        '末凶': { vi: 'Mạt Hung', en: 'Late Misfortune', Color: '#d95555' },
        '大凶': { vi: 'Đại Hung', en: 'Great Misfortune', Color: '#a83a4a' }
    },

    // What a slip answers: 8 of the topics printed on real ones, in the order of the verdicts in Texts/. Every draw shows TopicsShown of them
    Topics: [
        { vi: 'Điều ước', en: 'Wish' },                     // 願望
        { vi: 'Người chờ đợi', en: 'Awaited one' },         // 待人
        { vi: 'Đồ thất lạc', en: 'Lost thing' },            // 失物
        { vi: 'Đi xa', en: 'Travel' },                      // 旅行
        { vi: 'Học hành', en: 'Studies' },                  // 学問
        { vi: 'Công việc', en: 'Work' },                    // 商売
        { vi: 'Tình duyên', en: 'Love' },                   // 恋愛
        { vi: 'Tranh chấp', en: 'Disputes' }                // 争事
    ],
    TopicsShown: 4,

    // Time of day of a card: name per language + the colours of its frame. Time stands still in region 7: 4 steps towards the shut gate instead
    Times: {
        dawn: { Kanji: '暁', vi: 'Bình minh', en: 'Dawn', Frame: ['#ffd1dc', '#c9b6f2', '#8fb8ee'] },
        noon: { Kanji: '昼', vi: 'Giữa trưa', en: 'Noon', Frame: ['#fff3b8', '#8fd6ff', '#4aa3ea'] },
        dusk: { Kanji: '黄昏', vi: 'Chiều tà', en: 'Dusk', Frame: ['#ffc46b', '#f2694f', '#8d3f8f'] },
        night: { Kanji: '夜', vi: 'Đêm', en: 'Night', Frame: ['#dfe9ff', '#6f8fe0', '#2c3f8f'] },
        far: { Kanji: '遠', vi: 'Nhìn từ xa', en: 'From afar', Frame: ['#ff8a4a', '#8d82a6', '#c3b2e6'] },
        ash: { Kanji: '灰', vi: 'Tro rơi', en: 'Falling ash', Frame: ['#ff8a4a', '#8d82a6', '#c3b2e6'] },
        ember: { Kanji: '罅', vi: 'Đất nứt', en: 'Cracked ground', Frame: ['#ff8a4a', '#8d82a6', '#c3b2e6'] },
        front: { Kanji: '前', vi: 'Trước cổng', en: 'Before the gate', Frame: ['#ff8a4a', '#8d82a6', '#c3b2e6'] }
    },

    // The 13 places of LazyTale's world, in the order of the trip: 7 regions, the 5 roads between them ('1b' = from 1 to 2) and the inside
    // of Nanaoden ('6b'). vi = the Sino-Vietnamese reading of every kanji, en = the meaning of the kanji (owner's rule).
    // Plate = the material of the name plate and the shape of the seal (Functions/Images/omikuji-plates.js)
    Places: {
        '1': { Kanji: '天涯砂海', Reading: 'Tengai Sakai', vi: 'Thiên Nhai Sa Hải', en: 'Sand Sea at the World\'s End', Plate: 'sand' },
        '1b': { Kanji: '砂霧原', Reading: 'Samugahara', vi: 'Sa Vụ Nguyên', en: 'Plain of Sand and Mist', Plate: 'sand' },
        '2': { Kanji: '朧樹海', Reading: 'Oboro Jukai', vi: 'Lung Thụ Hải', en: 'Hazy Sea of Trees', Plate: 'mist' },
        '2b': { Kanji: '落葉坂', Reading: 'Ochibazaka', vi: 'Lạc Diệp Phản', en: 'Slope of Fallen Leaves', Plate: 'mist' },
        '3': { Kanji: '灯無町', Reading: 'Hinashi-machi', vi: 'Đăng Vô Đinh', en: 'Town Without Lamps', Plate: 'board' },
        '3b': { Kanji: '朽木道', Reading: 'Kuchikimichi', vi: 'Hủ Mộc Đạo', en: 'Path of Decayed Wood', Plate: 'board' },
        '4': { Kanji: '緋竹郷', Reading: 'Hichiku-gō', vi: 'Phi Trúc Hương', en: 'Scarlet Bamboo Village', Plate: 'bamboo' },
        '4b': { Kanji: '渡舟浜', Reading: 'Watashibune-hama', vi: 'Độ Chu Tân', en: 'Ferry Boat Beach', Plate: 'bamboo' },
        '5': { Kanji: '潮見港', Reading: 'Shiomi-minato', vi: 'Triều Kiến Cảng', en: 'Tide-Watching Harbour', Plate: 'curtain' },
        '5b': { Kanji: '花霞橋', Reading: 'Hanagasumi-bashi', vi: 'Hoa Hà Kiều', en: 'Bridge of Blossom Haze', Plate: 'curtain' },
        '6': { Kanji: '千桜京', Reading: 'Senōkyō', vi: 'Thiên Anh Kinh', en: 'Capital of a Thousand Cherry Trees', Plate: 'tanzaku' },
        '6b': { Kanji: '七尾殿', Reading: 'Nanaoden', vi: 'Thất Vĩ Điện', en: 'Hall of Seven Tails', Plate: 'tanzaku' },
        '7': { Kanji: '終焉門', Reading: 'Shūenmon', vi: 'Chung Yên Môn', en: 'Gate of the End', Plate: 'stone' }
    },

    // Last season (before v2.0.0): the tiers in `Counts` of the database. Only read, never written anymore (also used by migration v2)
    Key: ['C-Tier', 'B-Tier', 'A-Tier', 'S-Tier', 'SS-Tier', 'EX-Tier']
}

module.exports = (OmikujiConfig)
