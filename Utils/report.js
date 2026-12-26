const { AsyncLocalStorage } = require('node:async_hooks')
const path = require('node:path')
const { EmbedBuilder, MessageFlags } = require('discord.js')

/*
Every bug is told where it happened and to the owner. The SAME file in Yurizono Seia (Utils/) and Iochi Mari (src/Utils/): change both
or none, what differs comes in with WatchErrors.
- in the chat (commands, buttons, menus): one small line, a code + the error in short, hidden when the answer was hidden
- in the log channel: the same code, what was used, who, where, and the lines of the bot's own code. Pings nobody. Errors of normal
  messages (EXP...) and of background work only go there, they must not interrupt a conversation
It hears everything given to Log.Error, so errors that were caught count too, and the messages Discord refused because they were built
wrong, which a .catch(() => {}) would hide forever. The channel is known even in buttons and collectors: every event runs in its own
context, and what it starts keeps it. The same error is told once in 10 minutes, its message in the log channel counts the next ones
*/
const EVERY = 10 * 60 * 1000
const MAX_LOG = 20, MAX_CHAT = 3, MAX_WAITING = 10
const Current = new AsyncLocalStorage()
let bot = null                      // the options of WatchErrors + client

// ---------- the text ----------

// Nothing secret leaves the bot, these messages are public: the values of .env and their passwords, then anything that looks like one
function Secrets() {
    const values = [process.env.TOKEN, process.env.MONGO_URL, process.env.MONGO_LOCAL].filter(Boolean)
    for (const value of [...values]) {
        const password = value.match(/:\/\/[^:/@]*:([^@]+)@/)?.[1]
        if (!password) continue
        values.push(password)
        try {
            values.push(decodeURIComponent(password))
        } catch {}
    }
    return values.filter(value => value.length >= 4).sort((a, b) => b.length - a.length)
}
function Hide(text) {
    let out = String(text)
    for (const secret of Secrets()) out = out.replaceAll(secret, '***')
    out = out.replace(/mongodb(\+srv)?:\/\/[^\s'"`]+/g, 'mongodb://***')
        .replace(/[\w.-]+\.mongodb\.net/g, '***')
        .replace(/(webhooks|interactions)\/\d+\/[\w-]+/g, '$1/***')
        .replace(/[\w-]{60,}/g, '***')
    return (bot?.root) ? out.replaceAll(bot.root + path.sep, '').replaceAll(bot.root, '.') : out
}
// One line, without what would break the `code` it is shown in
function Line(text, max) {
    const line = Hide(text).replace(/`/g, '\'').replace(/\s*\n\s*/g, ' ').trim()
    return (line.length > max) ? `${line.slice(0, max - 1)}…` : line
}

// The arguments of a Log.Error -> { what: 'Command /rank', short: 'TypeError: ...', stack: lines of the bot's own code }
function Describe(args) {
    const err = args.find(arg => arg instanceof Error), text = args.filter(arg => !(arg instanceof Error)).map(String).join(' ').trim()
    const Own = (stack) => String(stack ?? '').split('\n').map(line => line.trim())
        .filter(line => line.startsWith('at ') && line.includes(bot?.root ?? '\u0000') && !/node_modules|Utils[\\/](report|logger)\.js/.test(line)).map(Hide)
    // Discord explains what is wrong on the next lines, other errors say it on the first one
    const message = String(err?.message ?? ''), said = (/^DiscordAPIError/.test(err?.name)) ? message : message.split('\n')[0]
    // Only a text was logged: the place where that was done
    const stack = Own((err ?? new Error()).stack).slice(0, 5)
    return {
        what: (err) ? Line(text.replace(/:$/, ''), 200) : '',
        short: (err) ? Line((said) ? `${err.name}: ${said}` : err.name, 150) : Line(text, 150),
        stack: (stack.length || !err) ? stack : String(err.stack).split('\n').filter(line => /^\s*at /.test(line)).slice(0, 3).map(line => Hide(line.trim()))
    }
}

const NewCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')
// The small line under an answer. bug = what Report returned
const ErrorLine = (vi, { code, short }) => `-# ${vi ? 'Lỗi' : 'Error'} \`${code}\`: \`${short}\``

// ---------- the log channel ----------

// '/rank user:123 scope:global', 'nút / menu stats-user', 'tin nhắn trong kênh'
function Used(context) {
    if (context.isChatInputCommand?.()) return `/${context.commandName} ${context.options.data.map(o => `${o.name}:${o.value ?? ''}`).join(' ')}`.trim()
    if (context.isAutocomplete?.()) return `/${context.commandName} (gợi ý khi gõ)`
    return (context.customId) ? `nút / menu ${context.customId}` : 'tin nhắn trong kênh'
}

function Payload({ code, what, short, stack, context, count, at }) {
    const user = context?.user ?? context?.author
    const lines = [
        `▸ **Dùng:** ${(context) ? `\`${Line(Used(context), 200)}\`` : 'chạy nền, không từ lệnh nào'}`,
        user && `▸ **Ai:** <@${user.id}> \`${Line(user.username, 40)}\``,
        context?.channelId && `▸ **Ở đâu:** <#${context.channelId}> • ${Line(context.guild?.name ?? '', 60)}${(context.url) ? ` • [tới tin nhắn](${context.url})` : ''}`,
        what && `▸ **Lúc:** \`${what}\``,
        `\`\`\`js\n${[short, ...stack.map(line => `  ${line}`)].join('\n').replace(/```/g, '\'\'\'').slice(0, 1500)}\n\`\`\``,
        count > 1 && `▸ **Lặp lại:** \`${count}\` lần`
    ]
    const embed = new EmbedBuilder().setColor('Red').setTitle(`${bot.icon} • Lỗi ${code}`.trim()).setDescription(lines.filter(Boolean).join('\n'))
        .setFooter({ text: `${bot.name} v${bot.version}` }).setTimestamp(at)
    return { embeds: [embed], allowedMentions: { parse: [] } }
}

const Seen = new Map()              // what was told in the last 10 minutes: error -> entry
const Waiting = []                  // from before the bot is online

async function ToLog(entry) {
    if (!bot.channelId) return
    if (!bot.client.isReady()) return void ((Waiting.length < MAX_WAITING) && Waiting.push(entry))
    const channel = await bot.client.channels.fetch(bot.channelId)
    entry.message = await channel.send(Payload(entry))
}
// The same error again: the number in its message goes up, at most every 30 seconds
function Again(entry) {
    entry.count++
    entry.editing ??= setTimeout(() => {
        entry.editing = null
        entry.message?.edit(Payload(entry)).catch(() => {})
    }, 30 * 1000)
    entry.editing.unref?.()
}

// ---------- the chat ----------

const InChat = new Map()            // channel ID -> times of the last lines there

async function ToChat(context, entry) {
    if (!context.isRepliable?.() || !context.channel) return
    const now = Date.now(), recent = (InChat.get(context.channelId) ?? []).filter(time => now - time < EVERY)
    if (entry.told.has(context.channelId) || recent.length >= MAX_CHAT) return
    entry.told.add(context.channelId)
    InChat.set(context.channelId, [...recent, now])
    const payload = { content: ErrorLine(bot.isVi(context), entry), allowedMentions: { parse: [] } }, hidden = !!context.ephemeral
    // An interaction only takes answers for 15 minutes, a long game goes on in the channel. What was hidden stays hidden
    if (context.deferred || context.replied) {
        return context.followUp((hidden) ? { ...payload, flags: MessageFlags.Ephemeral } : payload).catch(err => {
            if (hidden) throw err
            return context.channel.send(payload)
        })
    }
    return context.channel.send(payload)
}

// ---------- in and out ----------

// Failing to tell an error is only printed: telling that one too would never end
const Quietly = (promise) => promise.catch(err => bot.Log.Print('Error report not sent:', Hide(err.message)))

// args = what Log.Error was given. chat: false = the caller shows ErrorLine itself. -> { code, short }
function Report(args, { chat = true, context = Current.getStore() } = {}) {
    const about = Describe(args)
    if (!bot) return { ...about, code: '----' }
    Remember(args)
    const now = Date.now(), key = `${about.what} ${about.short} ${about.stack[0] ?? ''}`.replace(/\d+/g, '#')
    for (const [k, entry] of Seen) if (now - entry.at > EVERY) Seen.delete(k)
    let entry = Seen.get(key)
    if (entry) Again(entry)
    else {
        entry = { ...about, code: NewCode(), context, at: now, count: 1, told: new Set(), message: null, editing: null }
        bot.Log.Print(`(${entry.code})`)
        if (Seen.size < MAX_LOG) {
            Seen.set(key, entry)
            Quietly(ToLog(entry))
        }
    }
    if (chat && context) Quietly(ToChat(context, entry))
    return { code: entry.code, short: entry.short }
}

// ---------- messages Discord refused ----------

// 50035 = Invalid Form Body, 50006 = empty message: built wrong, a bug. (Deleted message, no permission, token too old... are not)
const BUILT_WRONG = [50035, 50006]
// Asked for on purpose: a normal edit is tried first, the Components V2 one after it
const EXPECTED = /LEGACY_FIELDS_WITH_COMPONENTS_V2/
const Told = new WeakSet(), Texts = []     // errors that were reported, texts of the last ones (often only err.message is logged)
function Remember(args) {
    for (const arg of args) if (arg instanceof Error) Told.add(arg)
    Texts.push(args.map(arg => arg?.message ?? arg).join(' '))
    if (Texts.length > 50) Texts.shift()
}
function WatchRequests(rest) {
    const request = rest.request.bind(rest)
    rest.request = async (options) => {
        try {
            return await request(options)
        } catch (err) {
            // Wait a second: most of the time the code that asked reports it, with more to say
            if (BUILT_WRONG.includes(err?.code) && !EXPECTED.test(err.message)) setTimeout(() => {
                if (Told.has(err) || Texts.some(text => text.includes(err.message))) return
                bot.Log.Print('Refused by Discord, and nobody said so:', err.message)
                Report([`Discord từ chối ${err.method} ${String(err.url).replace(/^https?:\/\/[^/]+\/api(\/v\d+)?/, '')}`, err])
            }, 1000).unref?.()
            throw err
        }
    }
}

// ---------- start ----------

// The interaction or message an event is about: its errors belong to that channel
const About = { interactionCreate: 0, messageCreate: 0, messageUpdate: 1, messageDelete: 0 }

/*
Called once, before the commands and events are loaded. Log needs Print (only the console) and calls Log.OnError(args) in Log.Error.
options: { Log, name + version (of the bot), root (its folder), channelId (null = no log channel), icon (emoji), isVi(interaction) }
*/
function WatchErrors(client, options) {
    bot = { icon: '', isVi: () => true, ...options, client }
    const emit = client.emit.bind(client)
    client.emit = (event, ...args) => {
        const context = args[About[event]]
        return (context) ? Current.run(context, () => emit(event, ...args)) : emit(event, ...args)
    }
    WatchRequests(client.rest)
    client.once('clientReady', () => Waiting.splice(0).forEach(entry => Quietly(ToLog(entry))))
    bot.Log.OnError = (args) => { Report(args) }
}

module.exports = { WatchErrors, Report, ErrorLine, Hide }
