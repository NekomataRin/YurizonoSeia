const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const HowgayConfig = require('../../Assets/Howgay/config')
const SpecialCases = require('../../Assets/Howgay/special-cases')
const { SpecialDbKey } = require('../Fun/howgay')

/*
The /how-gay-stats picture of a user or a server, in the same format as /omikuji-stats (Iochi Mari's /gacha-stats):
header (avatar / server icon, name, 2 small lines, 3 numbers, the results as one bar split by range),
then
- user: 4 charts, one row per normal range each: single / average checks x the last 100 / all time (+ mean, min, max)
- server: one row per normal range (real rate / set rate), the luck of the 2 extreme ranges (Giga Chad / Gay),
  then every special case as a row like the ranges
  (2 columns: a new case in special-cases.js is one more row, the picture grows by itself)
*/
const W = 1486, M = 44, COL_GAP = 22
const TABLE_Y = 232, TABLE_W = 900, HEAD = 34, ROW = 44, ROW_GAP = 6
const Cases = HowgayConfig.NormalCases
const TABLE_H = HEAD + Cases.length * ROW + (Cases.length - 1) * ROW_GAP
const SCALE = 10000, VALUES = HowgayConfig.MaxValue * SCALE + 1        // every roll 0.0000% -> 101.0000% has the same chance
// A special case = every result cut to its key (72.7000% -> 72.7999%): 1,000 values
const SPECIAL_RATE = 1000 / VALUES * 100

// Ranges: [min, max) in % + set rate (chance of one roll)
const Ranges = Cases.map((c, i) => {
    const min = (i === 0) ? 0 : Cases[i - 1].Max
    const ticks = Math.min(Math.round(c.Max * SCALE), VALUES) - Math.round(min * SCALE)
    return { index: i, name: `Type-${i}`, color: P.Bright(c.Color), emoji: c.Emoji, min, top: Math.min(c.Max - 0.1, HowgayConfig.MaxValue), rate: ticks / VALUES * 100 }
})
// Range of a result (same rule as Functions/Fun/howgay.js Evaluate)
const RangeOf = (value) => {
    const i = Cases.findIndex(c => value < c.Max)
    return Ranges[(i === -1) ? Cases.length - 1 : i]
}
const RateText = (p) => (p >= 1 || p === 0) ? p.toFixed(1) : String(+p.toPrecision(2))
const Percent = (v) => `${v.toFixed(4)}%`

function drawHeader(ctx, { name, notes, avatar, color, blocks, counts, total }) {
    const s = 124, ax = M, ay = 36, nx = ax + s + 24
    P.drawAvatar(ctx, ax, ay, s, avatar, name, color)
    let bx = W - M - blocks.reduce((n, b) => n + b[2], 0) - 28
    P.text(ctx, name, nx, ay + 46, { size: 42, min: 24, line: 6, maxW: bx - nx - 24 })
    notes.forEach((note, i) => P.text(ctx, note, nx, ay + 84 + i * 31, { size: 21, color: P.GREY, maxW: bx - nx - 24 }))
    for (const [label, value, bw, tint] of blocks) {
        P.panel(ctx, bx, ay + 8, bw, 108)
        P.text(ctx, label, bx + bw / 2, ay + 44, { size: 20, color: P.GREY, align: 'center', maxW: bw - 20 })
        P.number(ctx, value, bx + bw / 2, ay + 91, { size: 36, min: 20, color: tint ?? P.GOLD, align: 'center', maxW: bw - 28, line: 5 })
        bx += bw + 14
    }
    // The results as one bar, from Type-0 to Type-7
    const y = ay + s + 22, w = W - M * 2
    ctx.fillStyle = P.PANEL
    ctx.fillRect(M, y, w, 16)
    let x = M
    Ranges.forEach((r, i) => {
        const part = (total) ? w * counts[i] / total : 0
        ctx.fillStyle = r.color
        ctx.fillRect(x, y, part, 16)
        x += part
    })
}

// A range's emoji (from Discord) + "Type-N"; returns the right edge
function drawRangeName(ctx, r, x, base, icons, size = 22) {
    const icon = icons[r.index]
    if (icon) ctx.drawImage(icon, x, base - size + 1, size + 6, size + 6)
    return x + ((icon) ? size + 14 : 0) + P.text(ctx, r.name, x + ((icon) ? size + 14 : 0), base, { size, color: r.color, maxW: 110 })
}

// One row per range: count (bar = share of every result), real rate next to the set one
function drawTable(ctx, counts, total, header, icons, vi) {
    const x = M, bx = x + 330, bw = 220, right = x + TABLE_W - 18
    P.text(ctx, header, bx, TABLE_Y + 20, { size: 18, color: P.GREY, line: 3, maxW: 330 })
    P.text(ctx, vi ? 'Thực tế / tỉ lệ gốc' : 'Real rate / set rate', right, TABLE_Y + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    Ranges.forEach((r, i) => {
        const y = TABLE_Y + HEAD + i * (ROW + ROW_GAP), mid = y + ROW / 2, base = mid + 8
        P.panel(ctx, x, y, TABLE_W, ROW, null, 10)
        ctx.fillStyle = r.color
        ctx.fillRect(x, y, 5, ROW - 10)
        drawRangeName(ctx, r, x + 18, base, icons)
        P.number(ctx, `${r.min.toFixed(1)} - ${r.top.toFixed(1)}%`, x + 178, base, { size: 17, color: P.GREY, maxW: 140 })
        P.bar(ctx, bx, mid - 7, bw, 14, (total) ? counts[i] / total : 0, r.color)
        P.number(ctx, P.Num(counts[i]), bx + bw + 14, base, { size: 21, maxW: 100 })
        P.number(ctx, `/ ${RateText(r.rate)}%`, right, base, { size: 19, color: P.GREY, align: 'right' })
        P.number(ctx, `${RateText(total ? counts[i] / total * 100 : 0)}%`, right - 104, base, { size: 21, color: r.color, align: 'right' })
    })
}

// ---------- user: 4 charts (Single / Average x last 100 / all time) ----------
const CHART_W = (W - M * 2 - COL_GAP) / 2, CHART_GAP = 26, CHART_HEAD = 78, CHART_ROW = 38, CHART_ROW_GAP = 5
const CHART_H = CHART_HEAD + Cases.length * CHART_ROW + (Cases.length - 1) * CHART_ROW_GAP

// A chart's numbers: { counts (per range), total, mean, min, max } (mean / min / max null when there is nothing)
function RecentChart(values = []) {
    const counts = Ranges.map(() => 0)
    values.forEach(v => counts[RangeOf(v).index]++)
    return {
        counts, total: values.length,
        mean: (values.length) ? values.reduce((a, b) => a + b, 0) / values.length : null,
        min: (values.length) ? Math.min(...values) : null, max: (values.length) ? Math.max(...values) : null
    }
}
function AllTimeChart(data, Kind) {
    const counts = Ranges.map((_, i) => Number(data[`${Kind}Counts`]?.[i]) || 0), total = counts.reduce((a, b) => a + b, 0)
    return {
        counts, total,
        mean: (total) ? (Number(data[`${Kind}SumTicks`]) || 0) / SCALE / total : null,
        min: (total) ? data[`${Kind}Min`] ?? null : null, max: (total) ? data[`${Kind}Max`] ?? null : null
    }
}

// Title (+ how many results) on the first line, mean / min / max on the second, then one row per range
function drawChart(ctx, x, y, { title, count, color, chart }, icons, vi) {
    P.text(ctx, title, x + 4, y + 28, { size: 24, color, maxW: CHART_W - 170, weight: 'italic 700' })
    P.text(ctx, count, x + CHART_W - 4, y + 28, { size: 19, color: P.GREY, align: 'right', maxW: 160 })
    const stats = (chart.mean === null)
        ? (vi ? 'Chưa có lần nào' : 'None yet')
        : `${vi ? 'Trung bình' : 'Average'} ${chart.mean.toFixed(2)}%   ·   Min ${Percent(chart.min)}   ·   Max ${Percent(chart.max)}`
    P.text(ctx, stats, x + 4, y + 60, { size: 18, color: (chart.mean === null) ? P.GREY : RangeOf(chart.mean).color, maxW: CHART_W - 8, line: 3 })
    //Bars follow the biggest range of this chart (the shape shows better), the % is still the share of every result
    const top = Math.max(...chart.counts, 1)
    Ranges.forEach((r, i) => {
        const ry = y + CHART_HEAD + i * (CHART_ROW + CHART_ROW_GAP), mid = ry + CHART_ROW / 2, base = mid + 7
        P.panel(ctx, x, ry, CHART_W, CHART_ROW, null, 9)
        ctx.fillStyle = r.color
        ctx.fillRect(x, ry, 5, CHART_ROW - 9)
        drawRangeName(ctx, r, x + 14, base, icons, 19)
        P.number(ctx, `${r.min.toFixed(1)} - ${r.top.toFixed(1)}%`, x + 150, base, { size: 15, color: P.GREY, maxW: 112 })
        P.bar(ctx, x + 272, mid - 6, 230, 12, chart.counts[i] / top, r.color)
        P.number(ctx, P.Num(chart.counts[i]), x + 516, base, { size: 19, maxW: 64 })
        P.number(ctx, `${RateText(chart.total ? chart.counts[i] / chart.total * 100 : 0)}%`, x + CHART_W - 16, base, { size: 19, color: r.color, align: 'right', maxW: 84 })
    })
}

// Right side, server: "how many checks for one" of the 2 extreme ranges (Giga Chad, Gay), like the omikuji luck
function drawLuck(ctx, counts, total, icons, vi) {
    const x = M + TABLE_W + 22, w = W - M - x, gap = 18, h = (TABLE_H - gap) / 2
    ;[Ranges[0], Ranges[Ranges.length - 1]].forEach((r, i) => {
        const y = TABLE_Y + i * (h + gap), expected = 100 / r.rate, count = counts[r.index]
        const average = (count) ? total / count : null
        P.panel(ctx, x, y, w, h, r.color, 22)
        drawRangeName(ctx, r, x + 20, y + 40, icons, 24)
        P.text(ctx, vi ? 'Trung bình' : 'Average', x + w - 26, y + 40, { size: 20, color: P.GREY, align: 'right' })
        const value = (average === null) ? '--' : (average < 100) ? average.toFixed(1) : P.Num(average)
        const vw = P.number(ctx, value, x + 20, y + 100, { size: 54, min: 30, color: r.color, line: 6, maxW: 210 })
        P.text(ctx, vi ? `lần check cho một ${r.name}` : `checks for one ${r.name}`, x + 20 + vw + 14, y + 98, { size: 22, maxW: w - vw - 54 })

        const mx = x + 20, mw = w - 40, my = y + 124
        ctx.fillStyle = P.TRACK
        ctx.fillRect(mx, my, mw, 10)
        if (average !== null) {
            const px = mx + mw * Math.min(average / expected / 2, 1)
            ctx.fillStyle = r.color
            ctx.fillRect(mx, my, px - mx, 10)
            ctx.fillStyle = '#ffffff'
            ctx.fillRect(mx + mw / 2 - 1.5, my - 4, 3, 18)
            ctx.fillStyle = r.color
            P.polygon(ctx, [[px, my - 7], [px + 12, my + 5], [px, my + 17], [px - 12, my + 5]])
            ctx.fill()
            ctx.strokeStyle = '#0b0c10'
            ctx.lineWidth = 3
            ctx.stroke()
        } else {
            ctx.fillStyle = '#ffffff'
            ctx.fillRect(mx + mw / 2 - 1.5, my - 4, 3, 18)
        }
        P.text(ctx, `${vi ? 'Kỳ vọng' : 'Expected'} ${P.Num(expected)}`, x + 20, y + 172, { size: 18, color: P.GREY, line: 3 })
        const got = (count)
            ? (vi ? `Đã ra ${P.Num(count)} lần` : `Got ${P.Num(count)} time${(count === 1) ? '' : 's'}`)
            : (vi ? `Chưa có sau ${P.Num(total)} lần` : `None yet after ${P.Num(total)}`)
        P.text(ctx, got, x + w - 20, y + 172, { size: 18, color: P.GREY, align: 'right', line: 3, maxW: w - 190 })
    })
}

// Special cases, 2 columns of rows like the ranges: emoji + name, key, share of the special results, times, real rate.
// The set rate is the same for every case, so it is written once in the header. Never came out = grey
const SPECIAL_COLOR = P.GOLD, NEVER = '#4a4d5e'
const SpecialRowsOf = (count) => Math.ceil(Math.max(count, 1) / 2)
function drawSpecialTable(ctx, y0, cases, total, icons, vi) {
    const cw = (W - M * 2 - COL_GAP) / 2, special = cases.reduce((n, c) => n + c.count, 0), rows = SpecialRowsOf(cases.length)
    for (let col = 0; col < 2; col++) {
        const x = M + col * (cw + COL_GAP), right = x + cw - 18
        P.text(ctx, vi ? 'Số lần ra' : 'Times', x + 300, y0 + 20, { size: 18, color: P.GREY, line: 3 })
        P.text(ctx, vi ? `Thực tế (gốc ${RateText(SPECIAL_RATE)}%)` : `Real rate (set ${RateText(SPECIAL_RATE)}%)`, right, y0 + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    }
    cases.forEach((c, i) => {
        // Top to bottom, then the second column: the order of special-cases.js
        const col = Math.floor(i / rows), x = M + col * (cw + COL_GAP), right = x + cw - 18
        const y = y0 + HEAD + (i % rows) * (ROW + ROW_GAP), mid = y + ROW / 2, base = mid + 8, found = c.count > 0
        const color = (found) ? SPECIAL_COLOR : NEVER
        P.panel(ctx, x, y, cw, ROW, null, 10)
        ctx.fillStyle = color
        ctx.fillRect(x, y, 5, ROW - 10)
        if (icons[i]) {
            ctx.globalAlpha = (found) ? 1 : 0.35
            ctx.drawImage(icons[i], x + 18, base - 21, 28, 28)
            ctx.globalAlpha = 1
        }
        P.text(ctx, c.name, x + 56, base, { size: 21, min: 14, color: (found) ? '#ffffff' : P.GREY, maxW: 160 })
        P.number(ctx, `${c.key}%`, x + 226, base, { size: 19, color: (found) ? SPECIAL_COLOR : P.GREY, maxW: 66 })
        P.bar(ctx, x + 300, mid - 7, 150, 14, (special) ? c.count / special : 0, color)
        P.number(ctx, P.Num(c.count), x + 464, base, { size: 21, color: (found) ? '#ffffff' : P.GREY, maxW: 80 })
        P.number(ctx, `${RateText(total ? c.count / total * 100 : 0)}%`, right, base, { size: 21, color: (found) ? SPECIAL_COLOR : P.GREY, align: 'right', maxW: 110 })
    })
    if (!cases.length) P.text(ctx, vi ? 'Chưa có case đặc biệt nào...' : 'No special cases yet...', M + 20, y0 + HEAD + ROW / 2 + 8, { size: 21, color: P.GREY })
}

const Icons = (list) => Promise.all(list.map(emoji => P.LoadCached(P.EmojiURL(emoji))))

// Pure renderer, user: data = HowgayUser document (Total, Special, last 100 Single / Average, all-time <Kind>Counts...)
// 4 charts: top = the last 100 of each kind, bottom = all time; left = single checks, right = average checks
async function RenderUserStats({ data, name, notes, avatar = null, vi = false }) {
    const CHARTS_Y = TABLE_Y, H = CHARTS_Y + CHART_H * 2 + CHART_GAP + 22 + P.FOOTER_H
    const Average = vi ? `TRUNG BÌNH (x${HowgayConfig.AvgRolls})` : `AVERAGE (x${HowgayConfig.AvgRolls})`, Single = vi ? 'CHECK ĐƠN' : 'SINGLE'
    const charts = [
        { kind: Single, scope: vi ? 'GẦN NHẤT' : 'RECENT', color: P.GOLD, chart: RecentChart(data.Single), recent: true },
        { kind: Average, scope: vi ? 'GẦN NHẤT' : 'RECENT', color: P.GOLD, chart: RecentChart(data.Average), recent: true },
        { kind: Single, scope: vi ? 'TOÀN BỘ' : 'ALL TIME', color: P.SILVER, chart: AllTimeChart(data, 'Single') },
        { kind: Average, scope: vi ? 'TOÀN BỘ' : 'ALL TIME', color: P.SILVER, chart: AllTimeChart(data, 'Average') }
    ]
    // Header bar + avatar colour: every all-time result (both kinds), the recent ones when there is no all-time data yet
    const Both = (a, b) => a.chart.counts.map((n, i) => n + b.chart.counts[i])
    let all = Both(charts[2], charts[3]), allTotal = all.reduce((a, b) => a + b, 0)
    if (!allTotal) {
        all = Both(charts[0], charts[1])
        allTotal = all.reduce((a, b) => a + b, 0)
    }
    const mean = charts[2].chart.mean ?? charts[0].chart.mean
    const { canvas, ctx } = await P.NewPicture(W, H)
    const icons = await Icons(Ranges.map(r => r.emoji))
    drawHeader(ctx, {
        name: P.PlainName(name), notes, avatar, counts: all, total: allTotal,
        color: (mean === null) ? Ranges[Ranges.length - 1].color : RangeOf(mean).color,
        blocks: [
            [vi ? 'Lần check' : 'Checks', P.Num(data.Total || 0), 170],
            [vi ? 'Bình thường' : 'Normal', P.Num((data.Total || 0) - (data.Special || 0)), 200],
            [vi ? 'Đặc biệt' : 'Special', P.Num(data.Special || 0), 240]
        ]
    })
    charts.forEach((c, i) => {
        const count = (c.recent)
            ? (vi ? `${c.chart.total} lần gần nhất` : `last ${c.chart.total}`)
            : (vi ? `${P.Num(c.chart.total)} lần` : `${P.Num(c.chart.total)} checks`)
        drawChart(ctx, M + (i % 2) * (CHART_W + COL_GAP), CHARTS_Y + Math.floor(i / 2) * (CHART_H + CHART_GAP), { title: `${c.kind}  ·  ${c.scope}`, count, color: c.color, chart: c.chart }, icons, vi)
    })
    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Howgay' : 'Howgay Stats', vi, M)
    return P.Encode(canvas)
}

// Every special case of special-cases.js (file order) with how many times it came out on the server
const CasesOf = (special = {}) => Object.entries(SpecialCases).map(([key, c]) => ({
    key, name: c.name, emoji: c.emoji, count: special[SpecialDbKey(key)] || 0
}))

// Pure renderer, server: data = HowgayGuild document (Normal, Special)
async function RenderServerStats({ data, name, notes, avatar = null, vi = false }) {
    const counts = Ranges.map((_, i) => data.Normal?.[i] || 0), total = counts.reduce((a, b) => a + b, 0)
    const cases = CasesOf(data.Special), found = cases.filter(c => c.count).length, special = cases.reduce((n, c) => n + c.count, 0)
    const rows = SpecialRowsOf(cases.length), CASES_Y = TABLE_Y + TABLE_H + 22
    const H = CASES_Y + 52 + HEAD + rows * ROW + (rows - 1) * ROW_GAP + 22 + P.FOOTER_H
    const { canvas, ctx } = await P.NewPicture(W, H)
    const [icons, caseIcons] = await Promise.all([Icons(Ranges.map(r => r.emoji)), Icons(cases.map(c => c.emoji))])
    drawHeader(ctx, {
        name: P.PlainName(name), notes, avatar, counts, total, color: Ranges[Ranges.length - 1].color,
        blocks: [
            [vi ? 'Lần check' : 'Checks', P.Num(total), 170],
            [vi ? 'Đặc biệt' : 'Special', P.Num(special), 200],
            [vi ? 'Đã tìm ra' : 'Found', `${found} / ${cases.length}`, 240]
        ]
    })
    drawTable(ctx, counts, total, vi ? 'Số lần check' : 'Checks', icons, vi)
    drawLuck(ctx, counts, total, icons, vi)

    P.drawSection(ctx, CASES_Y, vi ? 'CASE ĐẶC BIỆT' : 'SPECIAL CASES', P.GOLD, W - M, M)
    drawSpecialTable(ctx, CASES_Y + 52, cases, total, caseIcons, vi)

    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Howgay' : 'Howgay Stats', vi, M)
    return P.Encode(canvas)
}

// -> [attachment, image reference]. user: data = HowgayUser + guildName; server: data = HowgayGuild + players
async function HowgayStatsImage({ data, name, avatarUrl, guildName = null, players = null, vi = false }) {
    const avatar = await P.LoadImage(avatarUrl)
    let buffer
    if (players === null) {
        buffer = await RenderUserStats({ data, name, avatar, vi, notes: [`Server: ${guildName}`, vi ? `Gần nhất = ${HowgayConfig.KeepRecent} lần cuối của mỗi loại` : `Recent = the last ${HowgayConfig.KeepRecent} of each kind`] })
    } else {
        const counts = Ranges.map((_, i) => data.Normal?.[i] || 0), total = counts.reduce((a, b) => a + b, 0)
        const most = Ranges[counts.indexOf(Math.max(...counts))]
        buffer = await RenderServerStats({
            data, name, avatar, vi,
            notes: [`${vi ? 'Người được check' : 'Checked users'}: ${P.Num(players)}`, `${vi ? 'Ra nhiều nhất' : 'Most common'}: ${most.name} (${(total ? counts[most.index] / total * 100 : 0).toFixed(1)}%)`]
        })
    }
    return [new AttachmentBuilder(buffer, { name: 'howgay-stats.jpg' }), 'attachment://how-gay-stats.jpg']
}

module.exports = { HowgayStatsImage, RenderUserStats, RenderServerStats, Ranges }
