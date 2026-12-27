const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { ParseDate, FormatDate } = require('../../Utils/date')
const { FormatDuration } = require('../../Utils/duration')
const Clock = require('../../Utils/clock')
const { Exp } = require('../../Utils/Ranking/guilds')
const { RequireOwner } = require('../../Functions/Moderation/mod')
const { GetEvent, EventState, SetEvent } = require('../../Functions/Ranking/exp-event')

const { Min, Max } = Exp.EventMultiplier
// EXP of a message. The rates are [min, max): max itself is never given
const Range = (multiplier = 1) => `${Exp.Normal.Exp[0] * multiplier} - ${(Exp.Normal.Exp[1] - 1) * multiplier}`
const Time = (ms) => `<t:${Math.floor(ms / 1000)}:F> (<t:${Math.floor(ms / 1000)}:R>)`

module.exports = {
    data: new SlashCommandBuilder()
        .setName('exp-event')
        .setDescription('-Owner Only- Set the EXP event (every server): dates and multiplier, or see the current one')
        .setDescriptionLocalizations({ vi: '-Owner Only- Đặt event EXP (mọi server): ngày giờ, hệ số nhân, hoặc xem event hiện tại' })
        .addStringOption(option =>
            option.setName('end')
                .setDescription('When it ends: 20261231-2359 (UTC+7) or epoch, "off" = stop now - Default: just look')
                .setDescriptionLocalizations({ vi: 'Lúc kết thúc: 20261231-2359 (giờ VN) hoặc epoch, "off" = dừng ngay - Mặc định: chỉ xem' })
                .setMaxLength(30)
                .setRequired(false))
        .addStringOption(option =>
            option.setName('start')
                .setDescription('When it starts, same format - Default: now, or the start of the current event')
                .setDescriptionLocalizations({ vi: 'Lúc bắt đầu, cùng cách ghi - Mặc định: ngay bây giờ, hoặc giữ của event hiện tại' })
                .setMaxLength(30)
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('multiplier')
                .setDescription(`EXP of every message x this (${Min} - ${Max}) - Default: ${Min}, or the one of the current event`)
                .setDescriptionLocalizations({ vi: `EXP mỗi tin nhắn nhân lên mấy lần (${Min} - ${Max}) - Mặc định: ${Min}, hoặc giữ của event hiện tại` })
                .setMinValue(Min)
                .setMaxValue(Max)
                .setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')
        if (!await RequireOwner(interaction, LangKey, vi ? 'Event EXP là việc của chủ bot, Sensei cứ chờ event rồi chat thôi nha!' : 'EXP events are up to the bot owners, just wait for one and chat, Sensei!')) return

        const Refuse = (text) => interaction.editReply({
            embeds: [SeiaEmbed(interaction, 'Red')
                .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Chưa đặt được event EXP' : 'The EXP event was not set'}`)
                .setDescription(`<:seiaehem:1244128370669650060> • ${text}`)]
        })
        const Show = (Title) => {
            const { Start, End, Multiplier } = GetEvent(), Running = (EventState() === 'running')
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, (Running) ? 'Green' : 'Yellow')
                    .setTitle(`<:seiaheh:1244128244664504392> • ${Title}`)
                    .setDescription([
                        (Running) ? (vi ? `**Đang diễn ra: x${Multiplier} EXP** ở mọi server có EXP` : `**Running: x${Multiplier} EXP** on every server that gives EXP`) : (vi ? `**Sắp diễn ra: x${Multiplier} EXP** ở mọi server có EXP` : `**Coming soon: x${Multiplier} EXP** on every server that gives EXP`),
                        `> **${vi ? 'Bắt đầu' : 'Start'}:** ${Time(Start)}`,
                        `> **${vi ? 'Kết thúc' : 'End'}:** ${Time(End)}`,
                        `> **${vi ? 'Kéo dài' : 'Length'}:** ${FormatDuration(End - Start, LangKey)}`,
                        `> **${vi ? 'EXP mỗi tin nhắn' : 'EXP per message'}:** ${Range(Multiplier)} (${vi ? 'bình thường' : 'normally'} ${Range()})`
                    ].join('\n'))]
            })
        }

        const now = Clock.Now(), State = EventState()
        const TypedEnd = interaction.options.getString('end')?.trim(), TypedStart = interaction.options.getString('start')?.trim()
        const TypedMultiplier = interaction.options.getInteger('multiplier')

        //Nothing typed: just look
        if (!TypedEnd && !TypedStart && !TypedMultiplier) {
            if (State !== 'none') return Show(vi ? 'Event EXP hiện tại' : 'Current EXP event')
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Grey')
                    .setTitle(`<:SeiaSip:1244890166116618340> • ${vi ? 'Không có event EXP nào' : 'No EXP event'}`)
                    .setDescription(vi ? `Đặt event mới bằng \`end\`, ví dụ \`end:${FormatDate(now + 7 * 86400000)}\` = 7 ngày kể từ bây giờ, thêm \`multiplier\` để nhân ${Min} tới ${Max} lần EXP.` : `Start one with \`end\`, e.g. \`end:${FormatDate(now + 7 * 86400000)}\` = 7 days from now, + \`multiplier\` for ${Min} to ${Max} times the EXP.`)]
            })
        }

        //Stop it (or drop the one that hasn't started)
        if (TypedEnd?.toLowerCase() === 'off') {
            if (State === 'none') return Refuse(vi ? 'Đang không có event nào để dừng cả.' : 'There is no event to stop.')
            await SetEvent(Math.min(GetEvent().Start, now), now, GetEvent().Multiplier, interaction.user.id)
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Grey')
                    .setTitle(`<:SeiaSip:1244890166116618340> • ${vi ? 'Đã dừng event EXP' : 'EXP event stopped'}`)
                    .setDescription(vi ? `EXP về lại mức bình thường: ${Range()} mỗi tin nhắn.` : `EXP is back to normal: ${Range()} per message.`)]
            })
        }

        for (const typed of [TypedEnd, TypedStart]) {
            if (!typed || ParseDate(typed) !== null) continue
            return Refuse(vi
                ? `Em không hiểu ngày \`${Cut(typed, 30)}\`...\n> Ghi năm tháng ngày-giờ phút theo giờ VN, bây giờ là \`${FormatDate(now)}\`\n> Hoặc epoch, bây giờ là \`${Math.floor(now / 1000)}\``
                : `I can't read the date \`${Cut(typed, 30)}\`...\n> Write year month day-hour minute (UTC+7), now is \`${FormatDate(now)}\`\n> Or epoch time, now is \`${Math.floor(now / 1000)}\``)
        }
        if (!TypedEnd && State === 'none') return Refuse(vi ? 'Event mới thì cần cả lúc kết thúc (`end`) nữa.' : 'A new event needs its `end` too.')

        const End = (TypedEnd) ? ParseDate(TypedEnd) : GetEvent().End
        const Start = (TypedStart) ? ParseDate(TypedStart) : (State === 'none') ? now : GetEvent().Start
        if (End <= now) return Refuse(vi ? `Lúc kết thúc đã qua rồi: ${Time(End)}` : `That end is already over: ${Time(End)}`)
        if (End <= Start) return Refuse(vi ? `Event kết thúc trước khi bắt đầu mất rồi:\n> **Bắt đầu:** ${Time(Start)}\n> **Kết thúc:** ${Time(End)}` : `It would end before it starts:\n> **Start:** ${Time(Start)}\n> **End:** ${Time(End)}`)

        const Multiplier = TypedMultiplier ?? ((State === 'none') ? Min : GetEvent().Multiplier)
        await SetEvent(Start, End, Multiplier, interaction.user.id)
        await Show((State === 'none') ? (vi ? 'Đã đặt event EXP' : 'EXP event set') : (vi ? 'Đã đổi event EXP' : 'EXP event changed'))
    }
}
