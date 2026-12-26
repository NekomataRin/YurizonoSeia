const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js')
const fs = require('fs')
const path = require('path')

const { SeiaEmbed, Footer, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const Config = require('../../Utils/config')
const BotOwner = require('../../Utils/owners')
const Log = require('../../Utils/logger')
const { Changelogs, Versions } = require('../../Assets/Changelog')
const Artists = require('../../Assets/Changelog/artists')
const { version: CurrentVersion } = require('../../package.json')
const { V2 } = require('../../Utils/container')

// A version typed by hand, like the names of the list or not: "v1.9.2", " V1.9 ", "1.9."
const Clean = (typed) => String(typed ?? '').trim().toLowerCase().replace(/^v\s*/, '').replace(/\.+$/, '')
// Suggestions while typing (newest first)
const Matching = (typed) => Versions.filter(v => v.startsWith(Clean(typed)))
// The version to show: nothing typed = the current one, the exact one, else the newest of "1.9" (1.9.x, never 1.10.0). undefined = none
function FindVersion(typed) {
    const q = Clean(typed)
    if (!q) return (Changelogs[CurrentVersion]) ? CurrentVersion : Versions[0]
    return Versions.find(v => v === q) ?? Versions.find(v => v.startsWith(`${q}.`))
}

// Discord allows 6000 characters per message (all embeds together), keep some room
const MAX_EMBED = 5800

// One changelog -> messages to send ({ embeds, files }). Too long = continues in another message,
// the image goes under the last one, with its artist (Assets/Changelog/artists.js). English readers get Data.En when the file has it
function BuildMessages(Data, LangKey = 'vi') {
    const en = (LangKey !== 'vi' && Data.En)
    const Text = (en) ? { ...Data, ...Data.En } : Data
    const file = (Data.Image) ? path.join(__dirname, '..', '..', 'Assets', 'Misc', Data.Image) : null
    const artist = Artists[Data.Image], image = (file && artist && fs.existsSync(file)) ? file : null
    if (file && !image) Log.Warn(`Changelog v${Data.Version}: ${Data.Image} ${(artist) ? 'not found in Assets/Misc' : 'has no artist in Assets/Changelog/artists.js'}, sent without it`)
    const Sections = (image)
        ? [...Text.Sections, { Name: `<:SerikaPray:1242841678214205451> ${(en) ? 'Artwork' : 'Tranh minh hoạ'}`, Value: `-# ${(en) ? 'Artist' : 'Hoạ sĩ'}: [${artist.Name}](${artist.Link})` }]
        : Text.Sections
    const embeds = []
    let embed, size
    const NewEmbed = (first) => {
        embed = new EmbedBuilder()
            .setColor(Data.Color)
            .setTitle((first) ? Text.Title : `${Text.Title} (${(en) ? 'cont.' : 'tiếp'})`)
            .setTimestamp()
            .setFooter(Footer())
        size = Text.Title.length + 100
        if (first && Text.Description) {
            embed.setDescription(Text.Description)
            size += Text.Description.length
        }
        embeds.push(embed)
    }

    NewEmbed(true)
    for (const Section of Sections) {
        const add = Section.Name.length + Section.Value.length
        if (size + add > MAX_EMBED || (embed.data.fields?.length ?? 0) >= 25) NewEmbed(false)
        embed.addFields({ name: Section.Name, value: Section.Value })
        size += add
    }

    return embeds.map((e, i) => {
        if (i < embeds.length - 1 || !image) return { embeds: [e] }
        e.setImage(`attachment://${path.basename(image)}`)
        return { embeds: [e], files: [new AttachmentBuilder(image)] }
    })
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('changelog')
        .setDescription('See what\'s new in Seia (the owners can also post it)')
        .setDescriptionLocalizations({ vi: 'Xem Seia có gì mới (chủ bot có thể đăng thông báo)' })
        .addStringOption(option =>
            option.setName('version')
                .setDescription('The version - Default: the current version')
                .setDescriptionLocalizations({ vi: 'Phiên bản - Mặc định: phiên bản hiện tại' })
                .setAutocomplete(true)
                .setRequired(false))
        .addStringOption(option =>
            option.setName('send-to')
                .setDescription('-Owner Only- Post it instead of just viewing it')
                .setDescriptionLocalizations({ vi: '-Owner Only- Đăng thông báo thay vì chỉ xem' })
                .addChoices(
                    { name: '[Test] Test channel', value: 'test', name_localizations: { vi: '[Test] Kênh test' } },
                    { name: '[Publish] Announcement channels', value: 'publish', name_localizations: { vi: '[Publish] Các kênh thông báo' } }
                )
                .setRequired(false)),

    async autocomplete(interaction) {
        await interaction.respond(Matching(interaction.options.getFocused()).slice(0, 25).map(v => ({ name: `v${v}`, value: v })))
    },

    async execute(interaction) {
        //Only the user sees it (viewing, or the owner's post report)
        await interaction.deferReply({ flags: MessageFlags.Ephemeral })

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const typed = interaction.options.getString('version'), version = FindVersion(typed)
        const Data = Changelogs[version]
        if (!Data) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Không tìm thấy changelog' : 'Changelog not found'}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? `Không có changelog cho \`${Cut(typed, 30)}\`... Hiện có` : `There is no changelog for \`${Cut(typed, 30)}\`... Available`}: ${Versions.map(v => `\`${v}\``).join(', ') || 'none'}`)]
            })
        }

        //Viewing: anyone, in their language
        const SendTo = interaction.options.getString('send-to')
        if (!SendTo) {
            const [First, ...Rest] = BuildMessages(Data, LangKey)
            await interaction.editReply(First)
            for (const message of Rest) await interaction.followUp({ ...message, flags: MessageFlags.Ephemeral })
            return
        }

        //Posting: bot owners only
        if (!BotOwner.includes(interaction.user.id)) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Không đủ quyền' : 'No permissions'}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? 'Chỉ chủ bot mới đăng được changelog thôi, nhưng Sensei vẫn xem được nếu bỏ trống `send-to` nhé!' : 'Only the bot owners can post it, but you can still read it by leaving `send-to` empty!'}`)]
            })
        }

        const Publish = (SendTo === 'publish')
        const Channels = (Publish) ? Object.values(Config.Channels.Announcements) : [Config.Channels.ChangelogTest]

        //Publishing asks once more (30s), so it isn't posted twice by mistake.
        //Components V2 box (buttons inside): the next edits of this message are V2 too
        if (Publish) {
            const message = await interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction, 'Yellow')
                    .setTitle(`<:SeiaSip:1244890166116618340> • ${vi ? `Đăng changelog v${version}?` : `Publish changelog v${version}?`}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? 'Sẽ được đăng ở' : 'It will be posted in'}: ${Channels.map(id => `<#${id}>`).join(', ')}\n-# ${vi ? 'Bố đã thử với `send-to: [Test]` trước chưa đó?' : 'Did you try it with `send-to: [Test]` first, Dad?'}`)],
                components: [new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('publish-yes').setLabel(vi ? '| Đăng' : '| Publish').setEmoji('1244128244664504392').setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId('publish-no').setLabel(vi ? '| Huỷ' : '| Cancel').setEmoji('1244890584276008970').setStyle(ButtonStyle.Secondary)
                )]
            }))
            const choice = await message.awaitMessageComponent({ filter: i => i.user.id === interaction.user.id, time: 30000 }).catch(() => null)
            if (choice?.customId !== 'publish-yes') {
                const Cancelled = V2({ embeds: [SeiaEmbed(interaction, 'Grey').setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Đã huỷ đăng' : 'Publish cancelled'}`).setDescription(`<:seiaehem:1244128370669650060> • ${vi ? 'Chưa có gì được đăng cả.' : 'Nothing was posted.'}`)] })
                return (choice) ? choice.update(Cancelled) : interaction.editReply(Cancelled)
            }
            await choice.update(V2({ embeds: [SeiaEmbed(interaction, 'Yellow').setTitle(`<:SeiaSip:1244890166116618340> • ${vi ? 'Đang đăng...' : 'Posting...'}`)] }))
        }

        //The announcement itself is always the Vietnamese one
        const Results = []
        for (const id of Channels) {
            try {
                const channel = await interaction.client.channels.fetch(id)
                for (const message of BuildMessages(Data, 'vi')) await channel.send(message)
                Results.push(`<a:LYG_Check:900783424908963881> <#${id}>`)
            } catch (err) {
                Log.Error(`Changelog - cannot post in ${id}:`, err.message)
                Results.push(`<a:LYG_Declined:911168125289005166> <#${id}> - \`${err.message}\``)
            }
        }

        await interaction.editReply(V2({
            embeds: [SeiaEmbed(interaction, (Results.every(r => r.startsWith('<a:LYG_Check:900783424908963881>'))) ? 'Green' : 'Red')
                .setTitle(`<:seiaheh:1244128244664504392> • Changelog v${version} - ${(Publish) ? 'Published' : 'Test'}`)
                .setDescription(Results.join('\n'))]
        }))
    },

    BuildMessages, Matching, FindVersion
}
