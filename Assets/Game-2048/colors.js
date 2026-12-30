// Colours of the tiles in the pictures of /game-2048: the same as the emojis (game-emojis.js), one colour for a few tiles.
// Fill = how strong the inside of the tile is (0 - 1), so tiles of the same colour can still be told apart at a glance
const Tiles = {
    2: { Color: '#f8f090', Fill: 0.06 },
    4: { Color: '#ffe23a', Fill: 0.1 },
    8: { Color: '#ffc21f', Fill: 0.22 },
    16: { Color: '#00f840', Fill: 0.08 },
    32: { Color: '#00f840', Fill: 0.22 },
    64: { Color: '#00f840', Fill: 0.4 },
    128: { Color: '#ff3030', Fill: 0.1 },
    256: { Color: '#ff3030', Fill: 0.26 },
    512: { Color: '#ff3030', Fill: 0.46 },
    1024: { Color: '#18f8f8', Fill: 0.14 },
    2048: { Color: '#18f8f8', Fill: 0.38 },
    4096: { Color: '#b43cff', Fill: 0.2 },
    8192: { Color: '#b43cff', Fill: 0.46 },
    16384: { Color: '#ff2cc8', Fill: 0.2 },
    32768: { Color: '#ff2cc8', Fill: 0.44 },
    65536: { Color: '#f8f8f8', Fill: 0.16 }
}
// 131072 is the biggest tile a 4 x 4 board can have
const TileOf = (value) => Tiles[value] ?? { Color: '#f8f8f8', Fill: 0.34 }

module.exports = { TileOf }
