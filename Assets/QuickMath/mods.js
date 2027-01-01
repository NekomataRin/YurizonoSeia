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
        desc: 'The result is shown, one number is missing: 12 + x = 20.', descVi: 'Cho sẵn kết quả, thiếu mất một số: 12 + x = 20.'
    },
    chain: {
        name: 'Linked List', nameVi: 'Nối Tiếp', Multi: 1.06,
        desc: 'Every question goes on from the last answer (Ans). Remember it!', descVi: 'Câu sau tính tiếp từ đáp án câu trước (Ans). Nhớ cho kỹ nhé!'
    },
    hidden: {
        name: 'Hidden', nameVi: 'Ẩn', Multi: 1.06, Seconds: 3,
        desc: 'The equation disappears after 3 seconds.', descVi: 'Phép tính biến mất sau 3 giây.'
    },
    close: {
        name: 'Close Call', nameVi: 'Sát Nút', Multi: 1.03,
        desc: 'The wrong answers are right next to the right one, estimating won\'t do.', descVi: 'Đáp án sai nằm sát đáp án đúng, nhẩm áng chừng là hỏng.'
    },
    down: {
        //Seconds = to pick one once they are turned over
        name: 'Face Down', nameVi: 'Úp Bài', Multi: 1.03, Seconds: 3,
        desc: 'The answers are face down. Work it out, turn them over, then you have 3 seconds.', descVi: 'Đáp án bị úp hết. Tính xong mới lật, lật rồi có 3 giây để chọn.'
    },
    fade: {
        //Share = part of a question's time the answers can be seen (owner's number)
        name: 'Memory', nameVi: 'Nhớ Chỗ', Multi: 1.06, Share: 0.4,
        desc: 'The answers are hidden after 40% of the time. Press the right place from memory.', descVi: 'Đáp án bị giấu sau 40% thời gian câu hỏi. Nhớ chỗ mà bấm.'
    },
    blitz: {
        //One clock for the whole game. Start = so many times the time of a question, a right answer adds First % of that time, Step less after
        //every `Every` right ones, never under Last. Simulated, 90% right: who needs a third of the time gets as far as without it, half of the
        //time: 14 right answers instead of 30. (Mari's 1 x, 20 -> 10% would be over after 2 - 4: her questions have more time)
        name: 'Blitz', nameVi: 'Blitz', Multi: 1.06, Start: 3, First: 40, Step: 2, Every: 5, Last: 20,
        desc: 'One clock for the whole game, right answers add time.', descVi: 'Cả ván chung một đồng hồ, trả lời đúng thì được cộng giờ.'
    },
    sudden: {
        name: 'Hardcore', nameVi: 'Hardcore', Multi: 1.12,
        desc: 'One life, and none comes back.', descVi: 'Chỉ có 1 mạng, và không bao giờ hồi lại.'
    }
}
const Order = Object.keys(Mods), MAX = 4
// Both decide when the answers can be seen: together one of them would only be a free multiplier
const Blocked = [['down', 'fade']]
const Fits = (mods) => mods.length <= MAX && !Blocked.some(pair => pair.every(m => mods.includes(m)))
// What is picked now, before = the ones from before: a new one takes the place of the one it doesn't fit with. -> { mods, out (the one that had to go) }
function PickMods(before, values) {
    const pair = Blocked.find(p => p.every(m => values.includes(m))), out = pair && (pair.find(m => before.includes(m)) ?? pair[1])
    return { mods: Sort(values.filter(m => m !== out)).slice(0, MAX), out: out ?? null }
}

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

module.exports = { Mods, Order, MAX, Fits, PickMods, Sort, KeyOf, ModsOf, Multi, Points, Names, Times, BlitzShare }
