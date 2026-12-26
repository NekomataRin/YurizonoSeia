const Config = require('./config')

// Forms have no emoji picker for server emojis and Discord leaves ":SeiaSip:" as text there:
// Seia turns the names into real emojis, from the server first, then from the other servers she's in.
// Emojis of Config.LocalEmojis servers are only used on their own server
function FindEmoji(name, guild) {
    const Usable = (e) => e.available !== false && !e.roles?.cache?.size
    const Others = guild.client.emojis.cache.filter(e => e.guild.id !== guild.id && !Config.LocalEmojis.includes(e.guild.id))
    for (const list of [guild.emojis.cache, Others]) {
        const found = list.find(e => Usable(e) && e.name === name) ?? list.find(e => Usable(e) && e.name.toLowerCase() === name.toLowerCase())
        if (found) return found
    }
    return null
}

// Text -> { text, missing }. missing = emojis people will see as text: unknown names, pasted ones (<:name:id>) of servers
// Seia isn't in, or no room left in `max` characters. Code, links, mentions, <t:...> and pasted emojis are never changed
function TypedEmojis(text, guild, max = Infinity) {
    const missing = new Set()
    let length = text.length
    const out = text.replace(/```[\s\S]*?```|`[^`\n]*`|<[^<>\s]+>|https?:\/\/\S+|:(\w{2,32}):/g, (all, name) => {
        if (!name) {
            //Pasted in full from a server she isn't in: Discord only shows ":name:"
            const [, pasted, id] = all.match(/^<a?:(\w+):(\d+)>$/) ?? []
            if (id && !guild.client.emojis.cache.has(id)) missing.add(`:${pasted}:`)
            return all
        }
        const emoji = FindEmoji(name, guild)?.toString()
        if (!emoji || length + emoji.length - all.length > max) {
            //12:30:45 isn't an emoji name
            if (/[a-z]/i.test(name)) missing.add(all)
            return all
        }
        length += emoji.length - all.length
        return emoji
    })
    return { text: out, missing: [...missing] }
}

module.exports = { TypedEmojis }
