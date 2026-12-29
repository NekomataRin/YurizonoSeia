const { EmbedBuilder, AttachmentBuilder } = require('discord.js')

const Texts = require('../../Assets/LevelUp/texts')
const { Stamps } = require('../../Assets/Achievements/stamps')
const { LevelTier } = require('../../Assets/RankCards/tiers')
const { ReqExp, FromTotal } = require('../../Utils/Ranking/lvlcalc')
const { StampImage } = require('../Images/stamp-book')
const { Footer } = require('../../Utils/embed')
const Log = require('../../Utils/logger')

// Realms of cultivation = the level stamps of /stamp-book, lowest first
const Realms = Stamps.filter(s => s.Group === 'level').sort((a, b) => a.Goal - b.Goal)
const Stages = { vi: ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đỉnh phong'], en: ['Early', 'Middle', 'Late', 'Peak'] }

// Where a level stands: { realm, next, stage 0 - 3 }. Peak = the last level before the next realm, the levels before it are shared by
// the 3 other stages. The last realm has none: every level is one more heaven
function RealmOf(level) {
    const i = Realms.findLastIndex(s => level >= s.Goal), realm = Realms[i], next = Realms[i + 1] ?? null
    if (!realm || !next) return { realm, next, stage: null }
    const at = level - realm.Goal, last = next.Goal - realm.Goal - 1
    return { realm, next, stage: (at >= last) ? 3 : Math.floor(at / last * 3) }
}
const RealmText = ({ realm, stage }, level, Lang) => `${realm[Lang][0]} · ${(stage === null) ? ((Lang === 'vi') ? `Tầng trời thứ ${Num(level - realm.Goal + 1)}` : `Heaven ${Num(level - realm.Goal + 1)}`) : Stages[Lang][stage]}`

const Pick = (list) => list[Math.floor(Math.random() * list.length)]
const Num = (n) => n.toLocaleString('en-US')
const MaxStamps = 3

/*
The messages of the level up channel (Events/messageCreate/msgexp.js), in Seia's words (Assets/LevelUp/texts.js):
her line, then the level, the realm of cultivation and how she judges it, new tier, new roles, new stamps, and the EXP left.
A level with a stamp of /stamp-book (1, 5, 10...) is a "breakthrough": its own line + the seal as the picture.
Roles = IDs of the roles just given, New = the level / global stamps just given, Hint = they never chose a language: how to do it
*/
const Base = (member, user, color, title) => new EmbedBuilder()
    .setColor(color)
    .setTitle(`<:seiaheh:1244128244664504392> **${title}**`)
    .setAuthor({ name: user.username, iconURL: (member || user).displayAvatarURL({ size: 512 }) })
    .setTimestamp()
    .setFooter(Footer())
const Say = (line, name, values = {}) => Object.entries({ name: `**${name}**`, ...values }).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), line)
const HintLine = '-# Đổi ngôn ngữ / Change the language: `/setup-language`'
const RoleLines = (Roles, vi) => Roles.map(id => `> **${vi ? 'Role mới' : 'New role'}:** <@&${id}>`)

async function LevelUpMessage({ member, user, total, oldLevel, Roles = [], New = [], vi, Hint = false }) {
    const Lang = (vi) ? 'vi' : 'en', { level, exp } = FromTotal(total), Tier = LevelTier(level), newTier = Tier !== LevelTier(oldLevel)
    const Realm = Stamps.findLast(s => s.Group === 'level' && s.Goal > oldLevel && s.Goal <= level)
    const Line = (Realm) ? Say(Pick(Texts[Lang].Realm), member ?? user, { realm: Realm[Lang][0], note: Realm.Note[Lang] })
        : Say(Pick((newTier) ? Texts[Lang].Tier : Texts[Lang].Normal), member ?? user, { tier: Tier.Name })

    //A breakthrough has the words of its stamp, the other levels get Seia's opinion
    const Now = RealmOf(level), Opinion = (Realm || !Now.realm) ? null : Say(Pick((Now.stage === 3) ? Texts[Lang].Peak : Texts[Lang].Rating[Now.realm.Goal]), '', { next: Now.next?.[Lang][0] ?? '' })
    const Given = [...New].sort((a, b) => b.Stars - a.Stars), more = Given.length - MaxStamps
    const Lines = [
        `> **Level:** \`${oldLevel}\` ▸ \`${level}\``,
        ...(Now.realm) ? [`> **${vi ? 'Cảnh giới' : 'Realm'}:** ${RealmText(Now, level, Lang)}`] : [],
        ...(Opinion) ? [`> **${vi ? 'Seia đánh giá' : 'Seia\'s opinion'}:** ${Opinion}`] : [],
        ...(newTier) ? [`> **${vi ? 'Tier mới' : 'New tier'}:** ${Tier.Name}`] : [],
        ...RoleLines(Roles, vi),
        ...Given.slice(0, MaxStamps).map(s => `> **${vi ? 'Ấn mới' : 'New stamp'}:** ${s[Lang][0]} ${'★'.repeat(s.Stars)}`),
        ...(more > 0) ? [vi ? `> ... và **${more}** ấn nữa trong \`/stamp-book\`` : `> ... and **${more}** more in \`/stamp-book\``] : [],
        `-# ${vi ? `Còn ${Num(ReqExp(level) - exp)} EXP nữa là tới level ${level + 1}` : `${Num(ReqExp(level) - exp)} EXP left to level ${level + 1}`}`,
        ...(Hint) ? [HintLine] : []
    ]
    const embed = Base(member, user, Tier.Colors[0], (Realm) ? (vi ? 'Đột Phá Cảnh Giới!' : 'Breakthrough!') : (vi ? 'Lên Level!' : 'Level Up!')).setDescription(`${Line}\n${Lines.join('\n')}`)

    const files = []
    if (Realm) try {
        const file = 'realm.png'
        files.push(new AttachmentBuilder(await StampImage(Realm), { name: file }))
        embed.setThumbnail(`attachment://${file}`)
    } catch (err) {
        Log.Error('Level up picture failed:', err)
    }
    return { content: `<@${user.id}>`, embeds: [embed], files }
}

// A role without a level up (total EXP reached, or one they should already have)
function NewRoleMessage({ member, user, Roles, vi, Hint = false }) {
    const embed = Base(member, user, 'Yellow', vi ? 'Role Mới!' : 'New Role!')
        .setDescription([Say(Pick(Texts[(vi) ? 'vi' : 'en'].Role), member ?? user), ...RoleLines(Roles, vi), ...(Hint) ? [HintLine] : []].join('\n'))
    return { content: `<@${user.id}>`, embeds: [embed] }
}

module.exports = { LevelUpMessage, NewRoleMessage, RealmOf }
