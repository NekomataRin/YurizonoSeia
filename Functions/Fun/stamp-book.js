const { AttachmentBuilder, MessageFlags } = require('discord.js')

const { Stamps, Groups, Colors, FarHint, Star } = require('../../Assets/Achievements/stamps')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const Rejected = require('../../Assets/Howgay/rejected')
const StampBook = require('../../Database/Fun/stamp-book')
const Level = require('../../Database/Ranking/Leveling')
const GlobalExp = require('../../Database/Ranking/global-exp')
const { HowgayUser } = require('../../Database/Fun/howgay')
const { OmikujiUser } = require('../../Database/Fun/omikuji')
const QuickMathDb = require('../../Database/Fun/quickmath')
const Game2048Best = require('../../Database/Fun/game-2048-best')
const { ModsOf, IsEasy: Easy2048 } = require('./Game-2048/2048-Mods')
const { ModsOf: MathModsOf, IsEasy: EasyMath, Points: MathPoints } = require('../../Assets/QuickMath/mods')
const QM = require('../../Assets/QuickMath/config')
const { LevelNow, ScoreNow } = require('./quick-math')
const { DbReady } = require('../../Database/connect')
const { FromTotal, GlobalFromTotal } = require('../../Utils/Ranking/lvlcalc')
const { Guilds, Exp: Rates, Restrictions } = require('../../Utils/Ranking/guilds')
const { Persist } = require('./running-games')
const { SeiaEmbed } = require('../../Utils/embed')
const { IsVi } = require('../../Utils/language')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { StampImage } = require('../Images/stamp-book')
const { MariFeed, HasMari } = require('./mari')
const { OwnCharacters } = require('./lore')

/*
Stamp book (/stamp-book): who gets which stamp of Assets/Achievements/stamps.js, and when.
- Looked at after every command (AfterCommand, Events/interactionCreate/commandrun.js) and level up (msgexp.js), only the stamps that
  can have changed. The first time, everything the user did before counts at once (`Checked`), nobody starts over
- Given once and kept: a reset of the leaderboard or the stats never takes a stamp back
- Stamps a user can't get aren't counted in their total: `Why` = 'exempt' when /how-gay refuses to check them (Assets/Howgay/rejected.js),
  'over' when it can't be earned anymore (`Limited`) and they don't have it (only known by BookOf: the first look can still give it)
- Iochi Mari's stamps (groups 'mari' = gacha, v2.5.0, and 'guess', v2.7.0) are Shared, her commands count for the "used n commands" ones. On a server without her the ones the
  user doesn't have are 'away' (only known by BookOf), what they got elsewhere stays
- A group that doesn't exist on a server isn't in its books at all: /omikuji only belongs to the main server (owner's choice)
- `Shared` groups (stamps.js, v2.1.0) count over every server. Still one document per server + user: a stamp / a used command is
  written on the server where it happened, ReadBook puts them together
*/
const Shared = Groups.filter(g => g.Shared).map(g => g.Key), Everywhere = new Set(Stamps.filter(s => Shared.includes(s.Group)).map(s => s.Key))
const WhyNot = { howgay: (UserID) => (Rejected[UserID]) ? 'exempt' : null }
const OnlyOn = { omikuji: (GuildID) => GuildID === process.env.GUILD_ID }
const StampsFor = (GuildID, UserID) => Stamps.filter(s => OnlyOn[s.Group]?.(GuildID) ?? true).map(s => ({ ...s, Why: WhyNot[s.Group]?.(UserID) ?? null }))

// Commands that can bring more than the "used n commands" stamps. The global level grows on other servers too, without a message here, and
// Iochi Mari can't tell anybody about hers: both are looked at after every command (AfterCommand), hers also right after one of her own
// commands (mari-signals.js)
const OfMari = ['mari', 'guess']
const Touches = { 'how-gay': ['howgay'], 'omikuji': ['omikuji'], 'lore': ['omikuji'], 'quick-math': ['games'], 'game-2048': ['game2048', 'games'] }

const LastSeasonOf = (doc) => OmikujiConfig.Key.reduce((n, tier) => n + (doc?.Counts?.[tier] || 0), 0)

// The user's book on a server: its own document + what counts everywhere (Shared) from their documents of the other servers.
// -> { Checked (this server), Stamps: Key -> when they first got it, Uses: commands on every server, Untold: Keys to tell them about,
// Exp: Key -> the EXP that stamp gave (here, else on another server), Paid: Keys that were counted here, World: Keys the global board has }
async function ReadBook(GuildID, UserID) {
    const Mine = {}, Exp = {}, Paid = new Set(), World = new Set(), Untold = new Set(), Docs = await StampBook.find({ UserID }).lean()
    for (const doc of Docs) {
        const Counts = (key) => doc.GuildID === GuildID || Everywhere.has(key)
        for (const [key, at] of Object.entries(doc.Stamps ?? {})) if (Counts(key)) Mine[key] = Math.min(Mine[key] ?? Infinity, at)
        for (const [key, exp] of Object.entries(doc.Exp ?? {})) {
            if (!Counts(key)) continue
            const here = doc.GuildID === GuildID
            if (here) Paid.add(key)
            if (here || !Paid.has(key)) Exp[key] = exp
            if (exp > 0) World.add(key)
        }
        for (const key of doc.Untold ?? []) if (Counts(key)) Untold.add(key)
    }
    return { Checked: Docs.some(doc => doc.GuildID === GuildID && doc.Checked), Stamps: Mine, Uses: Docs.reduce((n, doc) => n + (doc.Uses || 0), 0), Untold: [...Untold], Exp, Paid, World }
}

// Several documents (one per server) as one: key -> the numbers added up / the best one
const Sum = (maps) => maps.reduce((all, map) => { for (const [key, n] of Object.entries(map ?? {})) all[key] = (all[key] ?? 0) + n; return all }, {})
const Best = (list) => list.reduce((all, [key, n]) => ({ ...all, [key]: Math.max(all[key] ?? 0, Number(n) || 0) }), {})

const Survived = (level, per) => Math.max((level || 0) - 1, 0) * (per ?? QM.PerLevel)

// What the user did (Book = ReadBook), for the `Of` of every stamp: on that server for its level + /omikuji, on every server for the
// Shared groups. Only reads what `groups` need
async function ProgressOf(GuildID, UserID, groups, Book, Did = {}) {
    const Need = (group, Read) => (groups.includes(group)) ? Read() : null, Me = { GuildID, UserID }
    const [Rank, World, Checks, Draws, Scores, Games, Mari] = await Promise.all([
        Need('level', () => Level.findOne(Me).select('-_id total').lean()),
        Need('global', () => GlobalExp.findOne({ UserID }).select('-_id total').lean()),
        Need('howgay', () => HowgayUser.find({ UserID }).select('-_id SingleMin SingleMax AverageMin AverageMax SingleSpecial AverageSpecial SingleCounts AverageCounts Average Total').lean()),
        Need('omikuji', () => OmikujiUser.findOne(Me).select('-_id Cards Counts').lean()),
        //Both leaderboards: what somebody reached with typed answers still counts
        Need('games', () => QuickMathDb.find({ UserID }).select('-_id GameKey Mode Mods Score Level PerLevel').lean()),
        Need('game2048', () => Game2048Best.find({ userID: UserID }).select('-_id mode tile').lean()),
        (['uses', ...OfMari].some(g => groups.includes(g))) ? MariFeed(UserID) : null
    ])
    //A game with a mod that makes it easier counts for no stamp at all (owner, v2.14.0): not the best ones, not the one that just ended
    Did = { ...Did, Math: (EasyMath(Did.Math?.Mods ?? [])) ? undefined : Did.Math, Game2048: (Did.Game2048 ?? []).filter(g => !Easy2048(g.mods)) }
    const Sums = (Scores ?? []).filter(d => !EasyMath(MathModsOf(d.Mods) ?? []))
    const Gay = Checks ?? [], Averages = Sum(Gay.map(d => d.AverageCounts))
    return {
        owned: Book?.Stamps ?? {},
        level: FromTotal(Rank?.total).level,
        global: GlobalFromTotal(World?.total).level,
        uses: (Book?.Uses || 0) + (Mari?.uses ?? 0),
        mari: Mari,
        did: Did,
        day: new Date(Clock.Now() + 7 * 60 * 60 * 1000).toISOString().slice(5, 10),      // UTC+7, like every date typed by the owner
        cards: Draws?.Cards ?? {},
        mine: OwnCharacters(UserID),
        lastSeason: LastSeasonOf(Draws),
        howgay: {
            Min: Math.min(...Gay.flatMap(d => [d.SingleMin ?? Infinity, d.AverageMin ?? Infinity])),
            Max: Math.max(...Gay.flatMap(d => [d.SingleMax ?? -Infinity, d.AverageMax ?? -Infinity])),
            Total: Gay.reduce((n, d) => n + (d.Total || 0), 0),
            Averages: Object.values(Averages).reduce((n, v) => n + v, 0),
            Ranges: Object.keys(Sum([Averages, ...Gay.map(d => d.SingleCounts)])).length,
            Middle: Gay.some(d => (d.Average ?? []).some(v => v >= 50 && v < 51)),
            Special: Sum(Gay.flatMap(d => [d.SingleSpecial, d.AverageSpecial]))
        },
        //Points with the multiplier of the mods, like everywhere they are shown (without it a shown 1,520 could miss a goal of 1,500)
        math: Best(Sums.map(d => [d.GameKey, MathPoints(ScoreNow(d), MathModsOf(d.Mods) ?? [])])),
        mathLevel: Best(Sums.map(d => [d.GameKey, LevelNow(d.Level, d.PerLevel)])),
        //The best game of every difficulty + set of mods, and the one that just ended (a higher level with fewer points is possible).
        //survived = questions, whatever a level was when it was played
        mathGames: [...Sums.map(d => ({ from: String(d.GameKey).toLowerCase(), mods: MathModsOf(d.Mods) ?? [], survived: Survived(d.Level, d.PerLevel) })), ...(Did.Math?.From) ? [{ from: Did.Math.From, mods: Did.Math.Mods, survived: Survived(Did.Math.Level) }] : []],
        //The best game of every set of mods + the ones that just stopped (a bigger tile with fewer points is possible)
        games2048: [...(Games ?? []).map(d => ({ mode: d.mode, mods: ModsOf(d.mode), tile: d.tile || 0 })).filter(g => g.mods && !Easy2048(g.mods)), ...Did.Game2048]
    }
}

// What a stamp takes right now (stamps.js GoalOf)
const GoalFor = (s, p) => s.GoalOf?.(p) || s.Goal

// Changes the document of that server (made when there is none). -> the document before it
async function Write(GuildID, UserID, update) {
    const Run = () => StampBook.findOneAndUpdate({ GuildID, UserID }, update, { upsert: true }).lean()
    //Made by something else at the same moment: once more is enough
    return Run().catch(err => { if (err.code !== 11000) throw err; return Run() })
}

// First look at a user on that server: their old draws of /omikuji there were commands too
async function Start(GuildID, UserID) {
    const old = LastSeasonOf(await OmikujiUser.findOne({ GuildID, UserID }).select('-_id Counts').lean())
    await StampBook.updateOne({ GuildID, UserID, Checked: { $ne: true } }, { $set: { Checked: true }, $inc: { Uses: old } }, { upsert: true })
        .catch(err => { if (err.code !== 11000) throw err })      // checked meanwhile
    return ReadBook(GuildID, UserID)
}

/*
Gives the stamps the user reached. -> { New: stamps given right now, First: it was the first look at them, Exp: what the new ones gave here,
Earlier: { exp, stamps } = what was given now for stamps they had already, null = nothing }
groups = what can have changed, own = something they did themselves (only then the first look happens: nobody gets the stamps of their
whole past because somebody else checked them with /how-gay)
Who = { guild, user, member?, channel? }: the stamps also give EXP by their stars (owner, v2.19.0); without it none.
- every stamp in the book gives it once on every server where they use Seia (owner: no server should lose out), the global board gets it once.
  Also the ones from before that version and the first look (owner: else their work was for nothing): Earlier = what is given for stamps they
  had already, Elsewhere = false leaves that for later (somebody else did this, or nobody could be told now)
- `Exp` of the document of a server = what was counted there. With a penalty of 100% nothing is written: they get it once it's lifted
- nothing for the stamps of a level (EXP would make more EXP) and for the ones that can't be earned anymore (`Limited`: nobody new could get
  it). Who can't get a stamp here ('exempt', no /omikuji) never comes this far
*/
const NoExp = (s) => ['level', 'global'].includes(s.Group) || s.Limited
async function ExpOf(GuildID, UserID, list) {
    if (!Guilds[GuildID] || !list.length) return {}
    const Me = await Level.findOne({ GuildID, UserID }).select('-_id restrict').lean(), rate = Restrictions[Me?.restrict] ?? 1
    return (rate > 0) ? Object.fromEntries(list.map(s => [s.Key, Math.floor(Rates.Stamps[s.Stars - 1] * rate)])) : {}
}
// Tried again in the background when the database is away. gain-exp.js needs this file too: only loaded here
const Pay = ({ guild, user, member, channel }, amount, world) => Persist('EXP of new stamps', async () => {
    const { GainExp } = require('../Ranking/gain-exp')
    const After = await GainExp({ guild, user, member: member ?? await guild.members.fetch(user.id).catch(() => null), channel, amount, world, at: Clock.Now() })
    After().catch(err => Log.Error('EXP of new stamps: level up not told:', err))
})
async function GiveStamps(GuildID, UserID, groups, { own = true, Book, Did, Who = null, Elsewhere = own } = {}) {
    Book ??= await ReadBook(GuildID, UserID)
    const First = own && !Book.Checked
    if (First) Book = await Start(GuildID, UserID)

    const Here = StampsFor(GuildID, UserID).filter(s => !s.Why), Open = Here.filter(s => (First || groups.includes(s.Group)) && !Book.Stamps[s.Key])
    const p = (Open.length) ? await ProgressOf(GuildID, UserID, [...new Set(Open.map(s => s.Group))], Book, Did) : null
    const Reached = Open.filter(s => s.Of(p) >= GoalFor(s, p))

    //EXP: the new ones, and the ones they have that were never counted here
    const Late = (Who && Elsewhere) ? Here.filter(s => Book.Stamps[s.Key] && !Book.Paid.has(s.Key) && !NoExp(s)) : []
    const Gives = (Who) ? await ExpOf(GuildID, UserID, [...Reached.filter(s => !NoExp(s)), ...Late]) : {}
    if (!Reached.length && !Object.keys(Gives).length) return { New: [], First, Exp: 0, Earlier: null }

    //Two looks at the same moment: only the one that wrote a stamp first tells the user about it and gives its EXP
    const before = await Write(GuildID, UserID, { $set: Object.fromEntries([...Reached.map(s => [`Stamps.${s.Key}`, Clock.Now()]), ...Object.entries(Gives).map(([key, exp]) => [`Exp.${key}`, exp])]) })
    const New = Reached.filter(s => !before?.Stamps?.[s.Key]), Mine = Late.filter(s => Gives[s.Key] && before?.Exp?.[s.Key] === undefined), Sum = (list) => list.reduce((n, s) => n + (Gives[s.Key] ?? 0), 0)
    const Exp = Sum(New), Earlier = (Mine.length) ? { exp: Sum(Mine), stamps: Mine.length } : null, all = Exp + (Earlier?.exp ?? 0)
    if (all) Pay(Who, all, Exp + Sum(Mine.filter(s => !Book.World.has(s.Key))))
    return { New, First, Exp, Earlier }
}

// A stamp that says how it was earned (Proof in stamps.js) instead of how to get it. Later times = More lines, never in place of the first (owner).
// There's room for 3: with more of them the first, the newest, and between them one line with the versions of all the others (owner: every version
// it was completed in stays readable; the newest 5 of them if it ever gets that far)
function Proven(s, p) {
    const [first, ...more] = (s.At && s.Proof && p.mari) ? s.Proof(p) : []
    if (!first) return s
    const others = [...new Set(more.slice(0, -1).map(m => m.Version).filter(Boolean))].slice(-5).join(', ')
    const More = (more.length <= 2) ? more : [...(others) ? [{ vi: `Và ở Arcaea ${others}`, en: `Also on Arcaea ${others}` }] : [], more.at(-1)]
    return { ...s, vi: [s.vi[0], first.vi], en: [s.en[0], first.en], More }
}

// Everything /stamp-book shows: every stamp with At (when it was given, null = not yet) and Now (how far they are)
async function BookOf(GuildID, UserID) {
    const Book = await ReadBook(GuildID, UserID), All = StampsFor(GuildID, UserID)
    const p = await ProgressOf(GuildID, UserID, [...new Set(All.filter(s => !s.Why).map(s => s.Group))], Book)
    //After: like a secret one until the user has the stamp before it. Locked = that one is hidden too, so its name can't be the hint
    const Shut = (s) => !!s?.After && !Book.Stamps[s.After], Locked = (s) => Shut(s) && !Book.Stamps[s.Key] && Shut(All.find(x => x.Key === s.After))
    //Chained = it only waits for the stamp before it: a chain link on the picture, the "?" is for the real secrets (owner, v2.16.0)
    return All.map(s => ({ ...s, Secret: s.Secret || Shut(s), Chained: !s.Secret && Shut(s) && !Book.Stamps[s.Key], Hint: (Locked(s) && s.Hint.vi.includes('em mới cho xem')) ? FarHint : s.Hint, At: Book.Stamps[s.Key] ?? null, ...(s.Why) ? { Now: 0 } : { Goal: GoalFor(s, p), Now: Math.min(s.Of(p), GoalFor(s, p)) } }))
        .map(s => Proven(s, p))
        .map(s => (s.At || s.Now >= s.Goal) ? s : (s.Limited) ? { ...s, Why: 'over' } : (OfMari.includes(s.Group) && !HasMari(GuildID)) ? { ...s, Why: 'away' } : s)
}

/*
Somebody else's book (owner, v2.5.1): it only shows what the one who looks sees in their own book too, else a look at a friend's gives every
secret away. Theirs / Mine = BookOf() of both. `Veil` = they have it, the one who looks doesn't know it: its stars and the day stay, the rest is "???"
*/
function VeilBook(Theirs, Mine) {
    const Know = new Map(Mine.map(s => [s.Key, s]))
    return Theirs.map(s => {
        const own = Know.get(s.Key)
        if (!own || own.At) return s
        //A character of /omikuji: the name is no secret, the face is
        if (!own.Secret) return (s.Face && s.At) ? { ...s, Veil: true } : s
        if (!s.At) return { ...s, Secret: true, Chained: own.Chained, Hint: own.Hint }
        const Hint = (lang, word, none) => (own.Hint[lang]) ? `${word}: ${own.Hint[lang]}` : none
        return {
            ...s, Veil: true, Secret: false, More: undefined, Chained: own.Chained,
            vi: ['???', 'Sensei chưa mở ấn này'], en: ['???', 'You haven\'t found this one'],
            Note: { vi: Hint('vi', 'Gợi ý', 'Sensei tự đi tìm nhé, em không mách đâu.'), en: Hint('en', 'Hint', 'Look for it yourself, I won\'t tell.') }
        }
    })
}

// How many people of the server have each stamp: Key -> number. People of the server = who has a book there + UserID (the one
// looked at: they can have stamps from another server without a book here)
async function OwnersOf(GuildID, UserID) {
    const People = new Set([UserID, ...(await StampBook.find({ GuildID }).select('-_id UserID').lean()).map(doc => doc.UserID)]), Owners = {}
    for (const doc of await StampBook.find({ UserID: { $in: [...People] } }).select('-_id GuildID UserID Stamps').lean()) {
        for (const key of Object.keys(doc.Stamps ?? {})) if (doc.GuildID === GuildID || Everywhere.has(key)) (Owners[key] ??= new Set()).add(doc.UserID)
    }
    return Object.fromEntries(Object.entries(Owners).map(([key, who]) => [key, who.size]))
}

// "▸ **Kim Đan** ★★ · Đạt level 10", the stars as emojis. plain = as characters: a long list would get too long for a message
const StampLine = (s, vi, plain = false) => {
    const [name, how] = s[(vi) ? 'vi' : 'en']
    return `▸ **${name}** ${((plain) ? '★' : Star).repeat(s.Stars)} · ${how}${(s.Secret) ? (vi ? ' (ấn bí mật)' : ' (secret stamp)') : ''}`
}
const MaxLines = 12
function StampLines(New, vi) {
    const best = [...New].sort((a, b) => b.Stars - a.Stars), more = best.length - MaxLines
    return best.slice(0, MaxLines).map(s => StampLine(s, vi)).join('\n') + ((more > 0) ? `\n-# ${vi ? `... và ${more} ấn nữa` : `... and ${more} more`}` : '')
}

// Stamps the user can't be told about right now (Discord only shows private messages under their own command): next time
const TellLater = (GuildID, UserID, New) => StampBook.updateOne({ GuildID, UserID }, { $addToSet: { Untold: { $each: New.map(s => s.Key) } } })
// They know now. The Shared ones may wait on another server, a level stamp there is another one than here
const Told = (GuildID, UserID, keys) => Promise.all([
    StampBook.updateOne({ GuildID, UserID }, { $pull: { Untold: { $in: keys } } }),
    StampBook.updateMany({ UserID }, { $pull: { Untold: { $in: keys.filter(key => Everywhere.has(key)) } } })
])

// "New stamp!" message under a command, only the user sees it (owner's choice, under /stamp-book too: the book itself is public).
// -> false when it couldn't be shown
// Line about the EXP for stamps they had already: from before v2.19.0, or from another server
const EarlierLine = ({ exp, stamps: n }, vi) => `<:SeiaSip:1244890166116618340> **+${exp.toLocaleString('en-US')} EXP** ${vi ? `cho **${n}** ấn Sensei đã có sẵn trong sổ` : `for the **${n}** stamp${(n === 1) ? '' : 's'} already in your book`}`
async function Announce(interaction, New, First, Exp, Earlier) {
    const vi = await IsVi(interaction), best = New.reduce((a, b) => (b.Stars > a.Stars) ? b : a), n = New.length
    const Embed = SeiaEmbed(interaction, Colors[best.Stars - 1])
        .setTitle(`<:seiaheh:1244128244664504392> **${vi ? 'Sổ Ấn - Ấn Mới!' : `Stamp Book - New Stamp${(n === 1) ? '' : 's'}!`}**`)
        .setDescription(`${(First && n > 1)
            ? (vi ? `Em xem lại những gì Sensei đã làm từ trước tới giờ và đóng luôn **${n}** ấn vào sổ rồi đó:` : `I looked back at everything you did so far and put **${n}** stamps in your book, Sensei:`)
            : (vi ? `Em vừa đóng **${n}** ấn mới vào sổ của Sensei:` : `I just put **${n}** new stamp${(n === 1) ? '' : 's'} in your book, Sensei:`)}\n${StampLines(New, vi)}${(Exp) ? `\n<:SeiaSip:1244890166116618340> **+${Exp.toLocaleString('en-US')} EXP** ${vi ? 'từ ấn mới' : 'from new stamps'}` : ''}${(Earlier) ? `\n${EarlierLine(Earlier, vi)}` : ''}\n-# ${vi ? 'Xem cả cuốn sổ bằng `/stamp-book`' : 'See the whole book with `/stamp-book`'}`)
    const files = []
    try {
        const file = 'stamp.png'
        files.push(new AttachmentBuilder(await StampImage(best), { name: file }))
        Embed.setThumbnail(`attachment://${file}`)
    } catch (err) {
        Log.Error('Stamp picture failed:', err)
    }
    //Refused: the command never answered (a form), or took longer than 15 minutes (a game)
    return interaction.followUp({ embeds: [Embed], files, flags: MessageFlags.Ephemeral }).then(() => true, () => false)
}

// Tells the user about their new stamps (Exp = what they gave) + the ones that waited (Late = their book, ReadBook). Not possible = next time
async function Tell(interaction, { New = [], First = false, Exp = 0, Earlier = null }, Late = null) {
    const { guild, user } = interaction, late = Late?.Untold ?? [], News = [...New, ...Stamps.filter(s => late.includes(s.Key))]
    if (!News.length) return (Earlier) ? void await interaction.followUp({ content: EarlierLine(Earlier, await IsVi(interaction)), flags: MessageFlags.Ephemeral }).catch(() => {}) : undefined
    //One that waited and wasn't counted here before is part of Earlier already
    const told = await Announce(interaction, News, First, late.reduce((n, key) => n + (Late.Paid.has(key) ? Late.Exp[key] : 0), Exp), Earlier)
    if (told && late.length) await Told(guild.id, user.id, late)
    if (!told && New.length) await TellLater(guild.id, user.id, New)
}

// The stamps that wait for them (TellLater), under a button they pressed. -> false when there are none (anymore)
async function TellWaiting(interaction) {
    const Book = await ReadBook(interaction.guild.id, interaction.user.id)
    if (!Book.Untold.length) return false
    await Tell(interaction, {}, Book)
    return true
}

const WhoOf = ({ guild, user, member, channel }) => ({ guild, user, member, channel })

// Something they did with a button after the command itself was done (the welcome slips of /omikuji): doesn't count as a command.
// interaction = the one of the button, Did = like interaction.Did
async function AfterMore(interaction, groups, Did) {
    const { guild, user } = interaction
    await Tell(interaction, await GiveStamps(guild.id, user.id, groups, { Did, Who: WhoOf(interaction) }))
}

/*
After every command that worked: counts it, then looks at the stamps it can have brought.
interaction.Did = what just happened and isn't in the database, set by the command itself (for stamps like "tile 512 within 270 moves"):
- /omikuji: { Drew: the card }, only when one was really drawn
- /lore: { Lore: true }
- /game-2048: { Game2048: [{ mode, mods, tile, score, points, lost, over, undos, spentAt, defused, feats }] } every game that stopped (over = lost or ended,
  false = only saved), Feats() in Game-2048/2048-Play.js
- /quick-math (single player): { Math: { From (starting difficulty), Mods, Level, Score, Quick, Left } } (Quick = most right answers in a row within 2 seconds each, Left = least time left
  at a right one, in seconds)
*/
async function AfterCommand(interaction) {
    const { guild, user, commandName } = interaction
    if (!DbReady()) return
    await Write(guild.id, user.id, { $inc: { Uses: 1 } })
    const Book = await ReadBook(guild.id, user.id)
    const Given = await GiveStamps(guild.id, user.id, ['uses', 'global', ...OfMari, ...(Touches[commandName] ?? [])], { Book, Did: interaction.Did, Who: WhoOf(interaction) })
    await Tell(interaction, Given, Book)

    //The result of /how-gay belongs to the person who was checked: told after a command of their own
    const target = (commandName === 'how-gay') ? interaction.options.getUser('user') : null
    if (!target || target.id === user.id || target.bot) return
    const Theirs = await GiveStamps(guild.id, target.id, ['howgay'], { own: false, Who: { guild, user: target, channel: interaction.channel } })
    if (Theirs.New.length) await TellLater(guild.id, target.id, Theirs.New)
}

module.exports = { OfMari, TellWaiting, AfterCommand, AfterMore, GiveStamps, TellLater, BookOf, VeilBook, OwnersOf, ProgressOf, StampsFor, StampLine }
