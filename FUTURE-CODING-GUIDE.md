# Hướng dẫn code Yurizono Seia (tự code tay)

> Dùng chung cho mọi phiên bản. Đọc phần 1 → 3 một lần cho nắm luồng, sau đó tra phần cần làm như tra công thức.
> Tên lệnh, ID, emoji trong file chỉ là **ví dụ** lấy từ code lúc viết; nguồn chuẩn luôn là code. Khi đổi một **quy ước** (cách đặt tên, cách phân quyền, cấu trúc thư mục...), sửa luôn file này.
> File `CLAUDE.md` có bản tóm tắt kỹ thuật (tiếng Anh) cho Claude Code, file này là bản dễ đọc cho người.

## Mục lục
1. [Bot chạy thế nào](#1-bot-chạy-thế-nào)
2. [Mỗi thư mục để làm gì](#2-mỗi-thư-mục-để-làm-gì)
3. [Quy ước code](#3-quy-ước-code)
4. [Thêm một lệnh mới](#4-thêm-một-lệnh-mới)
5. [Quyền dùng lệnh](#5-quyền-dùng-lệnh)
6. [Nút bấm, menu, phân trang, modal](#6-nút-bấm-menu-phân-trang-modal)
7. [Thêm một event](#7-thêm-một-event)
8. [Database: model, dữ liệu theo server, migration](#8-database-model-dữ-liệu-theo-server-migration)
9. [Config và ID Discord](#9-config-và-id-discord)
10. [Rank card](#10-rank-card)
11. [Dữ liệu game: howgay, omikuji, quick-math, 2048](#11-dữ-liệu-game-howgay-omikuji-quick-math-2048)
12. [Emoji](#12-emoji)
13. [Ra phiên bản mới](#13-ra-phiên-bản-mới)
14. [Giới hạn của Discord hay đụng phải](#14-giới-hạn-của-discord-hay-đụng-phải)
15. [Kiểm tra trước khi chạy thật](#15-kiểm-tra-trước-khi-chạy-thật)
16. [Lỗi hay gặp](#16-lỗi-hay-gặp)
17. [Checklist nhanh](#17-checklist-nhanh)

---

## 1. Bot chạy thế nào

```
npm start  (= node index.js: một tiến trình nhỏ đứng canh, mở bot thật bên trong để /restart mở lại được; chạy bằng pm2 thì pm2 lo việc này)
  1. Nạp lệnh + event                     -> mọi file trong Commands/<Nhóm>/ và Events/<tên event>/
  2. Kết nối MongoDB (MONGO_URL)          -> rớt mạng thì thử lại mỗi 10 giây
  3. Database/migrate.js                  -> chạy các bước dọn dữ liệu 1 lần + tạo index cho mọi model đã nạp
  4. Đăng ký lệnh GLOBAL với Discord       -> commandHandler.js RegisterCommands
  5. Đăng nhập Discord (TOKEN)            -> lỗi mạng thì thử lại, TOKEN sai thì tắt
```

- **Lệnh được đăng ký lại mỗi lần khởi động** (ghi đè toàn bộ). Đổi tên / xoá lệnh thì lệnh cũ tự biến mất khỏi Discord, không cần làm gì thêm. Lệnh global có thể mất vài phút mới hiện.
- **Bot không bao giờ chết vì lỗi**: lỗi trong lệnh → Seia báo lỗi cho người dùng; lỗi trong event → chỉ ghi log, các file event khác vẫn chạy.
- `.env` (không commit): `TOKEN`, `CLIENT_ID`, `MONGO_URL`, `GUILD_ID` (= Lazy Gang), `DEBUG=true` (tuỳ chọn, hiện log debug).
- Bot chạy trên **điện thoại (Termux, Linux)**: tên file **phân biệt hoa thường**. `require('./Embed')` chạy được trên Windows nhưng **chết trên Termux** nếu file tên `embed.js`.

---

## 2. Mỗi thư mục để làm gì

| Thư mục | Chứa gì | Ghi chú |
|---|---|---|
| `Commands/<Nhóm>/` | Mỗi file = 1 slash command | Tên thư mục = nhóm trong `/help` (Fun, Misc, Server, Ranking, Utils, Moderation). Thư mục mới tự thành nhóm mới |
| `Events/<tên event>/` | Code chạy khi có sự kiện Discord | Tên thư mục **đúng tên event của discord.js** (`messageCreate`, `clientReady`, `guildMemberAdd`...) |
| `Functions/` | Logic dùng chung của lệnh (canvas, game, quyền mod...) | Lệnh mỏng, logic nặng để ở đây |
| `Utils/` | Helper nhỏ + config | `embed`, `language`, `cooldown`, `clock`, `config`, `owners`... |
| `Database/` | Model Mongoose + migrate | Chia thư mục giống Commands |
| `Assets/` | Dữ liệu + ảnh: rank card, changelog, câu chữ game | **Câu chữ / emoji trong Assets là "asset"**, sửa thoải mái mà không đụng code |
| `Handlers/` | Bộ nạp lệnh / event | Hầu như không cần sửa |

---

## 3. Quy ước code

### Kiểu viết
- **Không dấu chấm phẩy**, thụt lề **4 dấu cách**, chuỗi dùng **nháy đơn** `'...'` (cần chèn biến thì dùng `` `...${x}` ``).
- Tên hàm / hằng tự viết: **PascalCase** (`SeiaEmbed`, `GetLanguage`, `RankCards`). Biến tạm thì tuỳ (`vi`, `user`, `data`...).
- Comment ngắn bằng tiếng Anh, nói **tại sao**, không kể lại code.
- Không rải ID Discord trong code: ID channel / role để ở `Utils/config.js` (xem [phần 9](#9-config-và-id-discord)).

### Song ngữ + xưng hô
- Mọi lệnh có tiếng Việt và tiếng Anh. Lấy ngôn ngữ của người dùng bằng `GetLanguage`, rồi chọn câu:
  ```js
  const vi = (LangKey === 'vi')
  vi ? 'Câu tiếng Việt' : 'English sentence'
  ```
- **Seia xưng "em", gọi người dùng là "Sensei"**. Không dùng "tớ / cậu / bạn / bro" trong câu Seia trả lời.
  - Ngoại lệ: **mô tả lệnh / option** (chữ giao diện Discord) được viết "bạn": `'Người dùng bạn muốn kick'`.
  - Câu chữ trong `Assets/` (howgay, shiprate...) là nội dung game, giữ phong cách riêng của nó.
- Tiếng Anh viết tự nhiên, không dịch từng chữ.

### Thời gian
- Dùng `Clock.Now()` (từ `Utils/clock.js`) thay cho `Date.now()` với **mọi thứ lưu vào database hoặc so với thời gian Discord** (cooldown, hết hạn, ngày reset...). Đồng hồ điện thoại có thể sai.
- Hiển thị thời gian cho người dùng: `` `<t:${Math.floor(ms / 1000)}:R>` `` (Discord tự đổi sang giờ của từng người).

### Log
```js
const Log = require('../../Utils/logger')
Log.Info('...')      // xanh
Log.Warn('...')      // vàng
Log.Error('...', err) // đỏ
Log.Debug('...')     // chỉ hiện khi DEBUG=true
```

---

## 4. Thêm một lệnh mới

### 4.1 Mẫu đầy đủ

Tạo `Commands/Fun/hello.js` (đổi `Fun` thành nhóm phù hợp):

```js
const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { OnCooldown } = require('../../Utils/cooldown')

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hello')                                   // chữ thường, dùng gạch ngang, tối đa 32 ký tự
        .setDescription('Say hello to someone')             // tiếng Anh, tối đa 100 ký tự
        .setDescriptionLocalizations({ vi: 'Chào một người dùng' })
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Who to greet - Default: you')
                .setDescriptionLocalizations({ vi: 'Chào ai - Mặc định: bạn' })
                .setRequired(false)),

    async execute(interaction) {
        // 1. Báo Discord "đang xử lý" NGAY (Discord chỉ chờ 3 giây)
        await interaction.deferReply()

        // 2. Ngôn ngữ (người chưa chọn ngôn ngữ đã được nhắc, chỉ cần return)
        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        // 3. Cooldown 10 giây (true = đang cooldown, Seia đã trả lời rồi)
        if (await OnCooldown(interaction, 'Hello', LangKey, 10000)) return

        // 4. Làm việc + trả lời bằng editReply (vì đã defer)
        const user = interaction.options.getUser('user') || interaction.user
        await interaction.editReply({
            embeds: [SeiaEmbed(interaction, 'Blurple')
                .setTitle('<:seiaheh:1244128244664504392> **Hello!**')
                .setDescription(vi ? `Em chào ${user} nha~` : `Hello ${user}~`)]
        })
    }
}
```

Khởi động lại bot là xong: lệnh tự được đăng ký, tự hiện trong `/help` đúng nhóm.

### 4.2 Các loại option

```js
.addStringOption(o => o.setName('text').setDescription('...').setDescriptionLocalizations({ vi: '...' }).setMaxLength(400))
.addIntegerOption(o => o.setName('amount').setDescription('...').setDescriptionLocalizations({ vi: '...' }).setMinValue(1).setMaxValue(10))
.addBooleanOption(o => o.setName('status').setDescription('...').setDescriptionLocalizations({ vi: '...' }))
.addUserOption(o => o.setName('user').setDescription('...').setDescriptionLocalizations({ vi: '...' }))
.addChannelOption(o => o.setName('channel').setDescription('...').setDescriptionLocalizations({ vi: '...' }))
```

Đọc giá trị: `interaction.options.getString('text')`, `getInteger`, `getBoolean`, `getUser`, `getMember`, `getChannel`. Option không bắt buộc mà người dùng bỏ trống → `null`.

**Lựa chọn cố định (choices)**, tên tiếng Việt dùng `name_localizations`:
```js
.addStringOption(o => o.setName('method').setDescription('...').setDescriptionLocalizations({ vi: '...' })
    .addChoices(
        { name: '[Add]', value: 'add', name_localizations: { vi: '[Add] Thêm vào' } },
        { name: '[Remove]', value: 'remove', name_localizations: { vi: '[Remove] Gỡ ra' } }
    ))
```

**Gợi ý tự động (autocomplete)**: thêm `.setAutocomplete(true)` vào option, rồi thêm hàm `autocomplete` vào module:
```js
async autocomplete(interaction) {
    const q = interaction.options.getFocused().toLowerCase()
    const list = MyList.filter(x => x.includes(q)).slice(0, 25)      // tối đa 25 gợi ý
    await interaction.respond(list.map(x => ({ name: x, value: x })))
},
```
Lưu ý: gợi ý chỉ là gợi ý, người dùng vẫn gõ được chữ bất kỳ, nên **trong `execute` phải kiểm tra lại** giá trị hợp lệ.

### 4.3 Cách trả lời

| Tình huống | Cách làm |
|---|---|
| Bình thường | `await interaction.deferReply()` đầu tiên → sau đó `interaction.editReply({...})` |
| Chỉ người dùng thấy | `await interaction.deferReply({ flags: MessageFlags.Ephemeral })` (import `MessageFlags` từ discord.js) |
| Lệnh mở form (modal) | **Không defer**: `showModal` phải là câu trả lời đầu tiên. Xem `/announcement` |
| Gửi thêm tin nhắn | `interaction.followUp({...})` |
| Gửi ảnh | `files: [new AttachmentBuilder(pathOrBuffer, { name: 'card.png' })]` + trong embed `.setImage('attachment://card.png')` |

- `SeiaEmbed(interaction, color)` tạo embed có sẵn author (người dùng lệnh) + giờ + footer của Seia. Màu: tên (`'Red'`, `'Blurple'`, `'DarkAqua'`...) hoặc mã `'#ff94fa'`.
- Văn bản dài có thể vượt giới hạn embed → bọc bằng `Cut(text, 4096)` (mô tả) hoặc `Cut(text, 1024)` (field), lấy từ `Utils/embed`.

### 4.4 Thêm cooldown cho lệnh mới
1. Thêm một field vào `Database/cooldown.js`, ví dụ `Hello: String,` (đặt đúng nhóm cho dễ tìm).
2. Trong lệnh: `if (await OnCooldown(interaction, 'Hello', LangKey, 10000)) return`.
   - Muốn chỉ tính cooldown khi lệnh chạy xong (ví dụ game): gọi `OnCooldown(interaction, 'Hello', LangKey)` (không có số), rồi cuối lệnh `await SetCooldown(interaction.user.id, 'Hello', Clock.Now() + 10000)`.
3. Thêm vào danh sách `Commands` trong `Commands/Misc/check-cooldown.js`: `Hello: ['hello']`, để `/check-cooldown` hiện ra (nhiều lệnh dùng chung một cooldown thì ghi chung một dòng).

### 4.5 Đổi tên / xoá lệnh
- Đổi `.setName(...)` + đổi tên file cho khớp (không bắt buộc nhưng dễ tìm). Lần khởi động sau lệnh cũ tự biến mất.
- Tìm mọi chỗ nhắc tên cũ: `/help` tự cập nhật, nhưng câu chữ trong lệnh khác, changelog, README thì phải tự sửa. Tìm nhanh bằng VS Code: `Ctrl+Shift+F` gõ `/ten-cu`.
- **Tên có nhiều từ thì nối bằng dấu `-`**, cả lệnh lẫn option: `/how-gay`, `/check-alive`, `min-limit`, `user-1`. Từ đơn thì viết liền (`/minigames`, `/leaderboard`). Tên file đặt giống tên lệnh.
- Quy ước tên: lệnh cùng nhóm **chung tiền tố** để đứng cạnh nhau khi gõ `/` (vd `/background-...`, `/exp-...`), bản cho staff thêm `manage` / `reset`. Đổi tên lệnh người dùng đã quen thì ghi rõ "tên cũ → tên mới" trong changelog.

---

## 5. Quyền dùng lệnh

### 5.1 Nhãn trong mô tả
Mô tả lệnh (cả tiếng Anh lẫn tiếng Việt) **bắt đầu bằng nhãn**. `/help` đọc nhãn này để xếp lệnh vào đúng phần, rồi tự bỏ nhãn khỏi mô tả:

| Nhãn | Ai dùng | Code kiểm tra | Phần trong `/help` |
|---|---|---|---|
| (không có) | Mọi người | — | 👥 Mọi người |
| `-Mod Only-` | Role Mod của server (owner cũng phải có role Mod) | `RequireMod(interaction, LangKey)` | 🛡️ Mod |
| `-Mod/Owner Only-` | Role Mod **hoặc** chủ bot | `RequireMod(interaction, LangKey, true)` | 🛡️ Mod / Owner |
| `-Owner Only-` | Chủ bot (`Utils/owners.js`) | `RequireOwner(interaction, LangKey)` | 👑 Owner |

Lệnh `-Owner Only-` đặt trong `Commands/Owner/`, `/help` xếp thành nhóm **Chủ bot** riêng (giống Mari). Riêng `/exp-set`, `/restart` và `/backup` chỉ 2 acc đầu trong `owners.js` dùng được: kiểm tra bằng `BotOwner.slice(0, 2).includes(id)`.

```js
const { RequireMod, RequireOwner } = require('../../Functions/Moderation/mod')

// Sau GetLanguage:
if (!await RequireMod(interaction, LangKey, true)) return   // Mod hoặc owner
if (!await RequireOwner(interaction, LangKey)) return       // chỉ owner
```
Cả hai tự trả lời "Không đủ thẩm quyền" và chạy được cả trước lẫn sau `deferReply`.

### 5.2 Cách phân quyền
- Lệnh quản lí (ban, kick, warn... trong `Commands/Moderation`) mặc định **chỉ Mod**. Ngoại lệ nào thì ghi nhãn khác trong mô tả: `/mod-afk` và `/announcement` là **Mod hoặc owner** (owner đăng thông báo được ở mọi server, vào kênh chat, kênh thông báo, thread hoặc chat của kênh voice).
- Lệnh can thiệp ranking / bảng điểm / thống kê (reset bảng, xoá thống kê, trao card, chuyển dữ liệu...) thường là **Mod hoặc owner**.
- Việc chỉ chủ bot quyết (vd cấm dùng lệnh, phạt EXP) là **chỉ owner**.
- Muốn biết lệnh nào đang thuộc loại nào: mở `/help` (mỗi nhóm chia sẵn theo quyền), hoặc đọc nhãn đầu mô tả trong file lệnh.
- **Đổi quyền một lệnh = sửa cả 2 chỗ**: nhãn trong mô tả (tiếng Anh + tiếng Việt) và hàm kiểm tra trong `execute`.
- Role Mod của mỗi server khai báo trong `Utils/config.js` → `Roles[guildId].Mod`.

### Minigame: không được làm mất kết quả
Dùng `Functions/Fun/running-games.js`: hiện kết quả **trước** rồi mới ghi database (`Persist`), gửi tin bằng `Sender`, lưu ván đang chơi bằng `StartGame` (`Save` / `End`), và thêm cách chốt ván vào `Settlers` trong `settle-games.js`. Ván bị gián đoạn không tính cooldown, không ping ai. Xem `/quick-math` làm mẫu.

### 5.3 Lệnh xử lý một người khác (ban, warn...)
Lệnh **thường** có ô chọn người dùng (rank, card, EXP...): gọi `if (await PickedBot(interaction, LangKey, user)) return` (`Utils/target.js`) ngay sau khi lấy `user`, để không nhận và không ghi dữ liệu cho bot. Chọn chính mình = để trống, mô tả ô ghi `- Default: yours` / `- Mặc định: của bạn`. Lệnh quản lí thì theo phần dưới.

Dùng `TargetProblem` để từ chối các trường hợp không được xử lý (chính mình, Seia, bot, chủ server, Mod khác, người có role cao hơn Seia):
```js
const { TargetProblem, ModE } = require('../../Functions/Moderation/mod')

const member = await interaction.guild.members.fetch(target.id).catch(() => null)
const problem = TargetProblem(interaction, target, member, LangKey, 'bannable')   // 'kickable' / 'moderatable' / bỏ trống
if (problem) return interaction.editReply({ embeds: [Embed('Green', `${ModE.Doi} | ${problem}`)] })
```
Ghi log hành động vào kênh log của server (`Channels.MessageLog`, chung với log tin nhắn): `ModLog(interaction, 'Red', LogText(vi, Emoji, 'Ban', [dòng 1, dòng 2...]))`. Lý do ghi vào audit log của Discord: `AuditReason(interaction, reason)`.

---

## 6. Nút bấm, menu, phân trang, modal

### 6.0 Luật Components V2 (nút / menu nằm TRONG khung)
Tin nhắn nào có nút hoặc menu thì gửi dạng **Components V2**: một khung (container) viền màu giống embed, nút / menu nằm bên trong khung. Không cần tự dựng container: cứ tạo embed bằng `SeiaEmbed` + hàng nút như bình thường, rồi bọc cả payload bằng `V2(...)`:
```js
const { V2 } = require('../../Utils/container')

await interaction.editReply(V2({ embeds: [MyEmbed], components: [Row] }))   // có nút
await i.update(V2({ embeds: [Result] }))                                     // bước sau, không còn nút
```
`V2` vẽ khung **giống hệt bố cục embed truyền thống**, chỉ thêm nút / menu vào trong: màu embed → viền màu; khối đầu = tên người dùng (chữ nhỏ) + tiêu đề in đậm + nội dung (thumbnail nằm bên phải như embed); field = tên in đậm + giá trị; ảnh lớn bên dưới; footer chữ nhỏ kèm giờ; hàng nút / menu ở đáy khung. Khung V2 không vẽ được icon nhỏ cạnh tên / footer, nên footer dùng một emoji Seia nhỏ thay icon.

**3 luật bắt buộc** (Discord kiểm tra, sai là lỗi `Invalid Form Body`):
1. **Tin đã gửi dạng V2 thì MỌI lần sửa sau của chính tin đó cũng phải qua `V2(...)`**: `i.update`, `editReply` kết quả, lần sửa xoá nút khi hết giờ... Không được quay lại `{ embeds }` thường.
2. Tin V2 **không có `content` / `embeds`** riêng (để `V2` lo).
3. Tổng chữ trong một tin V2 tối đa **4000 ký tự** (tính cả tiêu đề, footer). `V2` tự cắt bớt cho vừa, nhưng trang dài nên tự chia trước (vd `/help` chia trang ở 3500).

Hết giờ thì **không** gửi `{ components: [] }` (tin V2 rỗng là lỗi), mà gửi lại nội dung cũ không kèm nút: `interaction.editReply(V2({ embeds: [LastEmbed] }))`.
Tin không có nút / menu thì vẫn dùng embed thường như cũ.

### 6.1 Đợi 1 lần bấm (xác nhận Có/Không)
Có sẵn helper `Confirm`, hiện 2 nút [Đồng ý] [Giữ lại] trong khung V2:
```js
const { Confirm } = require('../../Functions/Server/confirm')
const { V2 } = require('../../Utils/container')

const choice = await Confirm(interaction, LangKey, EmbedHoiXacNhan, EmbedKhiHuy)
if (!choice) return                                   // bấm "Giữ lại" hoặc hết 60 giây (đã tự hiện EmbedKhiHuy)
await choice.update(V2({ embeds: [DangXuLy] }))       // bấm "Đồng ý": tin đã là V2, nên mọi bước sau cũng V2
await interaction.editReply(V2({ embeds: [KetQua] }))
```

### 6.2 Đợi nhiều lần bấm (menu, game)
```js
const { V2 } = require('../../Utils/container')

const Render = (rows = true) => V2({ embeds: [MyEmbed], components: (rows) ? [Row] : [] })
const message = await interaction.editReply(Render())
const collector = message.createMessageComponentCollector({
    filter: i => i.user.id === interaction.user.id,   // chỉ người dùng lệnh mới bấm được
    time: 5 * 60 * 1000                               // 5 phút
})
collector.on('collect', async (i) => {
    // i.customId = id của nút / menu, i.values[0] = lựa chọn của menu
    await i.update(Render()).catch(() => {})
})
collector.on('end', () => interaction.editReply(Render(false)).catch(() => {}))   // hết giờ: giữ nội dung, bỏ nút
```
- Nút: `new ButtonBuilder().setCustomId('next').setLabel('Next').setStyle(ButtonStyle.Secondary)`, emoji: `.setEmoji('1086297678624854077')` (chỉ ID).
- Menu: `new StringSelectMenuBuilder().setCustomId('pick').setPlaceholder('...').addOptions({ label, description, value, emoji: '<:ten:id>', default: true/false })`.
- Mỗi hàng (`ActionRowBuilder`) chứa tối đa **5 nút** hoặc **1 menu**; tối đa **5 hàng**; menu tối đa **25 lựa chọn** (nhiều hơn thì chia nhóm, xem `/background-list`).
- Token của lệnh hết hạn sau **15 phút**: game dài phải chuyển sang `message.edit(...)` thay vì `interaction.editReply(...)`.

### 6.3 Phân trang có sẵn
Có sẵn mảng embed → `SendPages` lo nút ◀ ▶, hơn 5 trang thì tự thêm nút nhảy ◀ 5 / ▶ 5 (tự gửi dạng V2, tự bỏ nút khi hết giờ):
```js
const { SendPages } = require('../../Utils/pages')
await SendPages(interaction, Embeds, (i, n) => `| ${vi ? 'Trang' : 'Page'} ${i + 1}/${n} |`)
```
Bảng xếp hạng chữ (10 người / trang, rank osu! cho top 3, hạng của người xem) dùng `LeaderboardPages` trong `Functions/Fun/leaderboard.js`, xem `/quick-math-top` làm mẫu. Không muốn đồng hạng thì thêm `Unique: true` và sort cùng điểm theo ngày đạt (ai đạt trước xếp trên), như `/quick-math-top` và `/leaderboard`.

Trang là **ảnh** (vẽ mất vài giây) thì dùng `SendRenderedPages`: chỉ vẽ trang nào được mở, vẽ xong thì giữ lại. Xem `/leaderboard` làm mẫu:
```js
const { SendRenderedPages } = require('../../Utils/pages')
// Render(i) trả về { embeds, files } của trang i
await SendRenderedPages(interaction, SoTrang, async (i) => ({ embeds: [Embed.setImage(Ref)], files: [File] }), (i, n) => `| Trang ${i + 1}/${n} |`)
```

### 6.4 Modal (form nhập)
Form nhận được cả file (`FileUploadBuilder`, đọc bằng `submit.fields.getUploadedFiles(id)`, tối đa 5 ô mỗi form); tải về và gửi lại bằng `Utils/uploads.js`, chữ `:tên:` đổi thành emoji bằng `TypedEmojis` (`Utils/emoji.js`). Tin V2 thì mọi `@` trong chữ đều ping, nhớ đặt `allowedMentions`.

Xem `Commands/Moderation/announcement.js`. Điểm chính: **không `deferReply`**, gọi `GetLanguage` và kiểm tra quyền trước, rồi `interaction.showModal(modal)` và `interaction.awaitModalSubmit({ time, filter })`.

---

## 7. Thêm một event

Tạo `Events/<tên event discord.js>/<ten-file>.js`:
```js
// Events/messageCreate/hello-reply.js
module.exports = async (client, message) => {
    if (message.author.bot || !message.inGuild()) return
    if (message.content.toLowerCase() !== 'hello seia') return
    await message.reply({ content: 'Em chào Sensei~', allowedMentions: { repliedUser: false } }).catch(() => {})
}
```
- Tham số sau `client` đúng như discord.js đưa: `messageCreate(message)`, `messageUpdate(oldMessage, newMessage)`, `guildMemberAdd(member)`, `interactionCreate(interaction)`...
- Các file cùng một event chạy **lần lượt theo tên A → Z**. File lỗi không làm hỏng file khác.
- Event "bot đã sẵn sàng" là `clientReady` (không dùng `ready`, đã cũ).
- Event chạy với **mọi tin nhắn** → luôn thoát sớm (`return`) khi không liên quan, và đừng gọi database nếu không cần.
- Khi gửi tin nhắn có tag người khác mà không muốn ping: `allowedMentions: { parse: [] }`.
- Muốn biết người gửi dùng ngôn ngữ gì (không có interaction): `await SavedLanguage(userId).catch(() => null)`.

---

## 8. Database: model, dữ liệu theo server, migration

### 8.1 Tạo model mới
```js
// Database/Fun/hello.js
const { model, Schema } = require('mongoose')

// Số lần chào của một người trên một server
const Hello = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Count: { type: Number, default: 0 }
})
Hello.index({ GuildID: 1, UserID: 1 }, { unique: true })   // 1 document / người / server

module.exports = model('Hello', Hello)
```
- **ID Discord luôn lưu dạng chuỗi (String)**. Lưu dạng Number sẽ bị sai số với ID 18-19 chữ số (Seia từng dính lỗi này).
- Dữ liệu nào khác nhau giữa các server thì **luôn có `GuildID`** (rank, card, cảnh cáo...). Index được tạo lúc khởi động (`migrate.js` gọi `createIndexes()` cho mọi model đã được `require` bởi một lệnh / event), không cần làm gì thêm.
- Tên collection: Mongoose tự đổi `Hello` → `hellos`. Tên kết thúc bằng số thì **không** thêm s (`Game2048` → `game2048`). Cần tên thật thì dùng `Hello.collection.name`.

### 8.2 Ghi dữ liệu an toàn
```js
// Cộng 1 (tạo mới nếu chưa có), không đọc-rồi-ghi nên 2 người bấm cùng lúc không mất số
await Hello.updateOne({ GuildID, UserID }, { $inc: { Count: 1 } }, { upsert: true })

// Đọc nhanh (chỉ đọc, không sửa): thêm .lean()
const data = await Hello.findOne({ GuildID, UserID }).lean()
```
Hay dùng: `$set` (gán), `$inc` (cộng), `$push` (thêm vào mảng), `$addToSet` (thêm nếu chưa có), `$pull` (gỡ khỏi mảng), `$setOnInsert` (chỉ gán khi tạo mới).

### 8.3 Migration (sửa dữ liệu cũ 1 lần)
Khi đổi cấu trúc dữ liệu (vd thêm `GuildID` cho dữ liệu cũ), thêm một bước vào cuối `Steps` trong `Database/migrate.js`:
```js
const Steps = [
    // ...các bước cũ, KHÔNG sửa / xoá
    // Mô tả ngắn bước này làm gì
    { Key: 'vN-YYYY-MM-hello-guilds', Run: MigrateVN }    // N = số kế tiếp sau bước cuối cùng, YYYY-MM = tháng viết
]

async function MigrateVN() {
    const res = await Hello.updateMany({ GuildID: { $exists: false } }, { $set: { GuildID: process.env.GUILD_ID } })
    return { hello: res.modifiedCount }    // số liệu này được ghi vào log + collection seiameta
}
```
- Mỗi bước chạy **đến khi thành công 1 lần** (đánh dấu bằng `Key` trong collection `seiameta`). Lỗi thì lần khởi động sau thử lại.
- `Key` không bao giờ đổi. Collection cũ chỉ đọc, **không xoá**.

### 8.4 Database rớt
Seia vẫn chạy khi MongoDB rớt. Code kiểm tra trước khi Discord hết 3 giây (vd kiểm tra bị restrict) dùng `DbReady()` (`Database/connect.js`) để bỏ qua ngay thay vì treo.

---

## 9. Config và ID Discord

### 9.1 `Utils/config.js`
- `Channels`: ID kênh (log, welcome, omikuji, quick-math, changelog...). Thứ gì khác nhau giữa server thì để theo **guild ID**:
  ```js
  Announcements: { '900742301373042809': '900752742228844564' }   // không có server nào = không đăng ở đó
  ```
- `Channels.MessageLog[guildId]` = kênh log chung của server (tin nhắn bị xoá / sửa + `/ban`, `/kick`, `/warn`...), không khai báo = không ghi log: ID kênh có sẵn, hoặc `{ Name, Category, Topic }` để Seia tự tạo kênh một lần lúc khởi động, chỉ admin thấy (`#seia-log` ở All Factor, code ở `Functions/Server/message-log.js`). Admin đổi tên hay dời kênh đều được; admin xoá kênh thì Seia không tạo lại. Lời nhắn đầu tiên trong kênh nằm ở `Assets/MessageLog/notices.js` (cấu trúc như changelog), chỉ gửi một lần rồi forward sang `ForwardNote` để chủ bot biết là đã xong.
- `Roles[guildId]`: `Mod` (danh sách role Mod), `Gay` / `GigaChad` (cho `/how-gay`)...
- `OwnerRoles[guildId]`: role chỉ owner được có (Typhoeus ở All Factor). **Seia không tạo role ở Lazy Gang, trừ role level** (mục 9.3).
- Ghi chú tên role/kênh bằng comment bên cạnh ID để sau này đọc còn hiểu.

### 9.2 `Utils/owners.js`
Danh sách ID chủ bot: acc chính, acc phụ, bạn. Thứ tự có ý nghĩa: acc đầu = owner chính (lời nhắc AFK riêng), 2 acc đầu = được `/exp-set`.

### 9.3 `Utils/Ranking/guilds.js` (server nhận EXP)
Thêm một server = thêm 1 mục:
```js
'ID_SERVER': {
    LevelUpChannel: 'ID_KÊNH',            // nơi gửi thông báo lên level ('' = gửi ngay kênh vừa chat)
    ExpCategories: ['Server Lobby'],      // (tuỳ chọn) chỉ các danh mục này mới cho EXP, ghi tên hoặc ID
    NoExpChannels: ['ID_KÊNH', ...],      // kênh không bao giờ cho EXP
    Lang: 'vi',                           // ngôn ngữ tin lên level cho người chưa dùng /setup-language
    RankRoles: { Levels: [{ Level: 4, Role: 'ID' }], TotalExp: [{ Total: 10000, Role: 'ID' }] }   // (tuỳ chọn)
}
```
- Role rank phải **tạo sẵn** trên Discord và nằm **dưới role của Seia**. Lúc khởi động, log sẽ báo role nào Seia không quản lý được.
- `Exp.Normal` = EXP mỗi tin nhắn + thời gian chờ. Event nhân EXP đó lên 2 - 5 lần (`Exp.EventMultiplier`), mở bằng lệnh `/exp-event end:20261231-2359 multiplier:3` (chủ bot), không sửa code nữa.
- Lệnh nào cho nhập ngày giờ thì dùng `ParseDate` / `FormatDate` (`Utils/date.js`): `YYYYMMDD-HHMM` theo giờ VN, hoặc epoch.
- `Restrictions` = hệ số EXP của `/exp-penalty`.
- **Database chỉ lưu tổng EXP (`total`)**, level và EXP lẻ luôn tính ra bằng `FromTotal(total)` trong `Utils/Ranking/lvlcalc.js` (từ v2.0.0). Đừng lưu `level` / `exp` nữa, và cộng EXP thì dùng `$inc`, đừng đọc ra - cộng - ghi lại.
- Công thức level (`ReqExp`): lên level kế cần `500 + 30 × level` EXP (vài level đầu rẻ hơn), level 100 = 198,070 EXP. Đổi công thức không cần migrate, nhưng công thức mới **không được đắt hơn cũ** ở bất kỳ level nào, nếu không sẽ có người bị tụt level.
- **Role level** (Lazy Gang, 4 → 100, cách nhau 4 level): mốc nào trong `RankRoles.Levels` chưa có `Role` thì Seia tự tạo lúc khởi động (`Functions/Ranking/level-roles.js`), đặt ngay trên mốc trước nó. Muốn đổi tên thì sửa `Name` trong `guilds.js` rồi khởi động lại; màu lấy theo tier trong `Assets/RankCards/tiers.js`. Admin sửa tay trên Discord thì Seia để yên.
- **EXP toàn cầu** (`/leaderboard scope:[Global]`) là **số riêng**, lưu ở `Database/Ranking/global-exp.js`, không phải cộng từ EXP server lúc hiện. Chat thì cộng vào cả hai; `/leaderboard-reset` và `/exp-set` (server) không đụng tới nó, muốn sửa thì `/exp-set scope:[Global]`, muốn xoá của mọi người thì `/leaderboard-reset scope:[Global]` (chỉ chủ bot, lưu backup bằng `SaveBackup` trong `Utils/backup.js` trước). Code nào muốn đổi EXP toàn cầu thì gọi hàm trong `Functions/Ranking/global-exp.js`, đừng tự ghi database. Level có công thức riêng `GlobalReqExp` trong `lvlcalc.js` (lên level kế cần `1000 + 25 × level + 5 × level²`), cố ý khó hơn server, đỉnh là level 50 (mốc tier `Global` trong `tiers.js` và 10 ấn toàn cầu đều dừng ở đó).
- **Thứ hạng** (`/leaderboard`, `/rank`): tổng EXP cao hơn đứng trên; **bằng EXP thì ai đạt tới trước đứng trên** (không có 2 người chung hạng). "Đạt tới lúc nào" lưu ở `ReachedAt` của `Database/Ranking/Leveling.js`: chat (`msgexp.js`) và `/exp-set` ghi, `/leaderboard-reset` xoá. Code mới nào đổi `total` cũng phải ghi `ReachedAt` (giờ Discord: `message.createdTimestamp` hoặc `Clock.Now()`).

---

## 10. Rank card

### 10.1 Thêm 1 card vào bộ có sẵn
1. Ảnh **934 × 282** PNG, đặt tên `<key>.png` trong thư mục bộ, vd `Assets/RankCards/Touhou/reisen.png`.
2. Thêm 1 dòng vào `Assets/RankCards/Touhou/cards.js` (thứ tự trong file = thứ tự trong `/background-list`):
   ```js
   { Key: 'reisen', Color: '#c9a0ff', Emoji: '<:ReisenHi:123456789012345678>', Title: 'Touhou 8 - Reisen' },
   ```
   - `Key`: chữ thường, không dấu cách, **không trùng card khác**, **không bao giờ đổi sau khi đã dùng** (database lưu key).
   - `Emoji`: phải là emoji Seia dùng được (xem [phần 12](#12-emoji)). Emoji này cũng là icon nhỏ trên ảnh card và icon trong menu.
   - `Icon` (tuỳ chọn): link ảnh khác làm icon trên card thay cho ảnh emoji.

### 10.2 Thêm bộ mới
1. Tạo thư mục `Assets/RankCards/<Tên bộ>/` với `cards.js` (copy từ bộ khác) + ảnh.
2. Thêm tên bộ vào `Collections` trong `Assets/RankCards/index.js` (thứ tự = thứ tự hiển thị).
3. Bộ > 25 card thì `/background-list` tự chia trang menu (1-25, 26-...), không cần làm gì.

### 10.3 Trao card cho người dùng
Card **mở khoá theo từng server**. Mod / owner dùng `/background-manage` (`[Add]` thêm vào danh sách, `[Set]` đặt luôn làm background, `[Remove]` gỡ). Người dùng tự đặt card đã có bằng `/background-set`.

Khởi động bot mà card thiếu ảnh / trùng key thì log có dòng `[WARN] Rank card ...`, bot vẫn chạy.

### 10.4 Ảnh thống kê / bảng xếp hạng (`Functions/Images/`)
`/leaderboard`, bảng xếp hạng cuối ván `/quick-math` nhiều người, `/omikuji-stats` và `/how-gay-stats` vẽ ảnh **cùng format với Iochi Mari** (`/gacha-stats`, bảng xếp hạng `/song-guess`) cho đồng bộ:
- **Nền đen trơn**, không vẽ gì phía sau. Chỉ `/leaderboard` mới lót **nền rank card** của từng người sau hàng của họ.
- **Tin nhắn welcome / goodbye**: khai báo kênh ở `Channels.MemberLog` trong `Utils/config.js` theo guild ID (ID kênh, hoặc tên kênh như `'tay-roi'`). Nền là rank card, đổi ở `card` trong `Kinds` của `Functions/Images/member-card.js` (welcome `hifumi`, welcome back `noa`, goodbye `hoshino`); chọn card có mặt ở giữa hoặc bên phải vì avatar che bên trái.
- **Font**: luôn viết `` `700 30px ${FONT}` `` (lấy `FONT` từ `Functions/getFont.js`), đừng ghi mỗi `Ubuntu`: điện thoại không có font hệ thống, chữ nào font không có sẽ thành ô vuông. Tên người dùng / server thì đưa qua `PlainName` (bỏ emoji, ký tự tàng hình) và chọn bằng `NameOf`. Thử trên Windows thì đặt biến môi trường `DISABLE_SYSTEM_FONTS_LOAD=1` cho giống điện thoại.
- **Card `/rank`** (`Functions/Images/rank-card.js`): giữ thiết kế riêng (khối bên trái có cạnh xéo và avatar, khung tên, thanh EXP gắn lục giác level). Hạng ở góc trên bên trái trên dải màu mờ dần, nhiều chữ số thì dải dài ra; khối lấy màu của rank card. Không để viền nào đè hoặc cắt viền khác. Card server có icon server ở góc dưới bên phải avatar, card toàn cầu (`scope:[Global]`) thì không.
- **Bậc kiểu osu!** (`Assets/RankCards/tiers.js`): màu viền lục giác theo level và màu số `#rank` theo hạng (`/rank`, `/leaderboard`), riêng top 3 (`Top3`) là gradient 3 màu theo độ hiếm của Arknights: Endfield: #1 cam đỏ (6 sao), #2 vàng (5 sao), #3 tím (4 sao). Đổi mốc hoặc màu thì sửa file này.
- **Rank card trên ảnh toàn cầu** (`/rank`, `/leaderboard`): luôn lấy từ `GlobalCard` trong `Functions/Ranking/global-exp.js` (server nhiều EXP nhất mà có gắn card), không có card thì không hiện title.
- Khung cắt 2 góc, chữ có viền, số dùng font **Oxanium** (`Assets/Font/Oxanium`), dòng cuối `<tên ảnh>  ·  Yurizono Seia` + `Tạo lúc: <ngày giờ>`.
- Mảnh dùng chung ở `Functions/Images/panels.js`: `panel`, `text` (chữ dài tự thu nhỏ rồi mới cắt), `number`, `bar`, `drawAvatar`, `Bright` (làm sáng màu quá tối trong config để đọc được trên nền đen).
- Chữ trong ảnh theo ngôn ngữ người dùng, nhưng **kích thước ảnh không đổi theo ngôn ngữ** (chiều ngang cố định, chiều cao chỉ theo dữ liệu: số hàng, số case).
- Ảnh lỗi (canvas hỏng...) thì lệnh tự trả lời bằng chữ như cũ, có dòng `[ERROR]` trong log.
- Một câu trả lời có nhiều ảnh thì để **chung một hộp**: `V2({ embeds: [...], stacked: [ảnh 1, ảnh 2], files })`, mỗi ảnh nằm dưới ảnh trước. Đừng tách mỗi ảnh một embed hay một tin. Các ảnh đó phải **bằng nhau cả ngang lẫn cao**: Discord trên PC / web thu nhỏ ảnh cao, lệch chiều cao là lệch luôn bề ngang (điện thoại thì không bị).
- Tên file ảnh và `attachment://` phải lấy từ **cùng một biến**: lệch tên là Discord từ chối cả tin (lỗi `50035`), người dùng chỉ thấy bản chữ.
- Case đặc biệt `/how-gay` hiện thành **hàng** như các Type (2 cột): thêm case mới chỉ là thêm 1 hàng, ảnh tự dài ra.
- `/how-gay-stats` của 1 người: **4 biểu đồ** = check đơn / check trung bình × 100 lần gần nhất / toàn bộ (trung bình, min, max + 1 hàng mỗi Type). Dữ liệu toàn bộ lưu ở `HowgayUser` (`SingleCounts`, `SingleSumTicks`, `SingleMin`, `SingleMax`, tương tự `Average...`); migration `v6` khởi tạo nó từ 100 lần gần nhất của mỗi người.
- Sửa ảnh xong: vẽ thử bằng dữ liệu giả (các hàm `Render...` không cần Discord / database), **cả tiếng Việt lẫn tiếng Anh**, mở ảnh ra xem.

---

## 11. Dữ liệu game: howgay, omikuji, quick-math, 2048

| Muốn | Sửa ở đâu |
|---|---|
| Thêm easter egg `/how-gay` | `Assets/Howgay/special-cases.js`: key = kết quả **cắt** còn 1 chữ số thập phân, không làm tròn (`"72.7"` = 72.7000% → 72.7999%), + ảnh trong `Assets/Howgay/CaseImg/Special/NumberCases/`. Không cần sửa database |
| Thêm người không check được `/how-gay` | `Assets/Howgay/rejected.js`: ID người dùng + ảnh trong `CaseImg/Rejected/` + câu `en-US` / `vi`. Comment phía trên = tên hiển thị (@username). `/how-gay-stats` cũng tự dùng câu và ảnh này khi có người chọn họ |
| Câu nhận xét `/how-gay` theo khoảng % | `Assets/Howgay/Texts/allcases.js` (tiếng Anh) + `allcases-vn.js` (tiếng Việt) |
| Lời quẻ `/omikuji` | `Assets/Omikuji/Texts/cases.js` + `cases-vn.js`: mỗi thẻ 1 dòng = tựa tiếng Nhật, tựa, 1 câu ngắn, 8 câu đáp (theo thứ tự `Topics` trong `config.js`). Mỗi lần rút chỉ hiện ngẫu nhiên 4 câu đáp (`TopicsShown`). Viết thật ngắn, không đụng tới bệnh tật |
| Tỉ lệ `/omikuji` | `Chances` trong `Assets/Omikuji/config.js`: chỉ ghi % của **mỗi** thẻ hiếm (nhân vật 1, Yukizora Rin 0.7), phần còn lại tự chia đều cho thẻ thường |
| Xoá thống kê omikuji / howgay | `/omikuji-stats-reset`, `/how-gay-stats-reset` (Mod / owner): cả server, hoặc 1 người (`user`, tổng của server giữ nguyên). Luôn lưu backup JSON vào `backups/` trước khi xoá, backup lỗi thì không xoá. Logic chung ở `Functions/Fun/stats-reset.js` |
| Thêm ấn (thành tựu) `/stamp-book` | 1 dòng trong `Assets/Achievements/stamps.js`: `Key` (lưu trong database, **không đổi tên, không có dấu chấm**), nhóm, icon, số sao (chấm theo độ khó đo được, giữ tỉ lệ hình chuông: khoảng 5 / 15 / 30 / 30 / 15 / 5% cho 1 - 6 sao, nhóm nào cũng có ít nhất một ấn 6 sao), tên + điều kiện hai thứ tiếng, `Of(p)` = người đó làm được bao nhiêu, `Goal` = mốc. Icon mới: chép `d` của thẻ `<path>` trên game-icons.net vào `icons.js`. Emote hiện thay icon nằm trong `emotes.js` (mỗi ấn 1 dòng, vẫn phải có icon để dùng khi mất mạng). Lời mô tả ở trang chi tiết nằm trong `notes.js` (Việt + Anh, tối đa 3 dòng; ấn bí mật thêm 1 câu gợi ý mỗi thứ tiếng, đừng nói thẳng đáp án). Nhân vật mới của `/omikuji` thì thêm 1 dòng `Meet(...)` + ảnh khuôn mặt `omikuji-<Key>.jpg` (256 x 256, cắt từ `Scenes`): có `Face` nên chưa gặp thì hiện "?". Easter egg mới của `/how-gay` tự có ấn bí mật, muốn tên riêng thì thêm vào `HiddenNames`. Nhóm có `Shared: true` (trong `Groups`) thì tính chung mọi server: số lần cộng dồn, điểm lấy kết quả tốt nhất, có ấn ở một nơi là sổ nơi nào cũng có; không ghi thì tính riêng từng server (hiện chỉ có level server và `/omikuji`). Nhóm nào có người được miễn thì khai trong `WhyNot` của `Functions/Fun/stamp-book.js` (hiện băng cấm sọc đỏ, không tính vào tổng), nhóm chỉ có ở một server thì khai trong `OnlyOn` (server khác ẩn hẳn); ấn hết thời hạn thì để `Limited: true` (ai chưa có sẽ thấy ô mờ với dải "Đã hết hạn", không tính vào tổng) |
| Thêm thẻ `/omikuji` | Thêm dòng vào `Deck` (hoặc `Characters`) trong `Assets/Omikuji/cards.js`, ảnh cảnh **không có chữ** vào `Scenes/<Key>.jpg` (1152 x 896) và bản nhỏ `Thumbs/<Key>.jpg` (288 x 224), lời quẻ vào 2 file `Texts/`. `Key` (ví dụ `4b-dawn`) là thứ database lưu: không bao giờ đổi. Khung, biển tên, con dấu và chữ do `Functions/Images/omikuji-card.js` + `omikuji-plates.js` tự vẽ |
| Độ khó / thời gian / hệ số điểm `/quick-math` | `Assets/QuickMath/config.js` (`Profiles`, `Timer`, `MultiList`...). Hệ số nhân cho **toàn bộ** điểm ở cả 2 chế độ, dễ nhất 0.5, khó nhất 10: điểm mỗi câu đúng = (số câu đúng + 1 + thời gian còn lại) × hệ số (`AnswerPoints` trong `Functions/Fun/quick-math.js`) |
| `/quick-math` chơi đơn (trắc nghiệm) | `Assets/QuickMath/config.js`: `Choices` (số đáp án theo độ khó, 4, 6 hoặc 8, phải là số chẵn), `Lives` (số mạng). Đáp án sai sinh ở `Functions/Fun/quick-math-choices.js`: sửa xong phải đo lại xem có mẹo nào đoán trúng nhiều hơn chọn bừa không (số ở giữa, số nhỏ nhất, chữ số cuối...) |
| Mod của `/quick-math` (chơi đơn) | `Assets/QuickMath/mods.js` (`Multi` bậc 0.25, tên + mô tả hai thứ tiếng): tự hiện trong menu, `/quick-math-top`, `/minigames`. Key **không đổi tên** (lưu trong database). Mod đổi đề bài viết trong `Functions/Fun/quick-math-mods.js`, đổi đáp án sai trong `quick-math-choices.js`, còn lại trong `quick-math-solo.js`. Màu và cột trong bảng chọn: `Functions/Images/mods-quick-math.js`, hình huy hiệu: `Glyphs` của `mods-2048.js`. Điểm lưu **chưa nhân hệ số** |
| `/quick-math` nhiều người (tự luận) | `Assets/QuickMath/config.js`: `Times` (thời gian mỗi câu chủ phòng chọn được), `Questions` (số câu), `DefaultQuestions`, `MaxScore` (điểm ván hoàn hảo ở hệ số x1 = 1000, nhân với hệ số độ khó: Easy 500, Asian 10,000), `Cooldown`. Cách tính điểm giống `/song-guess` của Mari: công thức chơi đơn, quy đổi để ván hoàn hảo = `MaxScore` × hệ số, rồi nhân độ chính xác |
| Muốn ping ai trong tin có nút (V2) | Chữ trong hộp V2 ping **thật**, nên `V2()` mặc định không ping ai. Muốn ping thì tự thêm `allowedMentions: { users: [id] }` vào payload |
| Thêm mod 2048 | `Functions/Fun/Game-2048/2048-Mods.js` (`Multi` bậc 0.25, tên + mô tả hai thứ tiếng, `Board` / `Timed` / `Bomb` nếu có): tự hiện trong bảng thiết lập, `/game-2048-top`, `/minigames`. Luật viết trong `AfterMove()` của `Game-2048.js`, thứ người chơi được thấy viết trong `View()`. Key **không đổi tên** (lưu trong database). Cặp mod gần như không ai tới nổi ô 1024 thì thêm vào `Blocked`. Undo xong phải thấy y hệt trước nước đó. Muốn có ấn thì thêm dòng `Mod2048(...)` trong `stamps.js`, mấy ấn cùng mod nằm chung một `Steps(...)` để mở từng nấc một |
| Ấn từ dữ liệu của Iochi Mari | `Functions/Fun/mari.js` (`MariFeed`) chỉ **đọc** collection `StampFeeds` (gacha + `/song-guess`) và `GuessScores` (ván tốt nhất của `/song-guess`) trong database của Mari, **không bao giờ ghi**. Cần thêm dữ liệu thì thêm bên Mari trước (`src/Dbs/stampfeed.js`), rồi thêm dòng trong `StampsMari` hoặc `StampsGuess` của `stamps.js`. Mốc thay đổi theo bài hát mới thì dùng `GoalOf(p)` |
| Chữ của `/lore` | `Assets/Lore/lore.js`: mỗi phần của menu có `Pages`, mỗi trang có `vi` + `en` (tóm tắt thôi, tối đa khoảng 1400 ký tự). Tên vùng đất và nhân vật **lấy từ `Assets/Omikuji`**, không gõ lại bằng tay. Trang nhân vật (`Card`) chỉ hiện chân dung cho người đã gặp họ trong `/omikuji`, còn lại hiện `Scene`. Bài gốc nằm ở forum lore của Lazy Gang: đổi nhân vật của ai thì hỏi người đó |
| Số quẻ chào mừng của `/omikuji` | `Welcome` trong `Assets/Omikuji/config.js` (mỗi người một lần, 0 = tắt) |
| Tên tiếng Việt của độ khó `/quick-math` | `NamesVi` trong `Assets/QuickMath/config.js` (hiện thành `[Easy] Dễ` trong lựa chọn `/quick-math-top` và menu chọn độ khó) |

---

## 12. Emoji

- **Lấy mã emoji**: trong Discord gõ `\:tên_emoji:` rồi gửi → ra `<:tên:ID>` (emoji động: `<a:tên:ID>`). Copy nguyên chuỗi đó vào code.
- **Seia chỉ dùng được emoji của server Seia đang ở** (Lazy Gang, các server LYG_EmojiSaver / LYG Asset...). Emoji của server khác sẽ hiện thành chữ `:tên:`.
- **Không dùng emoji của All Factor.**
- Emoji Hololive / Touhou cũ đã lỗi thời trong câu trả lời của lệnh → dùng emoji **Blue Archive / Senren Banka**. Riêng emoji trong `Assets/` (card Touhou, ô 2048, xúc xắc...) là asset, giữ nguyên.
- **Không dùng emoji mặc định (Unicode) như 🏆 ✅ ❌ 👑 🥇** ở bất cứ đâu Seia hiển thị (lệnh, event, cả asset như lá xăm, changelog): luôn dùng emoji riêng của server cho chuyên nghiệp. Ký hiệu chữ như `▸ • ►` và `©` thì được. Vài emoji riêng thay thế hay dùng: hoàn thành `LYG_Check`, lỗi / thoát `LYG_Declined`, kỷ lục `LYG_Star`, top 3 bảng xếp hạng `RankX` / `RankS` / `RankA`.
- Nút bấm: `.setEmoji('ID')` (chỉ số ID). Menu: `emoji: '<:tên:ID>'`.

---

## 13. Ra phiên bản mới

**Mỗi lần cập nhật đều tăng version** `X.Y.Z` (cùng luật với Iochi Mari), không dồn nhiều lần cập nhật vào một số đã commit:

| Loại | Tăng | Ví dụ |
|---|---|---|
| Cập nhật nhỏ: sửa lỗi, đổi giới hạn / câu chữ, thêm vài thứ nhỏ | **Z** | 1.6.0 → 1.6.1 |
| Phiên bản mới: lệnh / tính năng mới, đổi cách hoạt động | **Y**, Z về 0 | 1.6.1 → 1.7.0 |
| Phiên bản lớn: làm lại nhiều phần của bot | **X**, Y và Z về 0 | 1.7.0 → 2.0.0 |

Một lần cập nhật có cả hai loại thì lấy loại lớn hơn. Sau `1.9` là `1.10`, không phải `2.0`.

1. **Changelog**: tạo `Assets/Changelog/vX.Y.Z.js`, copy cấu trúc từ file changelog mới nhất:
   ```js
   const Changelog = {
       Version: 'X.Y.Z',
       Color: '#FB8BFF',
       Image: 'Changelog.png',          // ảnh trong Assets/Misc
       Title: '<:seiaheh:1244128244664504392> **Yurizono Seia - Changelog vX.Y.Z**',
       Description: `Đoạn mở đầu tiếng Việt`,
       Sections: [
           { Name: 'Tên mục', Value: `▸ Dòng 1\n▸ Dòng 2` }       // mỗi Value tối đa 1024 ký tự
       ],
       En: { Description: `English intro`, Sections: [ /* giống trên, tiếng Anh */ ] }
   }
   module.exports = (Changelog)
   ```
   Ảnh changelog: ghi hoạ sĩ + link gốc trong `Assets/Changelog/artists.js` và mục `## Artwork` của README, credit tự hiện dưới mọi changelog. Ảnh thiếu hoạ sĩ thì bot không gửi. Chưa tìm ra nguồn thì đừng đoán, và xem hoạ sĩ có cho đăng lại không.

   Trong chuỗi `` `...` `` muốn hiện dấu `` ` `` thì viết `` \` ``.
2. **README.md**: thêm mục `## Changelog - vX.Y.Z` (tiếng Anh) lên đầu danh sách changelog, sửa dòng `> vX.Y.Z (heh.)`.
3. **Version**: sửa `"version"` trong `package.json` **và 2 chỗ** trong `package-lock.json` (dòng 3 và dòng 9, phần `"yurizono-seia"`). `/help` và `/changelog` đọc version từ đây, và lúc khởi động Seia tự thay số phiên bản trong bio (About Me) của bot theo số này (`Functions/Server/bio.js`, chữ khác trong bio giữ nguyên).
4. **Không cần đăng tay**: lần khởi động đầu tiên của bản mới, Seia tự đăng changelog (tiếng Việt) vào kênh thông báo của mọi server, mỗi kênh một lần (`Functions/Server/announce.js`). Chỉ bản `X.0.0` và `X.Y.0` tự đăng; bản sửa lỗi muốn đăng thì thêm `Announce: true` vào file changelog. Muốn xem thử trước thì dùng `/changelog` (chỉ mình thấy).
5. **Commit**: tên dạng `YYYYMMDD-HHMM vX.Y.Z - tóm tắt`, để máy tự điền ngày giờ (chạy trong PowerShell):
   ```powershell
   git add -A
   git commit -m "$(Get-Date -Format 'yyyyMMdd-HHmm') vX.Y.Z - New /hello command"
   git push
   ```
   Nháy ngoài phải là nháy kép thì `$(...)` mới được thay. Trong phần tóm tắt đừng dùng nháy kép, dấu `$` hay dấu nháy ngược. Lỡ push tên sai giờ thì để nguyên, đừng sửa lịch sử: `/restart` chỉ nhận bản nối thẳng.
6. Ảnh footer embed lấy từ GitHub nhánh `droid_ver`, nên ảnh mới chỉ hiện sau khi **push**.

---

## 14. Giới hạn của Discord hay đụng phải

| Thứ | Giới hạn |
|---|---|
| Trả lời đầu tiên của lệnh | **3 giây** → `deferReply()` ngay đầu |
| Trả lời một nút / menu | Cũng **3 giây**, tính cả lúc vẽ và tải ảnh lên → có ảnh hoặc có đọc database thì `i.deferUpdate()` trước, xong mới `i.editReply(...)` |
| Sửa trả lời / followUp sau defer | **15 phút** |
| Tên lệnh / option | 1-32 ký tự, chữ thường, `-` và `_` |
| Mô tả lệnh / option | **100 ký tự** (tính cả nhãn `-Mod Only-`) |
| Số option / số choices | 25 / 25 |
| Embed | title 256, description **4096**, field value **1024**, 25 field, tổng **6000** ký tự, 10 embed / tin nhắn |
| Nút / menu | 5 hàng, 5 nút / hàng hoặc 1 menu / hàng, menu **25 lựa chọn**, label 100 ký tự (nút 80) |
| Tin Components V2 (`V2(...)`) | tổng chữ **4000** ký tự, tối đa 40 thành phần (khung, chữ, nút... đều tính), không có `content` / `embeds` |
| Modal | tiêu đề 45 ký tự, 5 ô nhập |
| Tin nhắn chỉ mình người dùng thấy (ephemeral) | Chỉ có với interaction (lệnh / nút), event thường không làm được |
| Gợi ý autocomplete | 25 gợi ý, phải trả lời trong 3 giây |

---

## 15. Kiểm tra trước khi chạy thật

```sh
# Kiểm tra cú pháp 1 file (không chạy)
node --check Commands/Fun/hello.js

# Nạp thử MỌI lệnh, báo lỗi nếu file nào hỏng hoặc mô tả quá 100 ký tự (không đăng nhập Discord)
node -e "const c={};require('./Handlers/commandHandler').LoadCommands(c);for(const x of c.commands.values())x.data.toJSON();console.log('OK',c.commands.size,'commands')"

# Nạp thử toàn bộ rank card (báo card thiếu ảnh / trùng key)
node -e "console.log(require('./Assets/RankCards').RankCards.length,'cards')"
```
- Thử lệnh mới ở kênh test trước.
- `DEBUG=true` trong `.env` để xem log chi tiết.
- **Báo lỗi** (`Utils/report.js`, giống hệt bản của Mari): mọi `Log.Error` tự gửi vào kênh log (`Channels.ErrorLog`) kèm mã lỗi chuẩn (`50013`, `InteractionAlreadyReplied`, `TypeError`...) và dòng code, lỗi từ lệnh / nút thì thêm một dòng nhỏ trong kênh chat. Vì vậy: không phải bug thì dùng `Log.Warn`, và truyền cả `err` (đừng chỉ `err.message`) để có dòng code.
- `node Handlers/self-check.js`: nạp thử toàn bộ bot như lúc khởi động (không cần Discord / database), lỗi thì báo và thoát mã 1. `/restart` cũng chạy bước này trước khi tắt.
- Cập nhật bot trên điện thoại: push lên GitHub rồi dùng `/restart` (2 acc đầu trong `owners.js`). Máy có sửa đổi riêng trùng file thì bot không ghi đè, chỉ báo lý do. Thư viện mới hoặc còn thiếu thì `/restart` tự `npm install`.
- Điện thoại chạy bằng **pm2**: `pm2 restart` chỉ chờ 1,6 giây rồi giết bot, nên mở bằng `pm2 start index.js --name seia --kill-timeout 8000` để kịp chốt ván minigame. Không dùng `--watch`: `/restart` tải code về là pm2 sẽ khởi động lại ngay giữa chừng.
- Đổi gì trong database thật: **backup trước** bằng `/backup`, chạy thử ở chế độ chỉ đọc trước khi ghi.
- **Phục hồi dữ liệu**: tải file trong kênh sao lưu về (nhiều phần thì để chung một thư mục), `node Database/restore.js check <file>` để xem, rồi tắt bot và `node Database/restore.js restore <file>` (ghi vào `MONGO_LOCAL` trong `.env`, hoặc thêm địa chỉ database phía sau). Chỉ ghi vào database **trống**, có dữ liệu sẵn là từ chối.
- **Database nằm ở đâu:** `.env` chỉ có `MONGO_URL` thì dùng cloud. Thêm `MONGO_LOCAL` thì lần khởi động tới Seia tự chuyển toàn bộ dữ liệu về MongoDB trên máy, đối chiếu từng document rồi mới dùng. Đã chuyển thì không quay lại cloud nữa (dữ liệu ở đó đã cũ). `Database/local.js` và `Database/archive.js` phải **giống hệt** bản của Mari, sửa một bên thì sửa cả hai.

---

## 16. Lỗi hay gặp

| Triệu chứng | Nguyên nhân hay gặp | Cách sửa |
|---|---|---|
| "The application did not respond" | Quá 3 giây mới trả lời | `await interaction.deferReply()` ở **dòng đầu** `execute` |
| "Tương tác không thành công" khi bấm nút | Vẽ ảnh xong mới trả lời nút, hoặc nút của tin nhắn từ trước lần khởi động này | Gọi `i.deferUpdate()` ngay khi nhận nút rồi mới vẽ. Nút cũ thì `Events/interactionCreate/old-buttons.js` đã tự giải thích |
| `Interaction has already been acknowledged` | Trả lời 2 lần (`reply` sau khi đã `deferReply`) | Sau defer chỉ dùng `editReply` / `followUp` |
| Lệnh mới không hiện | Chưa khởi động lại bot / lệnh global chưa kịp cập nhật | Khởi động lại, đợi vài phút, thử reload Discord (Ctrl+R) |
| Bot không khởi động, `Cannot find module` | Sai hoa / thường trong `require` (Termux) hoặc sai đường dẫn | Sửa đúng tên file, đếm đúng số `../` |
| `Invalid string length` / `ExpectedConstraintError` lúc khởi động | Mô tả > 100 ký tự, tên lệnh có chữ hoa, > 25 option | Rút gọn |
| `Invalid Form Body` khi gửi | Embed vượt giới hạn, menu > 25 lựa chọn, emoji sai định dạng | `Cut(...)`, chia nhỏ, kiểm tra `<:tên:ID>` |
| Bấm nút xong tin nhắn đứng im / báo lỗi | Tin đã là V2 mà bước sau gửi `{ embeds }` thường hoặc `{ components: [] }` | Bọc mọi lần sửa tin đó bằng `V2(...)` (xem 6.0) |
| Emoji hiện thành `:tên:` | Seia không ở server có emoji đó | Dùng emoji ở server Seia có mặt |
| Cooldown báo sai giờ | Dùng `Date.now()` | Dùng `Clock.Now()` |
| `E11000 duplicate key` | Tạo document trùng (index unique) | Dùng `updateOne(..., { upsert: true })` thay vì `create` |
| ID người dùng bị sai vài số cuối | Lưu ID dạng Number | Luôn lưu String |
| Nút bấm không phản hồi | Collector hết giờ / sai `customId` / filter sai người | Kiểm tra `time`, `customId`, `filter` |

---

## 17. Checklist nhanh

**Lệnh mới**
- [ ] File trong đúng `Commands/<Nhóm>/`, `.setName` chữ thường
- [ ] Mô tả + mọi option có `setDescriptionLocalizations({ vi })`, choices có `name_localizations`
- [ ] Nhãn quyền ở đầu mô tả (nếu có) + gọi `RequireMod` / `RequireOwner` tương ứng
- [ ] `deferReply()` đầu tiên (trừ lệnh mở modal)
- [ ] `GetLanguage` → `if (!LangKey) return`
- [ ] Câu trả lời song ngữ, Seia xưng "em" gọi "Sensei"
- [ ] Emoji dùng được, không phải All Factor, không phải Hololive / Touhou (ngoài asset), **không có emoji Unicode**
- [ ] Có nút / menu → gửi bằng `V2(...)`, và mọi lần sửa sau của tin đó cũng `V2(...)` (cả lúc hết giờ)
- [ ] Cooldown: field trong `Database/cooldown.js` + dòng trong `/check-cooldown`
- [ ] Thời gian lưu / so sánh dùng `Clock.Now()`
- [ ] Có vẽ ảnh → format `Functions/Images` (10.4), vẽ thử cả vi + en, kích thước ảnh giống nhau
- [ ] `node --check` + lệnh nạp thử ở phần 15

**Ra bản mới**
- [ ] `Assets/Changelog/vX.Y.Z.js` (vi + En, field ≤ 1024)
- [ ] README
- [ ] `package.json` + 2 chỗ trong `package-lock.json`
- [ ] Xem thử bằng `/changelog` (bản X.0.0 / X.Y.0 tự đăng ở lần khởi động đầu)
- [ ] Commit bằng lệnh ở mục 13 (máy tự điền giờ) → push
