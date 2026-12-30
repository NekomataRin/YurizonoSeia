/*
How commands are shown to people (/help, /check-cooldown)
*/
const Sparkle = '<a:LYG_Sparkle:1084084997398470747>'

// Command folders (Commands/<Category>) in menu order. A new folder shows up at the end by itself
const Categories = {
    Fun: { Emoji: '<:LYG_XD:1087375888276000788>', vi: 'Giải trí', en: 'Fun', Color: '#F6B3FF' },
    Misc: { Emoji: '<:LYG_Error:1087366990160740452>', vi: 'Linh tinh', en: 'Misc', Color: '#D3FFB3' },
    Server: { Emoji: '<a:ShirokoSparkle:1230151011205648504>', vi: 'Server & người dùng', en: 'Server & users', Color: '#F90000' },
    Ranking: { Emoji: '<:MikaSurprised:1416618240720900167>', vi: 'Xếp hạng', en: 'Ranking', Color: '#B3FFF6' },
    Utils: { Emoji: '<:momoishock:1230898036205682778>', vi: 'Tiện ích', en: 'Utils', Color: '#EFFFB3' },
    Moderation: { Emoji: '<a:ShirokoAlert:1230150424334438421>', vi: 'Quản lí (Mod)', en: 'Moderation (Mod)', Color: '#a1a7a7' },
    Owner: { Emoji: '<:typhoYahoo:1568985448762843237>', vi: 'Chủ bot', en: 'Owner', Color: '#DCC3E3' }
}
const CategoryOf = (Folder) => Categories[Folder] || { Emoji: Sparkle, vi: Folder, en: Folder, Color: 'White' }

// Clickable command (</name:id>) once Discord gave its ID (Handlers/commandHandler.js), plain bold text otherwise
const Mention = (command) => (command?.Id) ? `</${command.data.name}:${command.Id}>` : `**/${command?.data.name}**`

module.exports = { Categories, CategoryOf, Mention }
