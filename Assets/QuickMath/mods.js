/*
Mods of /quick-math, single player (v2.8.0, owner's idea, like /game-2048 and Iochi Mari's /song-guess): a game is played with 0 - MAX of them, any
set fits. Their multipliers are multiplied. The key is saved in the database: never rename one. Scores are saved WITHOUT the multiplier, so it can
be changed any time. What they do: Functions/Fun/quick-math-mods.js (the equations), quick-math-choices.js (close), quick-math-solo.js (the others).
More choices alone didn't make anything harder (owner): what makes multiple choice easy is estimating, so there is `close`
*/
const Mods = {
    find: {
        name: 'Find X', nameVi: 'Tìm X', Multi: 1.5,
        desc: 'The result is shown, one number is missing: 12 + x = 20.', descVi: 'Cho sẵn kết quả, thiếu mất một số: 12 + x = 20.'
    },
    chain: {
        name: 'Linked List', nameVi: 'Nối Tiếp', Multi: 1.5,
        desc: 'Every question goes on from the last answer (Ans). Remember it!', descVi: 'Câu sau tính tiếp từ đáp án câu trước (Ans). Nhớ cho kỹ nhé!'
    },
    hidden: {
        name: 'Hidden', nameVi: 'Ẩn', Multi: 1.5, Seconds: 3,
        desc: 'The equation disappears after 3 seconds.', descVi: 'Phép tính biến mất sau 3 giây.'
    },
    close: {
        name: 'Close Call', nameVi: 'Sát Nút', Multi: 1.25,
        desc: 'The wrong answers are right next to the right one, estimating won\'t do.', descVi: 'Đáp án sai nằm sát đáp án đúng, nhẩm áng chừng là hỏng.'
    },
    blitz: {
        //One clock for the whole game. Start = so many times the time of a question, a right answer adds First % of that time, Step less after
        //every `Every` right ones, never under Last. Simulated, 90% right: who needs a third of the time gets as far as without it, half of the
        //time: 14 right answers instead of 30. (Mari's 1 x, 20 -> 10% would be over after 2 - 4: her questions have more time)
        name: 'Blitz', nameVi: 'Blitz', Multi: 1.5, Start: 3, First: 40, Step: 2, Every: 5, Last: 20,
        desc: 'One clock for the whole game, right answers add time.', descVi: 'Cả ván chung một đồng hồ, trả lời đúng thì được cộng giờ.'
    },
    sudden: {
        name: 'Hardcore', nameVi: 'Hardcore', Multi: 2,
        desc: 'One life, and none comes back.', descVi: 'Chỉ có 1 mạng, và không bao giờ hồi lại.'
    }
}
const Order = Object.keys(Mods), MAX = 4

// Mods <-> what the database keeps: 'find+hidden' (in the order of the list), null = none (like every score from before the mods)
const Sort = (mods) => Order.filter(m => mods.includes(m))
const KeyOf = (mods) => Sort(mods).join('+') || null
// -> null = a key this version doesn't know: never shown or counted as something else
function ModsOf(key) {
    if (!key) return []
    const mods = String(key).split('+')
    return (mods.every(m => Mods[m]) && KeyOf(mods) === key) ? mods : null
}

const Multi = (mods) => Math.round(mods.reduce((n, m) => n * Mods[m].Multi, 1) * 4) / 4
const Points = (score, mods) => Number(((score || 0) * Multi(mods)).toFixed(1))
// "Find X + Blitz", "x2.25"
const Names = (mods, vi) => (mods.length) ? mods.map(m => (vi) ? Mods[m].nameVi : Mods[m].name).join(' + ') : (vi) ? 'Không mod' : 'No mod'
const Times = (mods) => `x${Multi(mods)}`

// Blitz: part of a question's time the `correct`-th right answer adds
const BlitzShare = (correct) => Math.max(Mods.blitz.First - Math.floor((correct - 1) / Mods.blitz.Every) * Mods.blitz.Step, Mods.blitz.Last) / 100

module.exports = { Mods, Order, MAX, Sort, KeyOf, ModsOf, Multi, Points, Names, Times, BlitzShare }
