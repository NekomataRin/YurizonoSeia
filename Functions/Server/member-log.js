const { EmbedBuilder } = require('discord.js')

const { Footer } = require('../../Utils/embed')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { NormalizeName } = require('../Ranking/exp-channels')
const { MemberCard, Kinds } = require('../Images/member-card')
const ServerData = require('../../Database/Server/memberlist')

// Channel of the join / leave messages of a server (Utils/config.js MemberLog: ID or name), null = none / not found
function MemberLogChannel(guild, Which) {
    const wanted = Config.Channels.MemberLog[guild.id]?.[Which]
    if (!wanted) return null
    return guild.channels.cache.get(wanted)
        ?? guild.channels.cache.find(c => c.isTextBased() && !c.isThread() && NormalizeName(c.name) === NormalizeName(wanted))
        ?? null
}

// Was this user already seen on this server? They are remembered from now on (bots aren't)
async function SeenBefore(guild, user) {
    if (await ServerData.exists({ GuildID: guild.id, 'MemberList.UserId': user.id })) return true
    if (!user.bot) await ServerData.updateOne({ GuildID: guild.id }, { $push: { MemberList: { UserId: user.id, joined: true } } }, { upsert: true })
    return false
}

const Texts = {
    Welcome: (user, guild) => ['<:CastoriceMelon:1384990166619394089> **Welcome To The Server!**', `### **Welcome ${user} to server \`${guild.name}\`**`],
    WelcomeBack: (user, guild) => ['<:CastoriceSip:1360440195966570701> **Welcome Back To The Server!**', `### **Welcome back ${user} to server \`${guild.name}\`**`],
    Goodbye: (user, guild) => ['<:SerikaZad:1230835627080286300> **Member Just Left The Server!**', `### <:CastoriceTired:1384989806593048727> **${user} just left the server** \`${guild.name}\``]
}

// Posts the message of someone who joined (Which = 'Welcome') or left ('Goodbye'), on servers that have a channel for it
async function SendMemberLog(member, Which) {
    const guild = member.guild, channel = MemberLogChannel(guild, Which)
    if (!channel) return

    //Left members can be partial, get the full user first
    const user = (member.user.partial) ? await member.user.fetch() : member.user
    //Someone who leaves is remembered too: members from before Seia's list also get "Welcome back" when they return
    const seen = await SeenBefore(guild, user).catch((err) => { Log.Error('Member list:', err.message); return false })
    const kind = (Which === 'Welcome' && seen) ? 'WelcomeBack' : Which

    const [title, desc] = Texts[kind](user, guild)
    const note = Config.Channels.MemberLog[guild.id][`${Which}Note`]
    const embed = new EmbedBuilder()
        .setAuthor({ name: user.username, iconURL: user.displayAvatarURL({ size: 512 }) })
        .setTitle(title)
        .setDescription((note) ? `${desc}\n${note}` : desc)
        .setColor(Kinds[kind].color)
        .setFooter(Footer())

    const files = []
    try {
        const [file, ref] = await MemberCard(kind, member, user)
        embed.setImage(ref)
        files.push(file)
    } catch (err) {
        Log.Error(`${kind} picture (${guild.name}) failed, message without it:`, err)
    }
    await channel.send({ embeds: [embed], files })
}

module.exports = { SendMemberLog, MemberLogChannel }
