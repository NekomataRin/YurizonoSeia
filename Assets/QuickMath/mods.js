/*
Mods of /quick-math, single player (v2.8.0, owner's idea, like /game-2048 and Iochi Mari's /song-guess): a game is played with 0 - MAX of them
(Blocked = the ones that don't fit together). Their multipliers are multiplied. The key is saved in the database: never rename one. Scores are saved WITHOUT the multiplier, so it can
be changed any time. What they do: Functions/Fun/quick-math-mods.js (the equations), quick-math-choices.js (close), quick-math-solo.js (the others). A new one may go anywhere in the list, but the
ones that are there keep their order: the keys in the database follow it.
More choices alone didn't make anything harder (owner): what makes multiple choice easy is estimating, so there is `close`
*/
const Mods = {
    find: {
        name: 'Find X', nameVi: 'Tìm X', Multi: 1.06,
        info: 'The result is there, find x: 12 + x = 20.', infoVi: 'Cho kết quả, tìm số còn thiếu: 12 + x = 20.',
        desc: 'The result is shown, one number is missing: 12 + x = 20.', descVi: 'Cho sẵn kết quả, thiếu mất một số: 12 + x = 20.'
    },
    chain: {
        name: 'Linked List', nameVi: 'Nối Tiếp', Multi: 1.06,
        info: 'Every question goes on from the last answer (Ans).', infoVi: 'Câu sau tính tiếp từ đáp án câu trước (Ans).',
        desc: 'Every question goes on from the last answer (Ans). Remember it!', descVi: 'Câu sau tính tiếp từ đáp án câu trước (Ans). Nhớ cho kỹ nhé!'
    },
    hidden: {
        name: 'Hidden', nameVi: 'Ẩn', Multi: 1.06, Seconds: 3,
        info: 'The equation disappears after 3 seconds.', infoVi: 'Phép tính biến mất sau 3 giây.',
        desc: 'The equation disappears after 3 seconds.', descVi: 'Phép tính biến mất sau 3 giây.'
    },
    close: {
        name: 'Close Call', nameVi: 'Sát Nút', Multi: 1.03,
        info: 'The wrong answers are right next to the right one.', infoVi: 'Đáp án sai nằm sát đáp án đúng.',
        desc: 'The wrong answers are right next to the right one, estimating won\'t do.', descVi: 'Đáp án sai nằm sát đáp án đúng, nhẩm áng chừng là hỏng.'
    },
    down: {
        //Seconds = how long a row stays open, More = seconds more per question for each row there is to open (owner: 10 s for 8 answers was too little). Since v2.14.0 (owner) one row at a time is turned over, before that all of them, once
        name: 'Face Down', nameVi: 'Úp Bài', Multi: 1.03, Seconds: 3, More: 2,
        info: 'Answers face down, open a row for 3 seconds.', infoVi: 'Đáp án úp hết, lật từng hàng, mỗi lần 3 giây.',
        desc: 'All face down. Press one to open its row for 3 s, press an open one to pick it. 2 s more per row.', descVi: 'Đáp án úp hết. Bấm một lá thì cả hàng đó mở 3 giây, bấm lá đang mở là chọn. Mỗi hàng thêm 2 giây.'
    },
    fade: {
        //Share = part of a question's time the answers can be seen (owner's number)
        name: 'Memory', nameVi: 'Nhớ Chỗ', Multi: 1.06, Share: 0.4,
        info: 'The answers are hidden after 40% of the time.', infoVi: 'Đáp án bị giấu sau 40% thời gian.',
        desc: 'The answers are hidden after 40% of the time. Press the right place from memory.', descVi: 'Đáp án bị giấu sau 40% thời gian câu hỏi. Nhớ chỗ mà bấm.'
    },
    blitz: {
        //One clock for the whole game. Start = so many times the time of a question, a right answer adds First % of that time, Step less after
        //every `Every` right ones, never under Last. Simulated, 90% right: who needs a third of the time gets as far as without it, half of the
        //time: 14 right answers instead of 30. (Mari's 1 x, 20 -> 10% would be over after 2 - 4: her questions have more time)
        name: 'Blitz', nameVi: 'Blitz', Multi: 1.06, Start: 3, First: 40, Step: 2, Every: 5, Last: 20,
        info: 'One clock for the game, right answers add time.', infoVi: 'Cả ván chung một đồng hồ, đúng thì cộng giờ.',
        desc: 'One clock for the whole game, right answers add time.', descVi: 'Cả ván chung một đồng hồ, trả lời đúng thì được cộng giờ.'
    },
    sudden: {
        name: 'Hardcore', nameVi: 'Hardcore', Multi: 1.12,
        info: 'One life, and none comes back.', infoVi: 'Chỉ có 1 mạng, không hồi lại.',
        desc: 'One life, and none comes back.', descVi: 'Chỉ có 1 mạng, và không bao giờ hồi lại.'
    },
    //Easy = makes it easier (v2.14.0, owner: not only hard ones), Multi below 1 like osu!'s Easy and No Fail. A game with one of them never counts
    //for the stamps (owner; Functions/Fun/stamp-book.js ProgressOf) nor for the leaderboard (owner, v2.15.1). The numbers are the owner's (v2.15.0), the same in
    //Mari's /song-guess. Simulated, the same player gets 1.1 - 1.9, 2.5 - 3.8 and 1.5 - 3.3 times the raw score with the first 3
    less: {
        //Count = answers there are -> answers that stay: always an even number (owner)
        name: 'Fewer Answers', nameVi: 'Bớt Đáp Án', Multi: 0.3, Easy: true, Count: { 4: 2, 6: 4, 8: 4 },
        info: 'Only 2 answers (Easy, Normal) or 4.', infoVi: 'Chỉ còn 2 đáp án (Easy, Normal) hoặc 4.',
        desc: 'Only 2 answers on Easy and Normal, 4 on the others.', descVi: 'Easy, Normal còn 2 đáp án, các độ khó khác còn 4.'
    },
    slow: {
        name: 'Half Time', nameVi: 'Thong Thả', Multi: 0.4, Easy: true, Factor: 2,
        info: 'Twice as much time for every question.', infoVi: 'Mỗi câu có gấp đôi thời gian.',
        desc: 'Twice as much time for every question.', descVi: 'Mỗi câu có gấp đôi thời gian.'
    },
    lives: {
        name: 'Extra Lives', nameVi: 'Thêm Mạng', Multi: 0.4, Easy: true, Lives: 6,
        info: '6 lives instead of 3.', infoVi: 'Có 6 mạng thay vì 3.',
        desc: '6 lives instead of 3.', descVi: 'Có 6 mạng thay vì 3.'
    },
    hint: {
        //Share = part of the question's time after that the range is told (quick-math-choices.js RangeOf): 30% are left, like in Mari's /song-guess
        name: 'Hint', nameVi: 'Gợi Ý', Multi: 0.3, Easy: true, Share: 0.7,
        info: 'With 30% of the time left you get the range.', infoVi: 'Còn 30% thời gian thì được mách khoảng đáp án.',
        desc: 'With 30% of the time left, I tell you between which numbers the answer is.', descVi: 'Còn 30% thời gian thì em mách đáp án nằm trong khoảng nào.'
    }
}
const Order = Object.keys(Mods), MAX = 4
// Memory + Face Down both decide when the answers can be seen: together one of them would only be a free multiplier. The others are opposites
const Blocked = [['down', 'fade'], ['close', 'less'], ['blitz', 'slow'], ['sudden', 'lives']]
const Fits = (mods) => mods.length <= MAX && !Blocked.some(pair => pair.every(m => mods.includes(m)))
// What is picked now, before = the ones from before: a new one takes the place of the one it doesn't fit with. -> { mods, out (the ones that had to go) }
function PickMods(before, values) {
    const out = []
    for (const pair of Blocked) if (pair.every(m => values.includes(m) && !out.includes(m))) out.push(pair.find(m => before.includes(m)) ?? pair[1])
    return { mods: Sort(values.filter(m => !out.includes(m))).slice(0, MAX), out }
}
const IsEasy = (mods) => mods.some(m => Mods[m].Easy)

// Mods <-> what the database keeps: 'find+hidden' (in the order of the list), null = none (like every score from before the mods)
const Sort = (mods) => Order.filter(m => mods.includes(m))
const KeyOf = (mods) => Sort(mods).join('+') || null
// -> null = a key this version doesn't know: never shown or counted as something else
function ModsOf(key) {
    if (!key) return []
    const mods = String(key).split('+')
    return (mods.every(m => Mods[m]) && KeyOf(mods) === key) ? mods : null
}

// Small ones like osu!'s (owner, v2.13.0; 1.25 - 2 before), the same as in Mari's /song-guess
const Multi = (mods) => Math.round(mods.reduce((n, m) => n * Mods[m].Multi, 1) * 100) / 100
const Points = (score, mods) => Number(((score || 0) * Multi(mods)).toFixed(1))
// "Find X + Blitz", "x1.12"
const Names = (mods, vi) => (mods.length) ? mods.map(m => (vi) ? Mods[m].nameVi : Mods[m].name).join(' + ') : (vi) ? 'Không mod' : 'No mod'
const Times = (mods) => `x${Multi(mods).toFixed(2)}`

// Blitz: part of a question's time the `correct`-th right answer adds
const BlitzShare = (correct) => Math.max(Mods.blitz.First - Math.floor((correct - 1) / Mods.blitz.Every) * Mods.blitz.Step, Mods.blitz.Last) / 100

module.exports = { Mods, Order, MAX, Fits, PickMods, IsEasy, Sort, KeyOf, ModsOf, Multi, Points, Names, Times, BlitzShare }
