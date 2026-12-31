// Every hard-coded Discord ID of the bot lives here.
// The main server (Lazy Gang) is GUILD_ID in .env
const Config = {
    BotID: '1244213929438089286',
    // Iochi Mari (Idol), the sister bot. Database = hers, on the same MongoDB (Functions/Fun/mari.js only reads it)
    Mari: { ID: '993473678987767969', Database: 'iochi-mari' },

    Channels: {
        // Log channel by guild ID (deleted / edited messages + /ban, /kick, /timeout, /warn...), no entry = no log. A channel ID, or { Name, Category, Topic, ForwardNote }:
        // Seia makes that channel on her first start there, only admins see it (Functions/Server/message-log.js).
        // Its first message is the owner's note (Assets/MessageLog/notices.js), forwarded once to ForwardNote so the owner sees it's done
        MessageLog: {
            // Lazy Gang
            '900742301373042809': '1165537322943643678',
            // All Factor: it has no admin category, so next to #community-updates (the only channel just for admins)
            '1466822964350812222': {
                Name: 'seia-log',
                Category: '1481130591364710552', // Information
                Topic: 'Log của Seia cho admin: tin nhắn bị xoá / sửa, /ban, /kick, /timeout, /warn...',
                ForwardNote: '1165537322943643678' // Lazy Gang's log channel
            }
        },
        // Every bug, with the lines of code (Utils/report.js). null = only in the console
        ErrorLog: '1165537322943643678',
        // Join / leave messages by guild ID, no entry = none. Welcome / Goodbye = channel ID, or its name
        // (case, accents, emojis and symbols don't matter). WelcomeNote / GoodbyeNote (optional) = line under the message
        MemberLog: {
            // Lazy Gang
            '900742301373042809': {
                Welcome: '1383346586087719003',
                WelcomeNote: '\n▸ <:NagisaTea:1245235614274555914> Please enjoy your stay at the server! (Although it is already dead, hehe...)',
                Goodbye: '1383346672100315146',
                GoodbyeNote: '> Looks like they are not slacking anymore, or just got kicked by the server\'s owner lmao...'
            },
            // All Factor (both in #tay-roi). No notes: the server's owner hasn't agreed on any yet
            '1466822964350812222': {
                Welcome: '1466822965596258518',
                Goodbye: '1466822965596258518'
            }
        },
        Omikuji: '1084370333622083624',
        QuickMath: ['1195982067780042863', '1466825591306326038', '1501585463163621486', '1472646633945563300'],
        // Art channels: Seia adds the two vote reactions (Emojis below) to every message with pictures (Functions/Server/vote-art.js)
        Gallery: [
            '1489674969582669904', // All Factor - #art-dumping
            '1207402690464841728'  // Lazy Gang - "Cute Not Lewd", a post of #lyg-forum
        ],
        // Channels where invite links to other servers are allowed
        InviteAllowed: [
            '900752742228844564',
            '953468782297366568',
            '901069937903296512',
            '953887368182661190'
        ],
        // Every new version announces itself here once (Functions/Server/announce.js)
        Announcements: {
            // Lazy Gang - #announcement
            '900742301373042809': '900752742228844564',
            // All Factor - #tay-roi (same channel as its welcome / goodbye messages)
            '1466822964350812222': '1466822965596258518'
        },
        // The whole database as a file, every day + /backup (Hoshino Assets, the owner's private server). null = no backups
        Backup: '1586475726591234200'
    },

    // Roles of every server, by guild ID
    // Mod: roles that can use the mod commands (Commands/Moderation, + the "-Mod/Owner Only-" ones like /leaderboard-reset, /background-manage)
    Roles: {
        // Lazy Gang (main server, GUILD_ID in .env)
        '900742301373042809': {
            // Every staff role with authority held by people (no bot roles)
            Mod: [
                '977953420776452096', // President Of Server LYG
                '900746318757122068', // Senior Admin
                '900746995126390814', // Admin
                '900747170590883941', // Mod
                '900747360450277456', // Staff
                '900747529384247336'  // PCB Team ID Card
            ],
            // /how-gay roles
            Gay: '1162944612508377088',      // ﹝🌈﹞ I'M GAY
            GigaChad: '1171750121109733438', // ﹝🔥﹞Giga CHAD
            // /announcement pings this role when the "message" box is left empty
            AnnouncePing: '901074521824559125' // Ping Announcement
        },
        // All Factor
        '1466822964350812222': {
            // Every role with authority (all Administrator), except the "Seia" role
            Mod: [
                '1466823461505601636', // Founder
                '1466847989833138383', // 2nd Factor Leader
                '1467188095228313682', // All Factor Member Management
                '1473742089543090246'  // All Factor Chunithm Leader
            ],
            // /how-gay roles (copied from Lazy Gang, right above "Member" so their color shows)
            Gay: '1568176762825871512',      // ﹝🌈﹞ I'M GAY
            GigaChad: '1568176764897853560'  // ﹝🔥﹞Giga CHAD
        }
    },

    // Roles only the bot owners (Utils/owners.js) may have, by guild ID -> role name.
    // Seia makes the role on her first start and gives it to the owners;
    // anyone else who gets it loses it right away
    OwnerRoles: {
        // All Factor
        '1466822964350812222': {
            Typhoeus: {
                // Discord position when the role is made (67 = right above "Lục Đạo Sục Chéo (?)")
                Position: 67,
                // Color when the role is made (null = no color): Typhoeus's lavender hair
                // Hoist = shown as its own group in the member list
                Color: '#DCC3E3',
                Hoist: false,
                // Sent to whoever loses the role: by DM, or pinged in NoticeChannel
                // (deleted after NoticeSeconds) when their DMs are closed
                Notice: 'Hey! This role is meant to be only used by my dad, no one else has the perm to do this!',
                NoticeChannel: '1472646633945563300',
                NoticeSeconds: 10
            }
        }
    },

    // Servers whose emojis Seia only uses on that server itself, when someone types :name: in a form (Utils/emoji.js)
    LocalEmojis: ['1466822964350812222'], // All Factor

    Emojis: {
        GalleryUpvote: '1207387176673873991',
        GalleryDownvote: '1207387198643642530'
    }
}

module.exports = (Config)
