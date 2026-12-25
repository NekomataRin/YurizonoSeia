const { SlashCommandBuilder, ActionRowBuilder, UserSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')

const { SeiaEmbed, AvatarOf } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const Log = require('../../Utils/logger')
const OmikujiConfig = require('../../Assets/Omikuji/config')
const { OmikujiUser, OmikujiGuild } = require('../../Database/Fun/omikuji')
const { OmikujiStatsImage } = require('../../Functions/Images/omikuji-stats')
const { NameOf } = require('../../Functions/Images/panels')
const { V2 } = require('../../Utils/container')

const AvatarSize = { extension: 'png', forceStatic: true, size: 256 }

// Counts -> "• **C-Tier:** `n`" lines (+ one line per card of a tier with several cards). Shown when the picture can't be drawn
function StatsLines(Counts = {}) {
    let total = 0, lines = ''
    for (const Tier of OmikujiConfig.Key) {
        const count = Counts[Tier] || 0
        total += count
        const Several = (OmikujiConfig.Cards[Tier]?.length > 1)
        lines += `\n• **${Tier}:** ${(Several) ? '' : `\`${count}\``}`
        if (Several) OmikujiConfig.Cards[Tier].forEach((name, i) => lines += `\n> ▸ **${name}:** \`${Counts[`${Tier}_${i}`] || 0}\``)
    }
    return { total, lines }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('omikuji-stats')
        .setDescription('Show the stats of the user\'s daily omikuji usage, or server')
        .setDescriptionLocalizations({ vi: 'Thống kê số lần sử dụng lệnh /omikuji mỗi ngày của người dùng, hoặc là cả server' }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const UserTitle = vi ? `<:LYG_Omikuji:1084322622491344937> Thống Kê Lượt Dùng Omikuji Của Người Dùng` : `<:LYG_Omikuji:1084322622491344937> Checking Omikuji Stats Of A User`
        const ServerTitle = vi ? `<:LYG_Omikuji:1084322622491344937> Thống Kê Lượt Dùng Omikuji Của Toàn Server` : `<:LYG_Omikuji:1084322622491344937> Checking Omikuji Stats Of Server`

        if (interaction.guild.id !== process.env.GUILD_ID) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`Err - Wrong Channel`)
                    .setDescription(vi ? `<:SeiaMuted:1244890584276008970> Lệnh này không hỗ trợ ở đây đâu nhá, mặc dù nó có hiển thị!` : `<:SeiaMuted:1244890584276008970> This command is not supported here, though it is shown here!`)]
            })
        }

        const UserRow = new ActionRowBuilder().addComponents(
            new UserSelectMenuBuilder()
                .setCustomId('user-selector')
                .setPlaceholder(vi ? 'Hãy Chọn Người Dùng' : 'Please Choose A User')
                .setMinValues(1)
                .setMaxValues(1)
        )
        const SkipRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('skip')
                .setLabel('[Skip]')
                .setEmoji('1356028568961941636')
                .setStyle(ButtonStyle.Secondary)
        )

        //Components V2 box: the user menu + [Skip] sit inside it, every later edit of this message is V2 too
        const InputEmbed = await interaction.editReply(V2({
            embeds: [SeiaEmbed(interaction)
                .setTitle(UserTitle)
                .setDescription(vi ? `Hãy chọn người dùng để xem thông kê, hoặc bấm nút [<:HikariREE:1356028568961941636> Skip] để xem thống kê của server` : `Please choose the user you want to check the stats, or press [<:HikariREE:1356028568961941636> Skip] for the server's stats`)],
            components: [UserRow, SkipRow]
        }))

        const confirm = await InputEmbed.awaitMessageComponent({ filter: i => i.user.id === interaction.user.id, time: 30000 }).catch(() => null)
        if (!confirm) {
            return interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`Err - Timed Out`)
                    .setDescription(vi ? `Sensei chưa chọn gì cả, chọn lại giúp em nhé!` : `Sensei, you didn't pick anything, please try again!`)]
            }))
        }
        await confirm.deferUpdate()

        // The stats picture under a short line; the old text list when the picture can't be drawn
        const Show = async (Title, Head, Counts, Picture, Thumbnail) => {
            try {
                const [File, Ref] = await OmikujiStatsImage({ counts: Counts, vi, ...Picture })
                return interaction.editReply(V2({ embeds: [SeiaEmbed(interaction).setTitle(Title).setDescription(Head).setImage(Ref)], files: [File] }))
            } catch (err) {
                Log.Error('/omikuji-stats: picture failed, text instead:', err)
                const { total, lines } = StatsLines(Counts)
                return interaction.editReply(V2({
                    embeds: [SeiaEmbed(interaction).setTitle(Title).setThumbnail(Thumbnail)
                        .setDescription(`${Head}\n▸ **${vi ? 'Tổng số lần dùng' : 'Total Checking Usage'}:** \`${total}\`${lines}`)]
                }))
            }
        }

        //User stats
        if (confirm.customId === 'user-selector') {
            const targetid = confirm.values[0]
            await interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction).setTitle(UserTitle).setDescription(vi ? `Chờ em load thống kê của <@${targetid}> một chút nhé...` : `Please wait for the stats of <@${targetid}>...`)]
            }))

            const UserObj = await OmikujiUser.findOne({ GuildID: interaction.guild.id, UserID: targetid }).lean()
            if (!UserObj || StatsLines(UserObj.Counts).total === 0) {
                return interaction.editReply(V2({
                    embeds: [SeiaEmbed(interaction).setTitle(UserTitle)
                        .setDescription(vi ? `<a:SeiaMuted:1336385867136241705> Chà, <@${targetid}> không hề có thống kê luôn á, đồng nghĩa họ chưa bao giờ test nhân phẩm mỗi ngày cả... ` : `<a:SeiaMuted:1336385867136241705> Well, <@${targetid}> doesn't have any stats for this, which means they have never test their daily luck, after all...`)]
                }))
            }

            //Server avatar + nickname first, then the user's own
            const user = confirm.users.get(targetid)
            const member = await interaction.guild.members.fetch(targetid).catch(() => null)
            return Show(UserTitle, vi ? `### Người Dùng: <@${targetid}>` : `### User: <@${targetid}>`, UserObj.Counts, {
                name: NameOf(member, user, targetid),
                avatarUrl: (member ?? user)?.displayAvatarURL(AvatarSize),
                guildName: interaction.guild.name
            }, AvatarOf(member ?? user))
        }

        //Server stats
        const OmikujiData = await OmikujiGuild.findOne({ GuildID: interaction.guild.id }).lean()
        if (StatsLines(OmikujiData?.Counts).total === 0) {
            return interaction.editReply(V2({
                embeds: [SeiaEmbed(interaction).setTitle(ServerTitle)
                    .setDescription(vi ? `<a:SeiaMuted:1336385867136241705> Chà, server **${interaction.guild.name}** chưa có dữ liệu thống kê... xin hãy thử lại sau.` : `<a:SeiaMuted:1336385867136241705> Well, server **${interaction.guild.name}** doesn't have actual data for this... please try again later.`)]
            }))
        }

        const Players = await OmikujiUser.countDocuments({ GuildID: interaction.guild.id }).catch(() => 0)
        await Show(ServerTitle, `### Server: \`${interaction.guild.name}\``, OmikujiData.Counts, {
            name: interaction.guild.name,
            avatarUrl: interaction.guild.iconURL(AvatarSize),
            players: Players
        }, interaction.guild.iconURL({ size: 512 }))
    }
}
