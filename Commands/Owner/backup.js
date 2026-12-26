const { SlashCommandBuilder, MessageFlags } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const BotOwner = require('../../Utils/owners')
const Log = require('../../Utils/logger')
const { Backup } = require('../../Functions/Server/db-backup')

const Line = '<:seiaehem:1244128370669650060> •'

module.exports = {
    data: new SlashCommandBuilder()
        .setName('backup')
        .setDescription('-Owner Only- Send a copy of the whole database to the private backup channel now')
        .setDescriptionLocalizations({ vi: '-Owner Only- Gửi ngay một bản sao lưu toàn bộ dữ liệu vào kênh sao lưu riêng' })
        .addBooleanOption(option =>
            option.setName('force')
                .setDescription('Send it even when more than half of the documents are gone - Default: False')
                .setDescriptionLocalizations({ vi: 'Vẫn gửi dù dữ liệu tụt quá một nửa so với lần trước - Mặc định: False' })
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral })

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const Show = (color, title, desc) => interaction.editReply({ embeds: [SeiaEmbed(interaction, color).setTitle(`<:seiaheh:1244128244664504392> • ${title}`).setDescription(`${Line} ${desc}`)] })

        //Only the first 2 owners, like /restart
        if (!BotOwner.slice(0, 2).includes(interaction.user.id)) {
            return Show('Red', vi ? 'Không đủ quyền' : 'No permissions', vi ? 'Sensei không có đủ quyền để dùng lệnh này...' : 'You do not have enough permissions to run this command...')
        }
        await Show('Yellow', vi ? 'Đang sao lưu...' : 'Making a backup...', vi ? 'Sensei chờ em một chút nhé.' : 'Please wait a moment, Sensei.')
        try {
            const r = await Backup(interaction.client, { force: interaction.options.getBoolean('force') || false })
            if (!r.sent) return Show('Red', vi ? 'Em chưa gửi' : 'Not sent', vi ? `Database chỉ còn \`${r.docs}\` document, lần trước là \`${r.before}\`. Sensei kiểm tra lại giúp em, đúng là vậy thì dùng \`force:True\` nhé.` : `The database only has \`${r.docs}\` documents, it had \`${r.before}\` last time. Please check it, and use \`force:True\` if that's right.`)
            const Open = (!r.open) ? '' : `\n${Line} ${vi ? '**Lưu ý:** @everyone trong server đó đang xem được kênh sao lưu. Trong file có ID người dùng và lý do cảnh cáo, Sensei ẩn kênh đi thì an toàn hơn.' : '**Note:** @everyone on that server can see the backup channel. The file has user IDs and warning reasons in it, hiding the channel would be safer.'}`
            await Show('Green', vi ? 'Đã sao lưu xong!' : 'Backup done!', `${vi ? `\`${r.docs}\` document, \`${r.size}\`` : `\`${r.docs}\` documents, \`${r.size}\``}: ${r.url}${Open}`)
        } catch (err) {
            Log.Error('/backup failed:', err)
            await Show('Red', vi ? 'Sao lưu không thành công' : 'The backup failed', `${vi ? 'Chưa có gì được gửi đầy đủ cả. Lỗi:' : 'Nothing was fully sent. Error:'} \`${Cut(err.message, 500)}\``)
        }
    }
}
