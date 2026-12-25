const fs = require('fs')
const path = require('path')
const wait = require('node:timers/promises').setTimeout

const { SeiaEmbed } = require('../../Utils/embed')
const { V2 } = require('../../Utils/container')
const Clock = require('../../Utils/clock')
const Log = require('../../Utils/logger')
const { RequireMod } = require('../Moderation/mod')
const { Confirm } = require('../Server/confirm')

const BACKUP_DIR = path.join(__dirname, '..', '..', 'backups')        // gitignored

/*
/omikuji-stats-reset and /howgay-stats-reset (Mod / bot owners): delete the stats of this server (every user + the server
total), or of one user only (their own stats: the server total keeps the history).
Like Iochi Mari's /drop-scores: a JSON backup of exactly what goes is saved in backups/ first (no backup = nothing deleted),
after an [Agree] / [Keep] confirm. Game = { Name ('omikuji'), Title ('Omikuji Stats'), UserModel, GuildModel }
*/
async function ResetStats(interaction, LangKey, Game) {
    const vi = (LangKey === 'vi')
    if (!await RequireMod(interaction, LangKey, true)) return

    const GuildID = interaction.guild.id, target = interaction.options.getUser('user')
    const Filter = (target) ? { GuildID, UserID: target.id } : { GuildID }
    const Embed = (color, desc) => SeiaEmbed(interaction, color).setTitle(`**${Game.Title} - Reset**`).setDescription(desc)
    const [Users, Server] = await Promise.all([
        Game.UserModel.countDocuments(Filter),
        (target) ? 0 : Game.GuildModel.countDocuments({ GuildID })
    ])
    if (!Users && !Server) {
        return interaction.editReply({
            embeds: [Embed('Grey', vi
                ? `<:seiaehem:1244128370669650060> • ${(target) ? `${target} không có` : 'Server này chưa có'} thống kê ${Game.Title} nào để xoá cả, Sensei.`
                : `<:seiaehem:1244128370669650060> • ${(target) ? `${target} has` : 'This server has'} no ${Game.Title} to delete, Sensei.`)]
        })
    }

    const Who = (target)
        ? (vi ? `của ${target} (tổng của server vẫn giữ nguyên)` : `of ${target} (the server total is kept)`)
        : (vi ? `của **toàn bộ server** (\`${Users}\` người + tổng của server, server khác không bị ảnh hưởng)` : `of **the whole server** (\`${Users}\` users + the server total, other servers keep theirs)`)
    const choice = await Confirm(interaction, LangKey,
        Embed('White', vi
            ? `<a:LYG_Warning:900776122726367342> **CẢNH BÁO TRƯỚC KHI XOÁ THỐNG KÊ:**\n${interaction.user} • Em sẽ xoá thống kê ${Game.Title} ${Who}. Em sẽ lưu một bản backup trước khi xoá. Sensei có chắc không?\n\n<:MikaTired:1416618244281991258> **Đồng ý** || <:murasmile:1519644173118996550> **Giữ lại**`
            : `<a:LYG_Warning:900776122726367342> **WARNING BEFORE DELETING THE STATS:**\n${interaction.user} • This deletes the ${Game.Title} ${Who}. A backup is saved first. Are you sure?\n\n<:MikaTired:1416618244281991258> **Agree** || <:murasmile:1519644173118996550> **Keep**`),
        Embed('Blue', vi ? `**Đã giữ lại thống kê ${Game.Title} rồi nhé!**` : `**The ${Game.Title} were kept!**`))
    if (!choice) return

    //The confirm message is a Components V2 box: its next edits are V2 too
    await choice.update(V2({ embeds: [Embed('Yellow', `<:MikaLoading:1416620663405412432> **${vi ? 'Đang lưu backup rồi xoá thống kê...' : 'Saving a backup, then deleting the stats...'}**`)] }))
    await wait(1500)

    //Backup of exactly what is about to go (read again: a check may have come in meanwhile)
    let file
    try {
        const [users, server] = await Promise.all([
            Game.UserModel.find(Filter).lean(),
            (target) ? null : Game.GuildModel.findOne({ GuildID }).lean()
        ])
        const stamp = new Date(Clock.Now()).toISOString().replace(/[:.]/g, '-')
        fs.mkdirSync(BACKUP_DIR, { recursive: true })
        file = path.join(BACKUP_DIR, `${Game.Name}-stats-${GuildID}${(target) ? `-${target.id}` : ''}-${stamp}.json`)
        fs.writeFileSync(file, JSON.stringify({ Game: Game.Name, GuildID, UserID: target?.id ?? null, By: interaction.user.id, At: stamp, Users: users, Server: server }, null, 2))
    } catch (err) {
        Log.Error(`/${Game.Name}-stats-reset: backup failed, nothing deleted:`, err)
        return interaction.editReply(V2({
            embeds: [Embed('Red', vi
                ? `<:seiaconcerned:1244128341540208793> • Em không lưu được backup nên chưa xoá gì cả, Sensei.\n\`${err.message}\``
                : `<:seiaconcerned:1244128341540208793> • I couldn't save the backup, so nothing was deleted, Sensei.\n\`${err.message}\``)]
        }))
    }

    const { deletedCount } = await Game.UserModel.deleteMany(Filter)
    if (!target) await Game.GuildModel.deleteOne({ GuildID })
    Log.Warn(`${Game.Title} reset by ${interaction.user.username} (${interaction.user.id}) on ${GuildID} for ${(target) ? target.id : 'the whole server'}: ${deletedCount} user(s), backup ${file}`)
    await interaction.editReply(V2({
        embeds: [Embed('Red', vi
            ? `**Đã xoá thống kê ${Game.Title} ${(target) ? `của ${target}` : 'của server'} rồi nhé!** (\`${deletedCount}\` người)\n> Backup: \`backups/${path.basename(file)}\``
            : `**The ${Game.Title} ${(target) ? `of ${target}` : 'of this server'} were deleted!** (\`${deletedCount}\` users)\n> Backup: \`backups/${path.basename(file)}\``)]
    }))
}

module.exports = { ResetStats }
