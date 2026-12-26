const { SlashCommandBuilder, MessageFlags } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const BotOwner = require('../../Utils/owners')
const Log = require('../../Utils/logger')
const { RESTART, CanRestart } = require('../../Utils/launcher')
const { Save } = require('../../Utils/restart-note')
const { Update, InstallMissing, SelfCheck } = require('../../Functions/Server/update')

const Icon = '<:seiaheh:1244128244664504392>', Line = '<:seiaehem:1244128370669650060> •'
let busy = false

// What the update did, for this command and the message after the restart (Events/clientReady/restarted.js)
function UpdateText(vi, { state, from, to, commits, why }) {
    if (state === 'latest') return vi ? `${Line} Đang là bản mới nhất rồi: \`v${to}\`` : `${Line} Already the newest version: \`v${to}\``
    if (state === 'skipped') return `${Line} ${vi ? `Chưa cập nhật được nên vẫn là \`v${to}\`:` : `Couldn't update, still \`v${to}\`:`}\n\`\`\`\n${Cut(why.replace(/```/g, ''), 600)}\n\`\`\``
    const shown = commits.slice(0, 5).map(c => `> ${Cut(c, 150)}`), more = commits.length - shown.length
    return `${Line} ${vi ? 'Đã cập nhật' : 'Updated'}: \`v${from}\` → \`v${to}\`\n${shown.join('\n')}${(more > 0) ? `\n> -# ${vi ? `và ${more} commit khác` : `and ${more} more commits`}` : ''}`
}

// Libraries that were missing (code pulled by hand), '' = none
function LibrariesText(vi, missing) {
    if (!missing) return ''
    const names = missing.names.map(name => `\`${name}\``).join(', ')
    if (!missing.why) return `\n${Line} ${vi ? 'Đã cài thư viện còn thiếu' : 'Installed the missing libraries'}: ${names}`
    return `\n${Line} ${vi ? 'Chưa cài được thư viện' : 'Couldn\'t install the libraries'} ${names}:\n\`\`\`\n${Cut(missing.why.replace(/```/g, ''), 400)}\n\`\`\``
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('restart')
        .setDescription('-NekoRin\'s Only- Update Seia from GitHub if there is a new version, then restart her')
        .setDescriptionLocalizations({ vi: '-NekoRin\'s Only- Cập nhật Seia từ GitHub nếu có bản mới, rồi khởi động lại' }),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral })

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        const Show = (color, title, desc) => interaction.editReply({ embeds: [SeiaEmbed(interaction, color).setTitle(`${Icon} • ${title}`).setDescription(desc)] })

        //Only the first 2 owners, like /exp-set
        if (!BotOwner.slice(0, 2).includes(interaction.user.id)) {
            return Show('Red', vi ? 'Không đủ quyền' : 'No permissions', `${Line} ${vi ? 'Sensei không có đủ quyền để dùng lệnh này...' : 'You do not have enough permissions to run this command...'}`)
        }
        if (!CanRestart()) return Show('Red', vi ? 'Chưa khởi động lại được' : 'Can\'t restart', `${Line} ${vi ? 'Em chỉ tự khởi động lại được khi được mở bằng `pm2` (có autorestart), `npm start` hoặc `node index.js`.' : 'I can only restart by myself when I was started with `pm2` (with autorestart), `npm start` or `node index.js`.'}`)
        if (busy) return Show('Yellow', vi ? 'Đang khởi động lại rồi' : 'Already restarting', `${Line} ${vi ? 'Em đang làm rồi, Sensei chờ em một chút nhé!' : 'I\'m on it, please wait a moment, Sensei!'}`)
        busy = true
        try {
            await Show('Yellow', vi ? 'Đang kiểm tra bản mới...' : 'Looking for a new version...', `${Line} ${vi ? 'Có bản mới thì em tải về rồi chạy thử trước khi khởi động lại.' : 'If there is one, I download it and try it before restarting.'}`)
            const result = await Update(), libraries = LibrariesText(vi, await InstallMissing())

            //The code on the disk must start: a broken one would leave Seia dead until someone gets to the phone
            const problem = await SelfCheck()
            if (problem) {
                Log.Error('/restart: the code on the disk doesn\'t start:', problem)
                const undone = await result.Undo?.().then(() => true).catch(err => void Log.Error('/restart: cannot go back:', err.message))
                return Show('Red', vi ? 'Em chưa khởi động lại' : 'I didn\'t restart', `${Line} ${(result.state === 'updated')
                    ? (vi ? `Bản mới \`v${result.to}\` bị lỗi nên không chạy được. Em vẫn đang chạy bản cũ${(undone) ? `, và đã trả code về \`v${result.from}\`` : ', nhưng code trên máy đang là bản lỗi, Sensei sửa giúp em trước khi tắt em nhé'}.` : `The new version \`v${result.to}\` is broken and can't start. I'm still running the old one${(undone) ? `, and the code is back to \`v${result.from}\`` : ', but the code on the disk is the broken one, please fix it before closing me'}.`)
                    : (vi ? 'Code trên máy đang bị lỗi, khởi động lại là em không dậy nổi đâu. Em vẫn đang chạy bình thường.' : 'The code on the disk is broken, I couldn\'t start again with it. I\'m still running normally.')}${libraries}\n\`\`\`\n${Cut(problem.replace(/```/g, ''), 900)}\n\`\`\``)
            }

            const text = UpdateText(vi, result) + libraries
            await Show('Yellow', vi ? 'Đang khởi động lại...' : 'Restarting...', `${text}\n${Line} ${vi ? 'Ván minigame đang chơi sẽ được chốt điểm. Em quay lại ngay thôi!' : 'Running minigames get their result now. I\'ll be right back!'}`)
            Log.Info(`/restart by ${interaction.user.username}: v${result.from} -> v${result.to} (${result.state})`)
            //The next process finishes this message (Events/clientReady/restarted.js)
            Save({ app: interaction.applicationId, token: interaction.token, user: interaction.user.id, at: Date.now(), vi, text })
            await interaction.client.Shutdown('/restart:', RESTART, 5000)
        } finally {
            busy = false
        }
    }
}
