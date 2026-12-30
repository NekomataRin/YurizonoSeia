/*
Game 2048 modes (desc = English, descVi = Vietnamese, nameVi = Vietnamese after the name in the choices: "[Hidden] Bàn cờ ẩn").
/game-2048 and /game-2048-top build their choices from this list: a new mode shows up there by itself
- Hidden: after 5 moves the board is hidden, it shows up again for 2 moves out of every 7
          (the newest tile is always shown, also after an undo)
- Swap: every 5 moves, 2 random tiles swap places (the swapped tiles are always shown)
*/
const Game2048_Modes = {
    default: {
        name: 'Default',
        nameVi: 'Mặc định',
        desc: 'The classic 2048, nothing changed. For everyone.',
        descVi: '2048 nguyên bản, không thay đổi gì cả. Ai cũng chơi được.',
        hidden: false,
        swap: false
    },
    hidden: {
        name: 'Hidden',
        nameVi: 'Bàn cờ ẩn',
        desc: 'After 5 moves the board is hidden: 5 moves hidden, 2 moves shown, again and again. The newest tile is always shown. Good luck remembering!',
        descVi: 'Sau 5 nước thì bàn cờ bị ẩn: ẩn 5 nước, hiện 2 nước, rồi lại ẩn. Ô mới sinh thì luôn thấy. Sensei cố nhớ nha!',
        hidden: true,
        swap: false
    },
    swap: {
        name: 'Swap',
        nameVi: 'Đổi chỗ',
        desc: 'Every 5 moves, 2 random tiles swap places. Good luck with your RNG, lmao.',
        descVi: 'Cứ 5 nước thì 2 ô ngẫu nhiên đổi chỗ cho nhau. Chúc Sensei nhân phẩm tốt nha, lmao.',
        hidden: false,
        swap: true
    },
    anomaly: {
        name: 'Anomaly',
        nameVi: 'Ẩn + Đổi chỗ',
        desc: 'Hidden and Swap together, the 2 swapped tiles are always shown. Insanely hard, not for normal humans.',
        descVi: 'Hidden cộng với Swap, 2 ô vừa đổi chỗ thì luôn thấy. Khó vô cùng, không dành cho người bình thường đâu.',
        hidden: true,
        swap: true
    }
}

module.exports = (Game2048_Modes)
