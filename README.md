# YurizonoSeia
Yep... Back to my original server - Lazy Gang

Nekorin727 - The TRUE Owner Of This Bot

> v2.19.0 (heh.)

## Artwork

The picture under the changelogs is **わいるどセイア** by [むぎせぱ](https://www.pixiv.net/artworks/130516759) ([Pixiv](https://www.pixiv.net/users/13971232), [X](https://x.com/daisepazon)). All rights belong to the artist: it is only made smaller, used for nothing commercial, and will be taken down if they ask. It isn't covered by the license of this repository.

The icons of `/stamp-book` (`Assets/Achievements/icons.js`) are from [game-icons.net](https://game-icons.net), by Lorc, Delapouite & contributors, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Only their colours are changed.

## Changelog - v2.19.0

- EXP from the Stamp Book: every stamp gives EXP by its stars (10 / 20 / 50 / 100 / 250 / 500), once, apart from the daily EXP of the minigames. A stamp that counts on every server gives it on each of them, the global board gets it once. The stamps you already have count too, with your next command. None for the stamps of a level and for expired ones
- Stamp Book: 3 new stamps for different cards of Iochi Mari's `/song-gacha` (225, 575, 700). "Complete Works" says how many cards you had, with which version of Iochi Mari and Arcaea, and new songs don't take it away. 249 stamps in all, 223 on All Factor
- Stamp Book: the effort behind every stamp was measured again, 43 of them have other stars now (20 up, 23 down). Nobody loses a stamp. The secret ones of `/game-2048` say which mod they need, in the hints too
- EXP from Iochi Mari's `/song-gacha`: 3 per draw (2 before), +5 for a 4-star card (2 before), +30 for a 5-star one (15 before), still +100 for a 6-star one

## Changelog - v2.18.0

- EXP from Iochi Mari's `/song-gacha`: 2 per draw, +2 for every 4-star card, +15 for a 5-star one, +100 for a 6-star one. It counts for the 600 a day of the minigames and starts with her newest version

## Changelog - v2.17.0

- EXP from minigames: `/quick-math` single player, `/game-2048` and Iochi Mari's `/song-guess` single player. The more points the more EXP, 600 a day at most per server for all of them together, `/rank` shows today's. A saved 2048 game that goes on only counts the points it gained. None in multiplayer, nor with a mod that makes the game easier
- `/quick-math-top`: the points and levels of records from before v2.16.0 are shown as the rules of today would have them

## Changelog - v2.16.1

- `/quick-math-top`: older records show their level in the new way (10 questions per level), the scores stay the same
- Stamp Book: the `/quick-math` stamps count the points with the multiplier of the mods, as they are shown at the end of a game

## Changelog - v2.16.0

- `/quick-math`, single player: a level is 10 questions now (20 before), so lives come back twice as fast. The difficulty goes up every 3 levels (level 4, 7, 10...), the equations get longer every 3 levels (level 3, 6, 9, 12). Points are counted like before
- Stamp Book: a stamp that waits for the one before it shows a chain link now and says which one opens it (the `/quick-math` stamps of one difficulty too), the "?" is only for the secret ones
- The goals of the highest `/quick-math` stamps are even now: 1500 on Asian (was 3000), 125 more for each easier difficulty, up to 2250 on Easy
- Stamp Book: the picture of Feeling the Way was nearly empty

## Changelog - v2.15.3

- Stamp Book: one more secret stamp. 246 in all, 220 on All Factor

## Changelog - v2.15.2

- The messages about new stamps and level ups show the stars of a stamp with the same star as the pictures of the stamp book, as an emoji

## Changelog - v2.15.1

- Games with a mod that makes them easier are not on the leaderboards anymore (`/quick-math-top`, `/game-2048-top`). Their scores stay as your own best with these mods

## Changelog - v2.15.0

- `/quick-math`: new easy mod Hint x0.30. With 30% of the time left you are told between which numbers the answer is, that leaves half of the choices
- The multipliers of the easy mods are the same in `/quick-math` and in Iochi Mari's `/song-guess` now: Fewer Answers x0.30 (0.50 before), Half Time x0.40 (0.30), Extra Lives x0.40, Hint x0.30
- Stamp Book: 2 more stamps for using commands, 7500 (Through Thick and Thin) and 15000 (Earth-Shattering), the last one. Inseparable (2500) has 4 stars instead of 5. 245 stamps in all, 219 on All Factor

## Changelog - v2.14.0

- `/quick-math`, Face Down: press a card and its whole row opens for 3 seconds, press an open one to pick it. Only one row is open at a time, as often as you like until the time is up. A question has 2 seconds more for every row (Easy 29 s, Asian 16 s). Before, all of them were turned over once, and not picking one within 3 seconds cost a life
- New mods that make a game easier, with a multiplier below 1 like osu!'s Easy and No Fail. `/game-2048`: Rewind x0.60 (undo 5 moves in a row), Second Wind x0.50 (stuck or blown up: saved 3 times), Broom x0.70 (every 20 moves a smallest tile goes). `/quick-math`: Fewer Answers x0.50, Half Time x0.30 (twice as much time), Extra Lives x0.40 (6 instead of 3). Games with one of them don't count for the stamps
- `/game-2048`, Frozen: the same number pushed into a frozen tile merges with it and breaks the ice
- `/minigames`: 2 pictures instead of the big table, what every mod does and which ones don't go together

## Changelog - v2.13.1

- `/game-2048`, Move Limit: games saved before v2.13.0 go on with the new limits too, and an undo costs a move there as well. Only a game with 10 moves or less left that way keeps its old limit for the tile it's on its way to

## Changelog - v2.13.0

- Score multipliers of the mods are small ones like in osu! now (x1.03 - x1.16, before x1.25 - x3.75), in `/game-2048` and `/quick-math`. The ones of the difficulties stay. Every score ever made counts with the new multipliers by itself
- `/game-2048`, Crossed Wires: the 4 arrow buttons themselves trade places every 10 moves, a button always goes where it points (before they lied)
- `/game-2048`, Move Limit: closer to the fewest possible with every tile: 256 within 130 moves (+ 10%), 512 within 249 (+ 6%), 1024 within 489 (+ 4%), 2048 within 967 (+ 3%), then + 2%. An undo costs a move itself and is locked with the last one. Saved games keep the rules they started with
- Stamp Book: High Stakes wants x1.20 instead of x10, The Technique of No Technique has 3 stars instead of 4

## Changelog - v2.12.1

- `/lore`: whoever wrote a character always sees its portrait, without drawing it in `/omikuji`, and gets the stamp of that character with it

## Changelog - v2.12.0

- `/game-2048`: new mod Move Limit x3. Every tile from 256 on has to come within the fewest moves possible + 10%: 256 within 130 moves, 512 within 259, 1024 within 517, 2048 within 1033. Out of moves = game over, undone moves count too. Not with Twins
- `/game-2048`: Crossed Wires goes with every other mod now, it only changes what the 4 arrow buttons do
- `/minigames`: a picture shows which mods go together, for Game 2048 and Quick Math
- Stamp Book: 3 stamps for Move Limit (tile 256, tile 512, a secret one). 243 stamps in all, 217 on All Factor

## Changelog - v2.11.0

- Stamp Book: 3 stamps for the new mods of Iochi Mari's `/song-guess` (her v2.15.0): Face Down, Memory, and Hidden + Memory, 10 right answers in a game that started on Master or harder. 240 stamps in all, 214 on All Factor
- Etched in Memory (Hidden), Godspeed (Blitz) and Life or Death (Hardcore) also only count from Master up now, whoever has them keeps them

## Changelog - v2.10.0

- `/quick-math`: 2 new mods for the answers, they don't fit together. Memory x1.5: hidden after 40% of a question's time, the buttons still work, press the right place from memory. Face Down x1.25: hidden until [Turn over] is pressed, then there are 3 seconds to pick one
- `/game-2048`: new mod Crossed Wires x2.5, against playing by muscle memory. Every 10 moves the 4 arrow buttons are secretly mixed up, the game says where the last press went, a bad try can be undone. Not with Twins, Swap, Stone or the bombs
- Stamp Book: "Muscle Memory" and "Dead Certain" for the 2 mods of `/quick-math` (20 questions from Hard up), 3 for Crossed Wires (tiles 256 / 512 / 1024). 237 stamps in all, 211 on All Factor
- Stamp Book, 2048: the top tiles were far too high for the hard mods. Now 512 for the 3 bombs and Hidden + Swap, 1024 for Swap, Crossed Wires, Blitz, Gravity and Stone, the sets with Blitz 512. Nobody loses a stamp
- Fixed: names in boxes with buttons or menus (Components V2) pinged the people for real, for example everybody on a leaderboard page. Nobody is pinged there anymore unless a message asks for it
- `/help`, Changelog: every section with its first lines and one line for each of the last versions, instead of only the headings

## Changelog - v2.9.0

- Stamp Book: 8 stamps for the mods of `/quick-math`: one per mod, one for Hidden + Linked List, one for 4 mods at once. Each takes 20 questions in a game that started on Hard or harder, nothing to farm on Easy. 232 stamps in all, 206 on All Factor

## Changelog - v2.8.0

- `/quick-math` single player has mods, 0 - 4 per game, any set fits, multipliers are multiplied: Find X x1.5 (`12 + x = 20`), Linked List x1.5 (goes on from the last answer), Hidden x1.5 (the equation disappears after 3 seconds), Close Call x1.25 (wrong answers right next to the right one), Blitz x1.5 (one clock for the whole game, 3 times the time of a question, right answers add 40% of it, slowly down to 20%), Hardcore x2 (one life). New setup: difficulty + mods, then [Start]
- One best score per difficulty and set of mods, saved without the multiplier. `/quick-math-top` shows the best game of each player with its multiplier, new option `mod`. Old scores are kept
- `/minigames`: the number of answers was still the one from before v2.6.0
- New stamps right after a command of Iochi Mari (from her v2.14.0 on), not only after the next command of Seia. She leaves a line with a button in that channel, the stamps are shown in private when the user presses it. The line goes away after that, or after 3 minutes (then they are told with the next command, like before). Nothing is posted for private answers of Mari
- `/game-2048`: a long best score was cut off in the mod select when the multiplier was long too

## Changelog - v2.7.1

- Log: a command or button that isn't answered in Discord's 3 seconds ("This interaction failed") leaves a line now, with what was slow: Seia herself or the connection. Until now the log showed nothing

## Changelog - v2.7.0

- Stamp Book: a section for Iochi Mari's `/song-guess` (single player), 25 stamps: right answers, rows, best games, one per mod, sets of mods, hard difficulties, 2 secret ones. What could be farmed on Easy only counts from Master up. Counted by Mari since her v2.13.0, Seia only reads her numbers (`StampFeeds` and `GuessScores`)
- Stamp Book: "Story Time" (open `/lore`, Lazy Gang), "Ruby" (every 6-star card) has 6 stars now, "Karma Below Zero" (the 6-star pity) is gone. 224 stamps in all, 198 on All Factor, the whole book has 5 pages. Its emotes stay in memory, so turning pages doesn't download them again
- Fixed: a message with a picture that had to be sent a second time (lost connection) was always refused by Discord
- Fixed: `/quick-math` multiplayer: picking something and pressing [Start] right after could leave the setup card on top of the game

## Changelog - v2.6.1

- Stamp Book: the stamp for every 4-star card of Mari's `/song-gacha` has 4 stars and the one for every 5-star card 5 (they were the wrong way round)

## Changelog - v2.6.0

- New `/lore` (Lazy Gang only, like `/omikuji`): the world of LazyTale in short. The map and the old world, 7 regions + Nanaoden, 5 roads, 9 characters, the beginning and the two endings, who wrote what. A menu picks the section, buttons turn the pages. Texts from the lore forum, corrected to what `/omikuji` shows today. The portrait of a character stays hidden until you met them in `/omikuji`. The pictures are made with AI (ComfyUI), there is no budget: every page says so
- `/quick-math` single player: 4 answers on Easy + Normal, 6 from Hard to Extra, 8 on Phantasm + Asian (before: 4 up to Lunatic, then 6)
- `/game-2048`: the bombs were too easy. Time Bomb is called Double Trouble now: 2 bombs at once on any tile from 2 to 64, every 10 moves, x3.25. True Time Bomb is called Time Bomb: 20 seconds instead of 30, x3.75. Random Bomb: every 15 moves instead of 30, x3. The longer a game, the more often they come (up to every 5 moves / 5 seconds after the last one / 8 moves). Saved games, scores and stamps are kept (best scores are shown with the new multipliers), "Bomb Squad" = 50 bombs. Fixed: with Frozen a bomb could miss its turn (the ice took the only tile it was allowed to land on). The number of defused bombs is shown
- Stamp Book: new stars for all 199 stamps, shared out like a bell (5 / 15 / 30 / 30 / 15 / 5% for 1 - 6 stars) instead of the shares of a gacha. 11 stamps have 6 stars, at least one in every section
- Names of the level stamps: the server level is the position in the sect (Errand Runner - The Ancestor, every server is one), the global level the realm of cultivation (Qi Refining - Ascension, one per person). Before, a person had two realms at once
- Level up messages show position and cultivation, a new realm gets its own message

## Changelog - v2.5.1

- `/stamp-book user:`: somebody else's book only shows what your own book shows you. Secret and locked stamps they have and you don't are "???" with the stars, the day and the hint, faces of characters you haven't met stay a "?"

## Changelog - v2.5.0

- Stamp Book: a section for Iochi Mari, the sister bot, with 22 stamps for her `/song-gacha` (draws, first cards, collections, 4 secret ones). Seia only reads what Mari writes in her own database (collection `StampFeeds`), both bots use the same MongoDB on the phone: no setting needed, and without it the section just stays empty
- Mari's commands count together with Seia's in the "used n commands" stamps, her draws from before that too
- On a server without Mari the stamps of that section are taped and not counted, stamps earned elsewhere stay
- `/stamp-book`: the whole book is turned page by page, one picture each. Only the page that is shown gets drawn
- Database: 10 connections at most instead of 100, unused ones are closed after a minute

## Changelog - v2.4.1

- `/quick-math-top` has 2 boards that never mix: multiple choice (default, starts from zero) and the old scores with typed answers (`board:[Typed]`, closed). The stamps count both
- `/quick-math-reset` writes a backup of the scores to `backups/` first, no backup = nothing deleted

## Changelog - v2.4.0

- `/quick-math` single player is multiple choice: 4 answers (Easy - Lunatic) or 6 (Extra - Asian), one of them right, picked with a button. 3 lives per game instead of 3 attempts per question, one back at each level. The whole game is one message. Wrong answers are made from real mistakes and placed so that no trick (last digit, middle number...) finds the right one. Multiplayer is still typed. The stamp "In a Flash" needs 3 quick answers in a row now
- `/game-2048` Time Bomb: a bomb every 5 moves instead of 10, x2.5 instead of x2.25, no longer with Stone (saved games go on), "Bomb Squad" = 100 bombs
- `/stamp-book` and `/help`: a menu for the section, buttons for its pages (8 commands per page at most), like Iochi Mari's collection
- `/game-2048`: a button is answered the moment it's pressed, the board is drawn after that (before, the answer came with the picture: more than 3 seconds of drawing + upload = "This interaction failed"). Pictures are JPEG now: about a third of the work per move for the phone
- `/game-2048`: a board left behind when Seia is closed or killed loses its dead buttons at the next start and says how to go on. A result that couldn't be shown is tried again in the background
- `/game-2048`: [End the game] and [End it] only take the second press once their question is on the screen, presses Discord already called failed don't count
- `/game-2048` Hidden + Swap: while the board is hidden, swapped tiles only show their place (dashed), not their number
- Buttons from before a restart, on any message, get a private explanation instead of "This interaction failed"
- `/quick-math` multiplayer: answers are listened to during the whole game (a quick one could arrive before Discord had confirmed the question and was lost), and when the time is up Discord is asked once for answers that never arrived. Long games no longer try the expired token of the command first
- Stamp Book: hidden stamps of a row open one step at a time, new stars for all 177 stamps (shares like the cards of Iochi Mari's `/song-gacha`), Four Symbols / Eight Trigrams = 4 / 8 different mods in any combination

## Changelog - v2.3.1

- The restore of the old `/how-gay` stats: `/how-gay` is paused while the counted numbers are written (less than a minute, no cooldown), not while they're counted. Checks that are running are waited for. `/how-gay-stats-reset` waits until the restore is done, else the deleted numbers would come back

## Changelog - v2.3.0

- `/game-2048` has mods, like osu!: 11 of them, 3 at once (4 with Blitz), each with a score multiplier (together they are multiplied): Rotate x1.25, Frozen x1.25, Blitz x1.75, Hidden x2, Gravity x2.25, Twins x2.25, Time Bomb x2.25, Swap x2.5, Stone x2.75, Random Bomb x2.75, True Time Bomb x3.25. Pairs hardly anybody could play don't fit, the card says which. Rules of each one: `/minigames`
- New setup in 2 steps: saved games first, then the mods of a new game. 10 saved games per server, one per set of mods, so a new game never replaces another one. Blitz and the True Time Bomb run on Discord's clock (stopped while the board is drawn) and can't be saved
- `/game-2048-top`: one board for every mod together (scores with their multiplier) + one per mod. The option is called `mod` now. Old records and saved games are kept
- `/stamp-book`: 80 new stamps, 177 in all (152 on All Factor). Game 2048 has its own section (72): tiles 256 to 4096 of every mod, few moves, sets of 3 and 4 mods, 17 secret ones. Only the lowest stamp of a mod is shown, getting it shows the others. "Godspeed" is called "Lean" now. `/quick-math` has 3 per difficulty (the first right answers, 1000 points, a top one between 2000 and 5000, Asian 3000) + 2 for climbing from Lunatic / Hard to Asian in one game. The 5 other characters of `/omikuji` have a stamp too (Lazy Gang), with their own faces, a "?" until you met them
- `/how-gay-stats`: the old results are counted again, once, from Seia's own messages (they say who was checked and the result): also what was lost when the database started over and what was reset. In the background after the start (about an hour), not for the people `/how-gay` refuses to check
- `/check-cooldown`: the commands still on cooldown are listed first, the ready ones by category. The commands are clickable, and it says which ones share a cooldown
- The welcome slips of `/omikuji` are given once per server: a server that gets `/omikuji` one day has its own 20

## Changelog - v2.2.0

- `/omikuji` (Lazy Gang): 20 free welcome slips, once per person, no end date. A button under `/omikuji` opens them, also when the slip of today is already drawn. Same chances as a daily draw, they count in the stats and for the stamps
- `/game-2048`: the board is a picture (new / merged / swapped tiles, score, best score, countdowns of the Hidden and Swap modes), a setup card (mode, best scores, saved game), clear buttons: "Save for later" (the old X was a save button all along) and "End the game" (twice). A new game over a saved one asks first, fast clicking doesn't get stuck
- Fixes: an undo in the Hidden / Swap / Anomaly modes shows exactly the tiles that were seen before that move, the same game can't be opened twice
- `/stamp-book`: 5 new stamps for tile 1024 (one per mode of 2048 + all 4 modes), 97 in all (77 on All Factor). "When You See It" needs a finished 2048 game

## Changelog - v2.1.0

- `/stamp-book`: the stamps for the global level, commands used, minigames and `/how-gay` are counted over every server now. Numbers are added up (6000 commands here + 4000 there = 10,000), of scores and tiles the best one counts, and a stamp got on one server is in the book on all of them. Only the server level and `/omikuji` (Lazy Gang only) stay per server. Nobody loses a stamp; leaderboards and stats stay per server
- `/stamp-book` + `/omikuji-stats`: pictures in a new shape with much bigger texts, readable on PC and phone without opening them. The first page of the book shows every seal, the details show 10 stamps per page. Long numbers never run into the text next to them
- `/omikuji-stats`: a character card that was never drawn is a "?" now, no more spoilers

## Changelog - v2.0.1

- Level up messages rewritten in Seia's words, in the language the person chose (never chosen = Vietnamese, with a small line about `/setup-language`). The levels with a stamp (1, 5, 10, 20...) are a "breakthrough" with its seal, the others show the realm of cultivation (early, middle, late, peak) and Seia's opinion about it; new tier, roles, stamps and the EXP left to the next level below
- `/stamp-book`: 6 stamps per row instead of 4, as upright cards (seal, name, stars, condition). The sections are shared more evenly between the two pictures, the numbers per star go under the one with room left

## Changelog - v2.0.0

**`/omikuji`, redone from scratch** (Lazy Gang only, its commands aren't registered on other servers anymore)
- The world of LazyTale: 52 scenery cards of 13 places + 6 character cards, 14 fortunes, a new slip (one saying + 4 of 8 short verdicts). Each character card 1%, Yukizora Rin 0.7%, the rest shared evenly
- `/omikuji-stats`: fortunes with the real / set rate, the characters, the collection of all 52 cards. The draws of before are kept as "last season"

**`/stamp-book`** (achievements are back)
- 92 stamps on Lazy Gang, 72 on All Factor, 1 to 6 stars: server and global levels, commands used, `/quick-math`, `/game-2048`, `/how-gay`, `/omikuji`. 22 of them are secret (18 on All Factor), with a hint
- A menu opens the details of each section: what Seia says about every stamp, the progress, how many people of the server have it
- Everything done before counts at the first command after the update. Stamps are kept through resets, and every server has its own book
- People `/how-gay` never checks see that section behind a ban tape, it isn't counted in their total

**Levels**
- Server levels: `500 + 30 × level` EXP to the next one (cheaper below level 10), level 100 = 198,070 EXP instead of 1,042,450. Nobody loses a level. Global levels keep their formula
- Only the total EXP is saved, levels are always computed from it (migration `v9`, backup first)
- The tiers of `/rank` go up to level 100 (global: 50), level up messages have the colour of the tier
- Lazy Gang: 25 level roles up to level 100. Seia makes the 13 new ones, names and colours of the 12 old ones change (backup first)
- **Gift** (migration `v10`, backup first): 3000 EXP for everyone in the database, on every server's board and on the global one. Only this once

**Other**
- New versions announce themselves in the announcement channels at their first start (X.0.0 and X.Y.0). `/changelog` is only for reading, `send-to` is gone
- The footer picture stays the same during a command

## Changelog - v1.14.4

- `/help` Credits: one more name in Special Thanks, for the ideas and the art style reference of 2024 behind the `/omikuji` characters
- `/help` Credits: new part "Lore LazyTale" for the authors of the lore's characters (Kinomiya Youko, Nakao Mitsuo)

## Changelog - v1.14.3

- `/how-gay-stats` **[Details]**: on a computer the two pictures were not equally wide (Discord shrinks a tall one). They have exactly the same size now: the last 100 checks on the first, all time + the special cases on the second

## Changelog - v1.14.2

- `/avatar` with `[Banner]` / `[Guild + Banner]`: the avatar and the banner are in one box, one under the other, instead of two messages

## Changelog - v1.14.1

- `/how-gay-stats` **[Details]**: two pictures one under the other (the 4 charts, the special cases) instead of a single tall one, each can be opened on its own

## Changelog - v1.14.0

**`/how-gay-stats`**
- A user's picture has the layout of the server's: the ranges with the real / set rate, the luck of the two extreme ones, every special case
- **[Details]** button: the 4 charts of before (single / average checks, the last 100 / all time) + the special cases split into single and average checks
- Which special cases a user got is saved now. The older ones come from the 100 recent results of each kind that are kept (migration `v8`); what is older than that is only a number ("case unknown")
- The ranges have names instead of Type-0 to Type-7: Giga Chad, Straight, NPC, Bi, Sus, Denial, Rainbow, MAX GAY (`Name` in `Assets/Howgay/config.js`). Texts in the dark colours are lighter

**`/exp-event multiplier`** (2 to 5, whole numbers): the EXP of every message x that while the event runs, with the normal cooldown. Not set = 2, or what the current event has. The old fixed event rate (5 - 24) is gone

**Fixes**
- `/how-gay-stats`: the picture is back. Since v1.6.2 the message asked for a file with another name than the one sent, Discord refused it and only the text was shown
- Errors, in the chat and in the log channel, are in the language the person chose with `/setup-language` (not set = the one of their Discord app). Background work: the language of the owner

## Changelog - v1.13.2

- `/rank`: levels of 3 digits and more touched the thin line inside the hexagon, 4 and more slipped below the middle, 6 were cut. They now shrink to fit and stay in the middle

## Changelog - v1.13.1

- The line under every message says `LYG Code V3`: the code was rewritten a while ago, V2 was the old one
- `/announcement`: emojis pasted from a server Seia isn't in are reported to whoever posts it, the form says so too

## Changelog - v1.13.0

**The EXP event is set with a command**: `/exp-event` (bot owners)
- `end` and `start`: `YYYYMMDD-HHMM` like the commit messages (`20261231-2359`, always UTC+7), or epoch time. No `start` = now, a later one plans the event ahead
- `end:off` stops it, nothing typed shows the current one. One event for every server that gives EXP
- The dates are in the database: the event goes on after a restart, no more editing the code (`Exp.Event.End` is gone)

**`/announcement`**
- Pictures and files are uploaded in the form (10 at most) instead of an image link: pictures are shown as a grid in the announcement, any other file is a download under them
- The post is one Components V2 box, so files stay inside it. The text holds 3300 characters
- `:emoji_name:` becomes the real emoji: the server's first, then the ones of Seia's other servers. Names she doesn't know stay as typed, and she says which
- Only the "message above it" box can ping, a mention inside the text doesn't
- When it can't be posted (file too big, missing permission), nothing is posted and the text comes back as a file

**Art channels** (`Channels.Gallery` in `Utils/config.js`)
- All Factor's `#art-dumping` gets the vote reactions of Lazy Gang's "Cute Not Lewd", which keeps them too
- Chatting, commenting and several pictures in one message are fine now: Seia only reacts to messages with pictures and doesn't delete anything
- Uploaded or forwarded pictures and links that show one count (pixiv, direct links, X links Seia converted...), videos don't
- Fixed: uploading a picture together with an X / Reddit / Instagram / TikTok / Facebook link lost the picture, because the message was replaced by the converted link. Messages with files are left alone now, on every server

## Changelog - v1.12.2

- All Factor has its own log channel, `#seia-log`, in the same format as Lazy Gang's: deleted or edited messages, and the moderation commands (`/ban`, `/kick`, `/timeout`, `/warn`...). Each server's log stays in its own channel, one for everything (`Channels.MessageLog` in `Utils/config.js`, by guild ID; `Channels.ModLog` is gone)
- Seia makes that channel herself at her first start, only the admins of the server see it. They can rename or move it; if they delete it, she doesn't make it again
- The first message there is a note from the bot owner (`Assets/MessageLog/notices.js`), sent once: what the channel is for, and which commands work in All Factor (all of them but `/omikuji` and `/omikuji-stats`). Only that note is forwarded to Lazy Gang's log channel, so the owner sees it's done

## Changelog - v1.12.1

- The code of an error is the standard one, to look it up: Discord's number (`50013`), the name discord.js gives (`InteractionAlreadyReplied`), the one of the network (`ECONNRESET`) or of MongoDB (`11000`); errors of JavaScript itself show their type (`TypeError`). The log channel links Discord's list of codes
- Errors of a button or menu in a hidden message are hidden too, folders outside the bot are hidden as well
- Losing the connection for a moment isn't reported as a bug anymore, it is tried again by itself

## Changelog - v1.12.0

**Errors are told where they happen, and to the owner** (`Utils/report.js`, the same file as Iochi Mari's)
- A command, button or menu that breaks gets one small line: a code + the error in short (`Error A7K2: DiscordAPIError[50013]: Missing Permissions`), hidden when the answer is hidden
- The log channel (`Channels.ErrorLog`) gets the same code with the command and its options, who, where, and the lines of code. Nobody is pinged
- Every bug counts: errors that were caught, errors nobody caught, and messages Discord refused because they were built wrong
- Errors of normal messages (EXP...) and of background work only go to the log channel
- The same error is told once in 10 minutes and counted after that. The token, database addresses, passwords and folders are never shown

## Changelog - v1.11.1

- The log said `Database disconnected, waiting for it to come back...` every time the bot was simply closed or restarted. It now only appears when the connection is really lost

## Changelog - v1.11.0

**Daily backups**
- The whole database is sent as a file to a private channel (`Channels.Backup` in `Utils/config.js`) every 24 hours, counted from the last one. `/backup` (first 2 owners) makes one right away
- Every document is copied exactly as the server stores it, with the indexes, in the layout of `mongodump`: `mongorestore` can read it without the bot
- An empty database, or one that lost more than half of its documents, is never sent over silently: the owner is told in the channel instead (`/backup force:True` if it's right)
- `node Database/restore.js check <file>` reads a backup, `restore <file>` puts it in an **empty** database and compares every document. A database with anything in it is refused

**The database can live on the phone** (`MONGO_LOCAL` in `.env`, optional)
- Without that line nothing changes: the cloud database of `MONGO_URL`, as before
- With it, Seia moves all of her data to the MongoDB of this machine at her next start: every document byte for byte, with the indexes, compared before anything changes. The cloud keeps its copy, only a note (`MovedToLocal`) is added
- Until the move is complete she keeps using the cloud. After it, never again: the data there is old. A bot on another machine, or a local database that lost its data, waits and says so instead of starting with the wrong data
- The server itself (MongoDB 7.0, one for both bots) is installed with Iochi Mari's `src/Utils/mongodb-termux.sh` + `npm run localdb`, which prints the `MONGO_LOCAL` line for Seia

## Changelog - v1.10.1

Fixes for what v1.10.0 missed (thanks to Iochi Mari's side for finding them):
- `/quick-math`: without internet at the exact end of a game, the ranking (multiplayer) or the result (single player) was never shown. It's now sent by itself once the internet is back, the copy of the game stays until then
- A finished game whose copy couldn't be deleted yet could be posted a second time after a reconnect
- `/restart`: when something fails right after the new code was downloaded, the code goes back to the version before

## Changelog - v1.10.0

**Minigames don't lose results anymore**
- `/quick-math`, both modes: a copy of the running game is kept in the database. When Seia is killed in the middle of it (battery, Android closing Termux), she gives the result so far at the next start: best score saved, message / ranking in the channel. Games are not resumed, they're timed
- Closed with Ctrl + C, SIGTERM or a closed terminal: running games get their result first (5 seconds at most)
- The result is shown before the database is touched; a write that fails is tried again in the background
- Discord refuses a message: sent once more, then the game ends with the score so far instead of an apology only
- Games cut short start no cooldown and ping nobody
- `/game-2048`: the score of a saved game counts for `/game-2048-top` before **[New Game]** writes over it, moves are saved even when Discord refuses the edit, a slow database doesn't make the buttons wait

**`/restart`** (first 2 owners)
- Checks GitHub (`git`), downloads a new version (fast-forward only, local changes are never overwritten), runs `npm install` when the libraries changed or some are missing (a `git pull` by hand), tries the new code, then restarts and says what changed
- A broken version, or a failed `npm install`: the code goes back to the version before and Seia stays up
- With `pm2` (the phone) pm2 brings her back. Without it, `npm start` / `node index.js` now starts a small second process that does

## Changelog - v1.9.4

- Fixed: the `version` option of `/changelog` found nothing for `v1.9.2`, even though its own list shows the versions that way. Now `v1.9.2`, `V1.9.2` and spaces around it work
- A short version like `1.9` opens the newest `1.9.x`

## Changelog - v1.9.3

- Commands about members' data refuse bots and save nothing for them: `/rank`, `/background-owned`, `/check-cooldown`, `/ship-rate`, `/exp-set`, `/exp-penalty`, `/background-manage`, `/data-transfer` (`/how-gay` already did). `/avatar` and `/user-info` still work on bots
- Picking yourself is the same as leaving the user empty; the option texts of `/rank`, `/how-gay` and `/exp-set` now say so
- Moderation commands are unchanged: never yourself, bots can only be banned / kicked
- `/how-gay-stats` and `/omikuji-stats`: the menu only lists people who have stats on the server (no bots), with their counts, yourself first, 25 per page (Discord's own user menu can't be filtered)
- `/how-gay-stats`: people exempt from `/how-gay` who are on the server are at the end of that menu, with their own line and picture instead of stats

## Changelog - v1.9.2

- The changelog picture is credited: every changelog (older ones too) ends with the artist and a link to the original, like Iochi Mari's
- A picture without an entry in `Assets/Changelog/artists.js` is not sent

## Changelog - v1.9.1

- All Factor: `/changelog send-to:[Publish]` now posts in its #tay-roi channel instead of the level up channel (level up messages stay where they are)
- The version in the bot's bio (About Me) is updated at startup, the rest of the bio is never changed

## Changelog - v1.9.0

- **`/background-owned scope:[Global]`**: every rank card a user has on all servers, split into "on this server" and "only on other servers" (their names aren't shown), and the card used by the global pictures with its art
- `/background-owned` without `scope` still shows this server only

## Changelog - v1.8.0

`/quick-math` has a new score scale: the multiplier of the difficulty counts for the whole score, in both modes.

| Easy | Normal | Hard | Lunatic | Extra | Phantasm | Asian |
|---|---|---|---|---|---|---|
| x0.5 | x1 | x2 | x3.5 | x5 | x7.5 | x10 |

- A right answer = (right answers with this one + 1 + part of the time left, 0 to 1) × the multiplier. Before, the multiplier only counted for the time part, so it was really x0.5 to x70 there and nothing for the rest
- **Multiplayer**: a perfect game is 1,000 × the multiplier (500 on Easy, 10,000 on Asian) instead of 1,000 for every difficulty
- **Single player**: a 2nd / 3rd attempt still only lowers the time part. Best scores made before this version stay in `/quick-math-top` with the old formula, `/quick-math-reset` starts the board again

## Changelog - v1.7.1

- The top 3 get 3-color gradients after the rarity colors of Arknights: Endfield: #1 orange red (6 stars), #2 gold (5 stars), #3 purple (4 stars), instead of plain gold / silver / bronze
- Used by the rank number (`/rank`, `/leaderboard`) and the frame, avatar and score of the top 3 rows (`/leaderboard`, `/quick-math` multiplayer); #4 and below keep osu!'s tier colors
- `/quick-math-top`: no more shared ranks, with the same score whoever reached it first ranks higher (like the EXP leaderboard)

## Changelog - v1.7.0

The `/rank` card gets its 3rd layout, in the same style as every other picture, and a global version.

- The owner's design stays (slanted side with the avatar, name box, EXP bar starting at the level hexagon), now with cut corners, outlined text, Oxanium numbers and the footer
- The whole art of the rank card shows, in a bigger picture (1200px wide)
- The left side is one block with a single slanted line, no borders crossing each other; the total PP sits right under a bigger avatar
- The rank moved to the top left corner, on a ribbon that gets longer with more digits and never touches the avatar
- The block takes the color of the equipped rank card, the server's icon sits on the bottom right corner of the avatar
- **`/rank scope:[Global]`**: global rank, EXP and level, without a server icon or EXP penalty
- Global pictures (`/rank`, `/leaderboard`) use the card equipped on the server where the user earned the most among those with a card; without any card there's no title
- New: EXP left to the next level, thousands separators
- **Level tiers like osu!**: the border of the hexagon changes with the level: Iron (0), Bronze (8), Silver (16), Gold (24), Platinum (32), Rhodium (40), Radiant (48), Lustrous (60); the last two glow
- **Rank tiers like osu!** on `/rank` and `/leaderboard`: Lustrous (#4 - 10), Radiant (to #25), Rhodium (#50), Platinum (#100), Gold (#250), Silver (#500), Bronze (#1000), then Iron; the top 3 stay gold / silver / bronze, an EXP penalty keeps its own color
- When the picture can't be drawn, `/rank` answers with text

## Changelog - v1.6.2

Command and option names of several words are all joined with `-` now. Only the names changed, the data is the same.

| Old | New |
|---|---|
| `/howgay` | `/how-gay` |
| `/howgay-stats` | `/how-gay-stats` |
| `/howgay-stats-reset` | `/how-gay-stats-reset` |
| `/checkalive` | `/check-alive` |
| `/coinflip` | `/coin-flip` |
| `/shiprate` (`user1`, `user2`) | `/ship-rate` (`user-1`, `user-2`) |
| `/roll` (`minlimit`, `maxlimit`) | `/roll` (`min-limit`, `max-limit`) |

## Changelog - v1.6.1

- Global `/leaderboard`: each row only shows the username and the rank card title, no more EXP details of each server
- Names and avatars on the global board are the ones of the Discord account, not the server's nickname / avatar

## Changelog - v1.6.0

**Global EXP**: every user has one EXP for all servers, next to the EXP of each server.

- `/leaderboard scope:[Global]` shows it, the default `[Server]` board is the same as before
- It's saved on its own: chatting on any server that gives EXP adds to it, resetting a server's board or `/exp-set` on a server doesn't change it
- It starts from the EXP everyone already has on the servers (one-time migration)
- Global levels have their own formula: `1000 + 25 × level + 5 × level²` EXP to the next level
- `/exp-set scope:[Global]` sets it for one user, `/leaderboard-reset scope:[Global]` (bot owners only) resets it for everyone after a JSON backup
- `/data-transfer` also moves the global EXP earned on that server
- EXP with 7 digits or more fits the `/leaderboard` picture at full size

## Changelog - v1.5.0

`/quick-math` can be played with the whole channel, and the leaderboard and the stats are pictures now, in the same format as Iochi Mari's.

### /quick-math
- `mode` replaces `difficulty`: Single Player or Multiplayer, the difficulty is picked in a menu
- **Multiplayer:** the host picks the difficulty (it never goes up), the time per question (10 - 60 seconds) and the number of questions (10 - 50); everyone in the channel types answers and the first right one takes the question
- Multiplayer score: faster answers give more points, the total is multiplied by the accuracy, a perfect game is `1000` points. The final ranking is a picture and isn't saved
- Only the host can press Skip and Stop; the game also ends after 3 questions in a row without any answer
- **Single player** works like before (same score, same `/quick-math-top` records)

### Pictures
- `/leaderboard`: 10 players per picture, each row on that player's rank card background
- `/omikuji-stats`: draws of every tier, real rate / set rate, average draws for one SS / EX, the special cards drawn
- `/howgay-stats`: 4 charts for a user (single / average checks, last 100 / all time); ranges and special cases for the server
- When a picture can't be drawn, the old text answer is shown instead
- New welcome / welcome back / goodbye pictures in the same format, with the Hifumi / Noa / Hoshino rank cards behind and the server's icon; **All Factor** has them too
- Names in every picture (`/rank` included) show Han characters, Korean, Thai, fancy letters and symbols correctly: Noto fonts are bundled now (SIL Open Font License)
- Boards with more than 5 pages have ◀ 5 / ▶ 5 buttons

### Ranking
- No more shared ranks: with the same total EXP, whoever reached it first ranks higher (`/leaderboard` and `/rank`)

### Commands
- New `/omikuji-stats-reset` and `/howgay-stats-reset` (Mod / bot owners): the whole server or one user, a JSON backup is saved in `backups/` first
- `/announcement`: bot owners can use it in every server, and it can post in threads and voice channel chats
- `/howgay` keeps all-time results per user (started from the last 100 results of each kind)
- Vietnamese names for the choices of `/quick-math-top`, `/game-2048`, `/game-2048-top` and `/minigames`

## Changelog - v1.4.3

A small one: buttons and menus now sit inside Seia's message box (Discord's Components V2) instead of floating under it.

- Messages with buttons / menus keep the classic embed layout (colored edge, user name, title, text, fields, image, footer), the buttons and menus are now inside the box: `/help`, `/background-list`, `/leaderboard`, `/quick-math-top`, `/game-2048-top`, `/game-2048`, `/howgay-stats`, `/omikuji-stats`, `/shiprate`, `/number-convert`, `/warn-list`, `/background-manage-list`, the reset commands with a confirm button, `/data-transfer`, and posting `/changelog`
- When the time is up, the buttons / menus go away and the content stays
- Commands without buttons still show embeds like before
- No more default (Unicode) emojis in Seia's answers, only the server's own emojis: the top 3 of the leaderboards get osu! ranks (SS / S / A) instead of medals, `/omikuji` cards have no icons in their titles and list their omens with ▸
- `/howgay` special cases go by the first decimal, no rounding: `72.7` = any result from `72.7000%` to `72.7999%`

## Changelog - v1.4.2

A small clean-up: some commands got new names so member commands and staff commands are easy to tell apart, unlocked rank cards are per server, and there's a new card.

### Clearer command names
Commands of the same group now sit next to each other when you type `/`, and **manage** means a staff command. Only the names changed, the data is the same.

| Old | New | Who |
|---|---|---|
| `/set-background` | `/background-set` | members |
| `/background-view` | `/background-owned` | members |
| `/rank-background` | `/background-manage` | Mod / bot owners |
| `/rank-background-list` | `/background-manage-list` | Mod / bot owners |
| `/reset-rank` | `/leaderboard-reset` | Mod / bot owners |
| `/ranking-restriction` | `/exp-penalty` | bot owners |
| `/set-exp` | `/exp-set` | NekoRin |

### Who can use what
- The **Moderation** group is still for the server's Mod roles only (bot owners need one too), except `/mod-afk` (Mods or bot owners)
- `/restrict` + `/unrestrict` are **bot owner only** now: who can't use Seia's commands is the owner's call, and Mods can be restricted too (other bot owners can't)
- Ranking / leaderboard commands can always be used by the bot owners: `/leaderboard-reset`, `/background-manage`, `/background-manage-list`, `/data-transfer`, `/quick-math-reset`, `/game-2048-reset`
- Command descriptions say who can use them: `-Mod Only-`, `-Mod/Owner Only-`, `-Owner Only-`
- New `/help`: the menu goes straight to each command group, each group is split into Everyone / Mod / Owner sections, command names are clickable, and the home page sums up every group
- Every `/background-*` command is on the Utils page, `/exp-set` + `/exp-penalty` on the Ranking page

### Rank cards per server
- Unlocked cards are per server: a card unlocked on Lazy Gang isn't on All Factor, and the other way around
- Cards unlocked before stay on Lazy Gang
- Every server has the same card collection; `/background-list` shows which ones you have on the server you're in
- `/data-transfer` only moves the cards of the server it's used on; `/leaderboard-reset` keeps unlocked cards and equipped backgrounds
- New **ArknightsEndfield** collection with the `typhoeus` card
- 21 old cards are back (from the old Seia / IochiMari card lists, keys already in use were skipped): Touhou `okuu` `seiran` `yukari-2` `ran` `yuyuko` `youmu` `chen` `patchouli` `shinki`, **HoyoGames** `furina` `ayaka` `castorice` `sparkle`, **Arcaea** `maya-167` `lagrange` `hikatai-re` `hikari-fr` `tairitsu-gl`, **VTubers** `neuro` `evil-neuro` `fubuki` (66 cards in total)
- Old EXP on Lazy Gang (05/2024 → 04/2025) is back, added to the EXP earned since 06/2026; old backgrounds show up again

### Misc
- `/howgay` on All Factor has the **﹝🌈﹞ I'M GAY** and **﹝🔥﹞Giga CHAD** roles too, right above Member so their color shows
- Updated the list of users `/howgay` can't check
- `/mod-afk`: pinging the main bot owner while he's AFK gets its own reminder (an embed in the Typhoeus color with "AFK since"); other staff keep the normal one
- `/rank` and `/leaderboard` say "EXP penalty" instead of "restricted"
- Commands revived from Miosha now talk like Seia (Vietnamese: "em" / "Sensei" instead of "bạn", "cậu", "tớ"...)
- The old Hololive / Touhou emojis in command answers were swapped for Blue Archive / Senren Banka ones (Touhou cards and game assets stay)
- New `/background-list`: an overview of every collection, then drop-down menus to pick a collection and a card (instead of ◀ ▶ through 66 pages); the `card` option opens one card directly, and "Your cards" lists what you have on this server
- Typos fixed in `/background-manage`

## Changelog - v1.4.1

Lots of commands are back from **Miosha** (Seia's predecessor), Mods get moderation commands, and every command speaks both Vietnamese and English.

### Commands back from Miosha
- **Fun:** `/coinflip`, `/dice`, `/shiprate`
- **Misc:** `/pick`, `/roll`, `/number-convert`, `/check-cooldown`, `/minigames`
- **Server:** `/user-info`
- `/help` lists every command by category by itself (never outdated), with Changelog, Credits and FAQ pages
- Mio's emojis were swapped for Seia's; commands Seia already had keep Seia's version

### Moderation (Mod roles only)
- `/ban`, `/unban`, `/kick`, `/timeout`, `/warn`, `/warn-list`, `/warn-remove`
- `/announcement` posts an announcement written in a form (modal)
- `/restrict` + `/unrestrict`: stop someone from using Seia's commands for a while (except `/help`)
- `/mod-afk`: Mods / bot owners go AFK, whoever pings them gets a reminder
- `/rank-background-list`, `/data-transfer` (move ranking data to a new account)
- Only people with a Mod role of that server can use them (bot owners too need one); warnings are saved per server
- Mod roles per server: **Lazy Gang** (President, Senior Admin, Admin, Mod, Staff, PCB Team ID Card), **All Factor** (Founder, 2nd Factor Leader, All Factor Member Management, All Factor Chunithm Leader)

### Ranking & minigames
- `/top` → `/leaderboard`, with ◀ ▶ pages and medals for the top 3
- New permanent **﹝🔥﹞True Member** role at **30000** total EXP (Lazy Gang)
- `/quick-math` scores are per server now (the old ones stay on Lazy Gang)
- Mods can reset the server's boards: `/quick-math-reset`, `/game-2048-reset`
- `/reset-rank` and `/rank-background` work on **All Factor** too
- When Seia can't give ranking roles in one server, only that server pauses for 10 minutes

### Vietnamese / English
- Every command has Vietnamese and English descriptions and answers (pick yours with `/setup-language`)
- `/changelog`: anyone can read it (only they see it), only the bot owners post it
- `/avatar`: `[Guild + Banner]` fixed: it tells whether it's the server or the global avatar / banner, says when there's no banner, adds a GIF link for animated avatars

### Typhoeus role (All Factor)
- An owner-only role: Seia makes it on her first start, in lavender `#DCC3E3` (Typhoeus's hair color)
- Anyone else who gets it loses it right away, with a notice: *"Hey! This role is meant to be only used by my dad, no one else has the perm to do this!"*
- The notice is sent by DM; when DMs are closed, Seia pings them in a channel and deletes the ping after 10 seconds
- Lazy Gang is not affected

## Changelog - v1.4.0

> *Well, after a looong time, here is finally the `1.4.0` update. From this version on, everything is written with `Claude Pro` instructions, but the core logic is the same one you know, don't worry. I'm in control of the prompts, so bugs should be here and might be found btw* - nekorin727

### Rewritten codebase
- Cleaner code that is easier to maintain and runs reliably on a phone (Termux)
- The bot no longer crashes on errors, and reconnects by itself when the network or the database drops
- A command that fails now tells you so, instead of "Seia is thinking..." forever
- Using a command for the first time runs it right away (no more "not in the cooldown database yet")
- Cooldowns and daily resets follow Discord's clock, so a wrong phone clock doesn't matter

### /howgay
- Results now have 4 decimals: `0.0000%` → `101.0000%`
- Special cases (WYSI `72.7`, Error `404`...) can **actually** show up now; a bug meant they never appeared before
- `/howgay-stats`: server stats are split into 2 pages (Normal / Special); user stats are based on the last 100 checks
- Old data was moved to the new format, nothing was lost

### Ranking
- `/rank` shows the right position (everyone used to be #1), ranked by total EXP per server; same EXP = same rank
- EXP only counts in the **Server Lobby**, **LazyTown**, **Voice** and **PCB HQ** categories
- Milestone roles from **Level 4 to 48** (the previous milestone role is removed) + a **permanent** role at **10000** total EXP
- Level up messages show `> Granted @user role - @role` when a role is given
- Support for a 2nd server, with its own ranking and level up channel
- Rank card backgrounds are per server; `/background-list` also shows the card's collection

### /quick-math
- Every difficulty was rebalanced:
  - **Easy**: positive numbers only, × ÷ within the times tables
  - **Normal → Lunatic**: integers, negative numbers, divisions always exact
  - **Extra, Phantasm**: + − with 2-decimal numbers, × ÷ with (negative) integers
  - **Asian**: no limits, still Asian =)))
- Every result stays within `±99999.99`, and nothing gets harder after level 10
- Answers like `3,75` or `3.75` both work, and the solving time can't be negative anymore

### /game-2048
- Every player has their own board (players used to share one when playing at the same time)
- The game ends when no moves are left, and you can undo once after each move
- Swap mode swaps 2 real tiles
- Best scores are saved for every mode

### New leaderboards
- `/quick-math-top`: leaderboard for each difficulty
- `/game-2048-top`: leaderboard for each mode
- Beating your best score shows a 🏆 message at the end of the game

### /omikuji
- Fixed a crash when drawing an SS / EX card in Vietnamese
- Fixed being able to draw again and again after 22:00 UTC

### Logs & moderation
- The edit log only reports **real** edits (no more spam from link previews, pins...)
- The delete log no longer fails on long messages, and also logs image-only messages
- Converted X / Facebook links get a **Context** line (the rest of the message) and never ping anyone
- Invite blocker: broken invite links no longer crash the bot

### Other fixes
- Welcome messages work for users without an avatar
- Fixed `/avatar` (banners) and `/random-user` (when nobody is online)
- `/howgay-stats`, `/omikuji-stats`: other people can't click your menu anymore
- New `/changelog` command (owner only) to post these notes in the announcement channels
