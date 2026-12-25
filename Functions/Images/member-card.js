const { AttachmentBuilder } = require('discord.js')

const Clock = require('../../Utils/clock')
const { FindCard } = require('../../Assets/RankCards')
const P = require('./panels')

/*
The welcome / welcome back / goodbye picture, in the format of the other pictures of this folder:
the member (avatar, name) on a panel with a rank card behind it, then a row with the server's icon, name and member count.
card = key of a rank card (owner's choice: Hoshino v1 for goodbye). The avatar covers the left third of the panel, so pick
cards with the face in the middle or on the right (not seia-2, nagisa-2).
*/
const W = 1200, M = 44, GAP = 12, MAIN_H = 330, ROW_H = 112
const H = M + MAIN_H + GAP + ROW_H + 12 + P.FOOTER_H
const Kinds = {
    Welcome: { title: 'WELCOME TO THE SERVER', footer: 'Welcome', count: 'Member no.', color: '#cae1ff', card: 'hifumi' },
    WelcomeBack: { title: 'WELCOME BACK TO THE SERVER', footer: 'Welcome Back', count: 'Member no.', color: '#ffe08a', card: 'noa' },
    Goodbye: { title: 'GOODBYE', footer: 'Goodbye', count: 'Remaining', color: '#ffc2a1', card: 'hoshino' }
}
const Day = (time) => P.DateTime(new Date(time)).split(' | ')[0]

// Renderer without Discord. avatar / icon = loaded images or null, lines = small lines under the name, note = line under the server name
async function RenderMemberCard({ kind, name, lines = [], avatar = null, server, note = '', count, icon = null }) {
    const K = Kinds[kind], { canvas, ctx } = await P.NewPicture(W, H), w = W - M * 2

    P.panel(ctx, M, M, w, MAIN_H, K.color, 30, await P.LoadImage(FindCard(K.card).Background))
    const s = 230, ax = M + 40, ay = M + (MAIN_H - s) / 2, tx = ax + s + 40, tw = M + w - 40 - tx
    P.drawAvatar(ctx, ax, ay, s, avatar, name, K.color)
    P.text(ctx, K.title, tx, M + 100, { size: 34, min: 22, color: K.color, weight: 'italic 700', maxW: tw, line: 5 })
    P.text(ctx, P.PlainName(name), tx, M + 176, { size: 64, min: 30, maxW: tw, line: 7 })
    lines.forEach((line, i) => P.text(ctx, line, tx, M + 224 + i * 36, { size: 25, color: '#d3d5e6', maxW: tw }))

    const y = M + MAIN_H + GAP, mid = y + ROW_H / 2, is = ROW_H - 24, nx = M + 24 + is + 22
    P.panel(ctx, M, y, w, ROW_H, null, 22)
    P.drawAvatar(ctx, M + 24, y + 12, is, icon, server, K.color)
    P.text(ctx, P.PlainName(server), nx, mid - 6, { size: 32, min: 18, line: 5, maxW: M + w - 300 - nx })
    P.text(ctx, note, nx, mid + 30, { size: 21, color: P.GREY, maxW: M + w - 300 - nx })
    P.text(ctx, K.count, M + w - 28, mid - 18, { size: 20, color: P.GREY, align: 'right' })
    P.number(ctx, P.Num(count), M + w - 28, mid + 32, { size: 48, min: 24, color: K.color, align: 'right', maxW: 240, line: 6 })

    P.drawFooter(ctx, W, H, K.footer, false, M)
    return P.Encode(canvas)
}

// -> [attachment, image reference]. kind = 'Welcome' | 'WelcomeBack' | 'Goodbye'
async function MemberCard(kind, member, user) {
    const guild = member.guild, name = P.NameOf(member, user, user.id)
    const [avatar, icon] = await Promise.all([
        P.LoadImage((member.partial ? user : member).displayAvatarURL({ extension: 'png', forceStatic: true, size: 256 })),
        P.LoadImage(guild.iconURL({ extension: 'png', forceStatic: true, size: 128 }))
    ])
    const buffer = await RenderMemberCard({
        kind, name, avatar, icon, server: guild.name, count: guild.memberCount,
        lines: [`@${P.PlainName(user.username)}`, `Account created on ${Day(user.createdTimestamp)}`],
        note: (kind === 'Goodbye')
            ? ((member.joinedTimestamp) ? `Was here since ${Day(member.joinedTimestamp)}` : 'Left the server')
            : `Joined on ${Day(member.joinedTimestamp ?? Clock.Now())}`
    })
    const file = `${kind.toLowerCase()}.jpg`
    return [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]
}

module.exports = { MemberCard, RenderMemberCard, Kinds }
