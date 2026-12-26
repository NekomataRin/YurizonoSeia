const { SlashCommandBuilder, ChannelType, ModalBuilder, LabelBuilder, TextInputBuilder, TextInputStyle, FileUploadBuilder, MessageFlags } = require('discord.js')
const wait = require('node:timers/promises').setTimeout

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { SavedLanguage, AskLanguage, LocaleLang } = require('../../Utils/language')
const { V2 } = require('../../Utils/container')
const { TypedEmojis } = require('../../Utils/emoji')
const { PerFile, Total, MB, TooBig, Download, SendFiles } = require('../../Utils/uploads')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { ModE, RequireMod } = require('../../Functions/Moderation/mod')

// One box of the form (5 at most). Label: 45 characters max, description: 100 (Discord)
const Label = (label, description) => new LabelBuilder().setLabel(label).setDescription(description)
const Box = (label, description, input) => Label(label, description).setTextInputComponent(input)

// A V2 message holds 4000 characters: message above + title + author and footer (Around) + the text
const MaxText = 4000, MaxContext = 255, MaxTitle = 256, Around = 165
const MaxDesc = 3300

// In a V2 message every @mention pings, even in the middle of the text (in an embed none did).
// Only what is in the "message above" box may ping
const MentionsOf = (text) => ({
    parse: (/@(everyone|here)\b/.test(text)) ? ['everyone'] : [],
    roles: [...new Set([...text.matchAll(/<@&(\d+)>/g)].map(m => m[1]))],
    users: [...new Set([...text.matchAll(/<@!?(\d+)>/g)].map(m => m[1]))]
})

module.exports = {
    data: new SlashCommandBuilder()
        .setName('announcement')
        .setDescription('-Mod/Owner Only- Post an announcement in a channel (opens a form)')
        .setDescriptionLocalizations({ vi: '-Mod/Owner Only- Đăng thông báo cho cả server vào một kênh (mở form để nhập)' })
        //Anywhere a message can be posted: text / announcement channels, threads, the chat of voice / stage channels
        //(not forums: a forum needs a new post, not a message)
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Where to post the announcement (channel, thread or voice chat)')
                .setDescriptionLocalizations({ vi: 'Nơi bạn muốn đăng thông báo (kênh, thread hoặc chat của kênh voice)' })
                .addChannelTypes(
                    ChannelType.GuildText, ChannelType.GuildAnnouncement,
                    ChannelType.PublicThread, ChannelType.PrivateThread, ChannelType.AnnouncementThread,
                    ChannelType.GuildVoice, ChannelType.GuildStageVoice)
                .setRequired(true)),

    async execute(interaction) {
        //No deferReply here: the form (modal) must be Seia's first answer, within 3 seconds.
        //So the saved language is only waited for 1s, after that the form follows the Discord language
        const Saved = await Promise.race([SavedLanguage(interaction.user.id).catch(() => undefined), wait(1000).then(() => undefined)])
        if (Saved === null) return AskLanguage(interaction)
        const LangKey = Saved || LocaleLang(interaction)
        const vi = (LangKey === 'vi')
        //Mods of this server, or a bot owner in any server (owners don't need a Mod role here, unlike the other Moderation commands)
        if (!await RequireMod(interaction, LangKey, true)) return

        const channel = interaction.options.getChannel('channel')
        const Ping = Config.Roles[interaction.guild.id]?.AnnouncePing
        const ModalID = `announcement-${interaction.id}`

        await interaction.showModal(new ModalBuilder()
            .setCustomId(ModalID)
            .setTitle(vi ? 'Sensei muốn thông báo gì cho server?' : 'What do you want to announce, Sensei?')
            .addLabelComponents(
                Box(vi ? 'Tiêu đề' : 'Title', vi ? 'Tiêu đề của thông báo' : 'Title of the announcement',
                    new TextInputBuilder().setCustomId('title').setStyle(TextInputStyle.Short).setMinLength(1).setMaxLength(MaxTitle).setRequired(true)),
                Box(vi ? 'Nội dung' : 'Announcement', vi ? 'Gõ :tên_emoji: là em đổi thành emoji thật (cả tiêu đề), trừ emoji của server mà em không có join' : 'Type :emoji_name: to get the real emoji (title too), except from servers I haven\'t joined',
                    new TextInputBuilder().setCustomId('desc').setStyle(TextInputStyle.Paragraph).setMinLength(1).setMaxLength(MaxDesc).setRequired(true)),
                Box(vi ? 'Tin nhắn đi kèm' : 'Message above it',
                    (Ping) ? (vi ? 'Không bắt buộc, để trống = ping role thông báo của server' : 'Optional, empty = pings the announcement role') : (vi ? 'Không bắt buộc, vd: @everyone' : 'Optional, e.g. @everyone'),
                    new TextInputBuilder().setCustomId('context').setStyle(TextInputStyle.Short).setMaxLength(MaxContext).setRequired(false)),
                Label(vi ? 'Ảnh / file' : 'Pictures / files', vi ? 'Không bắt buộc, tối đa 10. Ảnh hiện trong thông báo, file khác thì để tải về' : 'Optional, 10 at most. Pictures are shown, other files can be downloaded')
                    .setFileUploadComponent(new FileUploadBuilder().setCustomId('files').setMinValues(0).setMaxValues(10).setRequired(false))
            ))

        //15 minutes to write it. Closing the form = nothing happens
        const submit = await interaction.awaitModalSubmit({ filter: i => i.customId === ModalID && i.user.id === interaction.user.id, time: 15 * 60 * 1000 }).catch(() => null)
        if (!submit) return
        await submit.deferReply({ flags: MessageFlags.Ephemeral })

        const Field = (id) => submit.fields.getTextInputValue(id)?.trim() || ''
        //Nothing posted: what they wrote comes back as a file, so they don't have to type it all again
        const Failed = (text) => submit.editReply({
            embeds: [SeiaEmbed(interaction, 'DarkButNotBlack')
                .setTitle(`${ModE.Bruh} **${vi ? 'Không gửi được thông báo' : 'Could not post it'}**`)
                .setDescription(`${text}\n-# ${vi ? 'Chưa có gì được đăng, nội dung Sensei viết nằm trong file dưới đây' : 'Nothing was posted, what you wrote is in the file below'}`)],
            files: [{ attachment: Buffer.from([Field('title'), Field('desc'), Field('context')].filter(Boolean).join('\n\n')), name: 'announcement.txt' }]
        })

        const Uploads = [...(submit.fields.getUploadedFiles('files')?.values() ?? [])]
        const Big = TooBig(Uploads, interaction.guild)
        if (Big.length) {
            const names = Cut(Big.map(f => `\`${f.name}\` (${(f.size / MB).toFixed(1)} MB)`).join(', '), 1500)
            return Failed(vi
                ? `File nặng quá: ${names}\nỞ server này em gửi được tối đa ${PerFile(interaction.guild) / MB} MB mỗi file, ${Total / MB} MB tất cả.`
                : `Too big: ${names}\nOn this server I can send ${PerFile(interaction.guild) / MB} MB per file, ${Total / MB} MB in total.`)
        }
        let Files
        try {
            Files = await Download(Uploads)
        } catch (err) {
            Log.Warn(`Announcement (${interaction.guild.name}) - cannot download the files: ${err.message}`)
            return Failed(vi ? `Em không tải được file của Sensei về: \`${err.message}\`, thử lại giúp em nhé!` : `I couldn't download your files: \`${err.message}\`, please try again!`)
        }

        const Title = TypedEmojis(Field('title'), interaction.guild, MaxTitle)
        const Above = TypedEmojis(Field('context') || ((Ping) ? `<@&${Ping}>` : ''), interaction.guild, MaxContext)
        const Desc = TypedEmojis(Field('desc'), interaction.guild, MaxText - Around - Title.text.length - Above.text.length)

        //Pictures in the box, any other file under them as a download
        const payload = V2({
            content: Above.text || undefined,
            embeds: [SeiaEmbed(interaction).setTitle(Title.text).setDescription(Desc.text)],
            gallery: Files.filter(f => f.picture).map(f => `attachment://${f.name}`),
            attached: Files.filter(f => !f.picture).map(f => f.name),
            files: Files.map(({ attachment, name }) => ({ attachment, name })),
            allowedMentions: MentionsOf(Above.text)
        })
        try {
            await ((Files.length) ? SendFiles(channel, payload) : channel.send(payload))
        } catch (err) {
            Log.Error(`Announcement (${interaction.guild.name}) - cannot post in #${channel.name}:`, err)
            return Failed(vi
                ? `Uhh, em không gửi được vào ${channel}: \`${err.message}\`\n-# Kiểm tra lại quyền của em trong kênh đó nhé (xem kênh, gửi tin nhắn, đính kèm file)`
                : `Uhh, I couldn't post in ${channel}: \`${err.message}\`\n-# Check my permissions there (view channel, send messages, attach files)`)
        }

        const Missing = [...new Set([Title, Above, Desc].flatMap(t => t.missing))].map(name => `\`${name}\``).join(' ')
        const Note = (!Missing) ? '' : `\n-# ${vi ? 'Em để nguyên chữ vì không có emoji này (hoặc hết chỗ)' : 'Left as text, I don\'t have these emojis (or there was no room left)'}: ${Cut(Missing, 800)}`
        await submit.editReply({ content: `${vi ? 'Đã gửi thông báo đến' : 'Announcement sent to'} ${channel}${Note}` })
    }
}
