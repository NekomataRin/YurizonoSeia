const { AsyncLocalStorage } = require('node:async_hooks')
const os = require('node:os')
const path = require('node:path')
const { EmbedBuilder, MessageFlags } = require('discord.js')

/*
Every bug is told where it happened and to the owner. The SAME file in Yurizono Seia (Utils/) and Iochi Mari (src/Utils/): change both
or none, what differs comes in with WatchErrors.
- in the chat (commands, buttons, menus): one small line, the standard code of the error + what it says, hidden when the answer was hidden
- in the log channel: the same, with what was used, who, where, when and the lines of the bot's own code. Pings nobody. Errors of normal
  messages (EXP...) and of background work only go there, they must not interrupt a conversation
- both in the language of the person it happened to (background work: the owner's)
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
    if (bot?.root) out = out.replaceAll(bot.root + path.sep, '').replaceAll(bot.root, '.')
    return out.replaceAll(os.homedir(), '~')
}
// One line, without what would break the `code` it is shown in
function Line(text, max) {
    const line = Hide(text).replace(/`/g, '\'').replace(/\s*\n\s*/g, ' ').trim()
    return (line.length > max) ? `${line.slice(0, max - 1)}…` : line
}

// The standard code of an error, the one to look up: Discord's number (50013), the name discord.js gives it (InteractionAlreadyReplied),
// the one of Node (ECONNRESET, also inside "fetch failed") or of MongoDB (11000). Errors of JavaScript itself only have a type (TypeError)
function CodeOf(err) {
    if (err instanceof DOMException) return err.name       // its numbers mean nothing (TimeoutError = 23)
    const code = err.code ?? err.cause?.code
    if (/^Mongo/.test(err.name)) return (code) ? `${err.name} ${code}` : err.name
    if (code) return String(code)
    if (err.status) return `HTTP ${err.status}`
    return (err.name === 'Error') ? err.constructor?.name ?? err.name : err.name
}
// "Received one or more errors" (the builders of discord.js) or several connections that failed: the last one inside says what is wrong
function Inner(err) {
    const last = [err.errors?.at?.(-1)].flat().at(-1)
    return (last instanceof Error) ? Inner(last) : err
}

// The arguments of a Log.Error -> { what: 'Command /rank', code: 'TypeError' (null = only a text was logged), short: what the error says,
// full: with its name, stack: lines of the bot's own code }
function Describe(args) {
    const err = args.find(arg => arg instanceof Error), text = args.filter(arg => !(arg instanceof Error)).map(String).join(' ').trim()
    const Own = (stack) => String(stack ?? '').split('\n').map(line => line.trim())
        .filter(line => line.startsWith('at ') && line.includes(bot?.root ?? '\u0000') && !/node_modules|Utils[\\/](report|logger)\.js/.test(line)).map(Hide)
    // Discord explains what is wrong on the next lines, other errors say it on the first one. expected = the rule of a builder that was broken
    const inner = (err) ? Inner(err) : null, message = String(inner?.message ?? '')
    const said = ((/^DiscordAPIError/.test(inner?.name)) ? message : message.split('\n')[0]) + ((typeof inner?.expected === 'string') ? ` (${inner.expected})` : '')
    // Only a text was logged: the place where that was done
    const stack = Own((err ?? new Error()).stack).slice(0, 5)
    return {
        what: (err) ? Line(text.replace(/:$/, ''), 200) : '',
        code: (err) ? Line(CodeOf(inner), 60) : null,
        short: Line((err) ? said || inner.name : text, 150),
        full: Line((err) ? `${inner.name}: ${said}` : text, 600),
        stack: (stack.length || !err) ? stack : String(err.stack).split('\n').filter(line => /^\s*at /.test(line)).slice(0, 3).map(line => Hide(line.trim()))
    }
}

// The small line under an answer. bug = what Report returned
const ErrorLine = (vi, { code, short }) => `-# ${vi ? 'Lỗi' : 'Error'}${(code) ? ` \`${code}\`` : ''}: \`${short}\``
const DISCORD_CODES = 'https://discord.com/developers/docs/topics/opcodes-and-status-codes#json'

// true = Vietnamese. isVi can be async (a bot that reads the language from its database); not known = the one of their Discord app
async function InVietnamese(context) {
    const who = (context) ? (context.user) ? context : { user: context.author } : { user: { id: bot.owner }, locale: 'vi' }
    try {
        return !!await bot.isVi(who)
    } catch {
        return who.locale === 'vi'
    }
}

// ---------- the log channel ----------

const Words = {
    vi: { Error: 'Lỗi', Used: 'Dùng', Background: 'chạy nền, không từ lệnh nào', Typing: 'gợi ý khi gõ', Press: 'nút / menu', Message: 'tin nhắn trong kênh', Who: 'Ai', Where: 'Ở đâu', Link: 'tới tin nhắn', During: 'Lúc', Code: 'Mã của Discord', Meaning: 'tra nghĩa', Again: (n) => `**Lặp lại:** \`${n}\` lần` },
    en: { Error: 'Error', Used: 'Used', Background: 'background work, no command', Typing: 'suggestions while typing', Press: 'button / menu', Message: 'message in the channel', Who: 'Who', Where: 'Where', Link: 'to the message', During: 'During', Code: 'Discord code', Meaning: 'look it up', Again: (n) => `**Repeated:** \`${n}\` times` }
}

// '/rank user:123 scope:global', 'button / menu stats-user', 'message in the channel'
function Used(context, T) {
    if (context.isChatInputCommand?.()) return `/${context.commandName} ${context.options.data.map(o => `${o.name}:${o.value ?? ''}`).join(' ')}`.trim()
    if (context.isAutocomplete?.()) return `/${context.commandName} (${T.Typing})`
    return (context.customId) ? `${T.Press} ${context.customId}` : T.Message
}

function Payload({ vi, code, what, full, stack, context, count, at }) {
    const T = Words[(vi) ? 'vi' : 'en']
    const user = context?.user ?? context?.author, url = context?.url ?? context?.message?.url
    const lines = [
        `▸ **${T.Used}:** ${(context) ? `\`${Line(Used(context, T), 200)}\`` : T.Background}`,
        user && `▸ **${T.Who}:** <@${user.id}> \`${Line(user.username, 40)}\``,
        context?.channelId && `▸ **${T.Where}:** <#${context.channelId}> • ${Line(context.guild?.name ?? '', 60)}${(url) ? ` • [${T.Link}](${url})` : ''}`,
        what && `▸ **${T.During}:** \`${what}\``,
        /^\d{5,6}$/.test(code) && `▸ **${T.Code}:** \`${code}\` • [${T.Meaning}](${DISCORD_CODES})`,
        `\`\`\`js\n${[full, ...stack.map(line => `  ${line}`)].join('\n').replace(/```/g, '\'\'\'').slice(0, 1500)}\n\`\`\``,
        count > 1 && `▸ ${T.Again(count)}`
    ]
    const icon = (typeof bot.icon === 'function') ? bot.icon() : bot.icon
    const embed = new EmbedBuilder().setColor('Red').setTitle(`${(icon) ? `${icon} • ` : ''}${T.Error} ${code ?? ''}`.trim()).setDescription(lines.filter(Boolean).join('\n'))
        .setFooter({ text: `${bot.name} v${bot.version}` }).setTimestamp(at)
    return { embeds: [embed], allowedMentions: { parse: [] } }
}

const Seen = new Map()              // what was told in the last 10 minutes: error -> entry
const Waiting = []                  // from before the bot is online

async function ToLog(entry) {
    if (!bot.channelId) return
    if (!bot.client.isReady()) return void ((Waiting.length < MAX_WAITING) && Waiting.push(entry))
    entry.vi = await InVietnamese(entry.context)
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
    // What was hidden stays hidden. A button or menu of a hidden message: the message is hidden, not the press
    const hidden = !!context.ephemeral || !!context.message?.flags?.has(MessageFlags.Ephemeral)
    const payload = { content: ErrorLine(await InVietnamese(context), entry), allowedMentions: { parse: [] }, ...((hidden) ? { flags: MessageFlags.Ephemeral } : {}) }
    // An interaction only takes answers for 15 minutes, a long game goes on in the channel
    if (context.deferred || context.replied) {
        return context.followUp(payload).catch(err => {
            if (hidden) throw err
            return context.channel.send(payload)
        })
    }
    return (hidden) ? context.reply(payload) : context.channel.send(payload)
}

// ---------- in and out ----------

// Failing to tell an error is only printed: telling that one too would never end
const Quietly = (promise) => promise.catch(err => bot.Log.Print('Error report not sent:', Hide(err.message)))

// args = what Log.Error was given. chat: false = the caller shows ErrorLine itself. -> { code, short }
function Report(args, { chat = true, context = Current.getStore() } = {}) {
    const about = Describe(args)
    if (!bot) return about
    Remember(args)
    const now = Date.now(), key = `${about.what} ${about.full} ${about.stack[0] ?? ''}`.replace(/\d+/g, '#')
    for (const [k, entry] of Seen) if (now - entry.at > EVERY) Seen.delete(k)
    let entry = Seen.get(key)
    if (entry) Again(entry)
    else {
        entry = { ...about, context, at: now, count: 1, told: new Set(), message: null, editing: null }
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
                Report([`Discord refused ${err.method} ${String(err.url).replace(/^https?:\/\/[^/]+\/api(\/v\d+)?/, '')}`, err])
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
options: { Log, name + version (of the bot), root (its folder), channelId (null = no log channel), icon (emoji, or a function that gives it),
isVi({ user, locale }) (can be async: the language they chose, not the one of their Discord app), owner (user ID, for background work) }
*/
function WatchErrors(client, options) {
    bot = { icon: '', isVi: () => true, ...options, root: path.resolve(options.root), client }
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
