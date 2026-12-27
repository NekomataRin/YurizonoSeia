const { AttachmentBuilder } = require('discord.js')

const P = require('./panels')
const HowgayConfig = require('../../Assets/Howgay/config')
const SpecialCases = require('../../Assets/Howgay/special-cases')
const { SpecialDbKey } = require('../Fun/howgay')

/*
The /how-gay-stats pictures, in the same format as /omikuji-stats (Iochi Mari's /gacha-stats):
header (avatar / server icon, name, 2 small lines, 3 numbers, the results as one bar split by range),
then
- server and user, the same layout (owner's choice): one row per normal range (real rate / set rate), the luck of the 2 extreme
  ranges, then every special case as a row like the ranges
  (2 columns: a new case in special-cases.js is one more row, the picture grows by itself)
- user, [Details] button, 2 pictures one under the other (owner's choice), charts with one row per normal range (+ mean, min, max):
  the last 100 single / average checks; then all time: single / average checks + the special cases split the same way
*/
const W = 1486, M = 44, COL_GAP = 22
const TABLE_Y = 232, TABLE_W = 900, HEAD = 34, ROW = 44, ROW_GAP = 6
const Cases = HowgayConfig.NormalCases
const TABLE_H = HEAD + Cases.length * ROW + (Cases.length - 1) * ROW_GAP
const SCALE = 10000, VALUES = HowgayConfig.MaxValue * SCALE + 1        // every roll 0.0000% -> 101.0000% has the same chance
// A special case = every result cut to its key (72.7000% -> 72.7999%): 1,000 values
const SPECIAL_RATE = 1000 / VALUES * 100

// Ranges: [min, max) in % + set rate (chance of one roll). color = bars and frames, tint = texts (lighter, the first ones are nearly black)
const Ranges = Cases.map((c, i) => {
    const min = (i === 0) ? 0 : Cases[i - 1].Max
    const ticks = Math.min(Math.round(c.Max * SCALE), VALUES) - Math.round(min * SCALE)
    return { index: i, name: c.Name ?? `Type-${i}`, color: P.Bright(c.Color), tint: P.Bright(c.Color, 0.55), emoji: c.Emoji, min, top: Math.min(c.Max - 0.1, HowgayConfig.MaxValue), rate: ticks / VALUES * 100 }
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
    // The results as one bar, from the first range to the last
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

// A range's emoji (from Discord) + its name; returns the right edge
function drawRangeName(ctx, r, x, base, icons, size = 22, maxW = 118) {
    const icon = icons[r.index]
    if (icon) ctx.drawImage(icon, x, base - size + 1, size + 6, size + 6)
    return x + ((icon) ? size + 14 : 0) + P.text(ctx, r.name, x + ((icon) ? size + 14 : 0), base, { size, color: r.tint, maxW })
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
        P.number(ctx, `${RateText(total ? counts[i] / total * 100 : 0)}%`, right - 104, base, { size: 21, color: r.tint, align: 'right' })
    })
}

// ---------- user, details: 4 charts (Single / Average x last 100 / all time) ----------
const CHART_W = (W - M * 2 - COL_GAP) / 2, CHART_HEAD = 78, CHART_ROW = 38, CHART_ROW_GAP = 5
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

// Title (+ how many results) on the first line, mean / min / max on the second, then one row per range (row = height of one, its texts follow)
function drawChart(ctx, x, y, { title, count, color, chart }, icons, vi, row = CHART_ROW) {
    const k = Math.min(row / CHART_ROW, 1.2), size = Math.round(19 * k), bar = Math.round(12 * k)
    //Bigger names need more room before the range, the bar gives it
    const wide = (k > 1) ? 20 : 0
    P.text(ctx, title, x + 4, y + 28, { size: 24, color, maxW: CHART_W - 170, weight: 'italic 700' })
    P.text(ctx, count, x + CHART_W - 4, y + 28, { size: 19, color: P.GREY, align: 'right', maxW: 160 })
    const stats = (chart.mean === null)
        ? (vi ? 'Chưa có lần nào' : 'None yet')
        : `${vi ? 'Trung bình' : 'Average'} ${chart.mean.toFixed(2)}%   ·   Min ${Percent(chart.min)}   ·   Max ${Percent(chart.max)}`
    P.text(ctx, stats, x + 4, y + 60, { size: 18, color: (chart.mean === null) ? P.GREY : RangeOf(chart.mean).tint, maxW: CHART_W - 8, line: 3 })
    //Bars follow the biggest range of this chart (the shape shows better), the % is still the share of every result
    const top = Math.max(...chart.counts, 1)
    Ranges.forEach((r, i) => {
        const ry = y + CHART_HEAD + i * (row + CHART_ROW_GAP), mid = ry + row / 2, base = mid + Math.round(7 * k)
        P.panel(ctx, x, ry, CHART_W, row, null, 9)
        ctx.fillStyle = r.color
        ctx.fillRect(x, ry, 5, row - 9)
        drawRangeName(ctx, r, x + 14, base, icons, size, 98 + wide)
        P.number(ctx, `${r.min.toFixed(1)} - ${r.top.toFixed(1)}%`, x + 150 + wide, base, { size: Math.round(15 * k), color: P.GREY, maxW: 112 })
        P.bar(ctx, x + 272 + wide, mid - bar / 2, 230 - wide, bar, chart.counts[i] / top, r.color)
        P.number(ctx, P.Num(chart.counts[i]), x + 516, base, { size, maxW: 64 })
        P.number(ctx, `${RateText(chart.total ? chart.counts[i] / chart.total * 100 : 0)}%`, x + CHART_W - 16, base, { size, color: r.tint, align: 'right', maxW: 84 })
    })
}

// Right side: "how many checks for one" of the 2 extreme ranges, like the omikuji luck
function drawLuck(ctx, counts, total, icons, vi) {
    const x = M + TABLE_W + 22, w = W - M - x, gap = 18, h = (TABLE_H - gap) / 2
    ;[Ranges[0], Ranges[Ranges.length - 1]].forEach((r, i) => {
        const y = TABLE_Y + i * (h + gap), expected = 100 / r.rate, count = counts[r.index]
        const average = (count) ? total / count : null
        P.panel(ctx, x, y, w, h, r.color, 22)
        drawRangeName(ctx, r, x + 20, y + 40, icons, 24, 190)
        P.text(ctx, vi ? 'Trung bình' : 'Average', x + w - 26, y + 40, { size: 20, color: P.GREY, align: 'right' })
        const value = (average === null) ? '--' : (average < 100) ? average.toFixed(1) : P.Num(average)
        const vw = P.number(ctx, value, x + 20, y + 100, { size: 54, min: 30, color: r.tint, line: 6, maxW: 210 })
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
// Place of a case's row: top to bottom, then the second column (the order of special-cases.js)
function SpecialRow(i, rows, cw, y0, c) {
    const x = M + Math.floor(i / rows) * (cw + COL_GAP), y = y0 + HEAD + (i % rows) * (ROW + ROW_GAP), mid = y + ROW / 2, found = c.count > 0
    return { x, right: x + cw - 18, y, mid, base: mid + 8, found, color: (found) ? SPECIAL_COLOR : NEVER }
}
// Emoji + name + key of a case
function drawSpecialName(ctx, c, icon, x, base, found) {
    if (icon) {
        ctx.globalAlpha = (found) ? 1 : 0.35
        ctx.drawImage(icon, x + 18, base - 21, 28, 28)
        ctx.globalAlpha = 1
    }
    P.text(ctx, c.name, x + 56, base, { size: 21, min: 14, color: (found) ? '#ffffff' : P.GREY, maxW: 160 })
    P.number(ctx, `${c.key}%`, x + 226, base, { size: 19, color: (found) ? SPECIAL_COLOR : P.GREY, maxW: 66 })
}
function drawSpecialTable(ctx, y0, cases, total, icons, vi) {
    const cw = (W - M * 2 - COL_GAP) / 2, special = cases.reduce((n, c) => n + c.count, 0), rows = SpecialRowsOf(cases.length)
    for (let col = 0; col < 2; col++) {
        const x = M + col * (cw + COL_GAP), right = x + cw - 18
        P.text(ctx, vi ? 'Số lần ra' : 'Times', x + 300, y0 + 20, { size: 18, color: P.GREY, line: 3 })
        P.text(ctx, vi ? `Thực tế (gốc ${RateText(SPECIAL_RATE)}%)` : `Real rate (set ${RateText(SPECIAL_RATE)}%)`, right, y0 + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    }
    cases.forEach((c, i) => {
        const { x, right, y, mid, base, found, color } = SpecialRow(i, rows, cw, y0, c)
        P.panel(ctx, x, y, cw, ROW, null, 10)
        ctx.fillStyle = color
        ctx.fillRect(x, y, 5, ROW - 10)
        drawSpecialName(ctx, c, icons[i], x, base, found)
        P.bar(ctx, x + 300, mid - 7, 150, 14, (special) ? c.count / special : 0, color)
        P.number(ctx, P.Num(c.count), x + 464, base, { size: 21, color: (found) ? '#ffffff' : P.GREY, maxW: 80 })
        P.number(ctx, `${RateText(total ? c.count / total * 100 : 0)}%`, right, base, { size: 21, color: (found) ? SPECIAL_COLOR : P.GREY, align: 'right', maxW: 110 })
    })
    if (!cases.length) P.text(ctx, vi ? 'Chưa có case đặc biệt nào...' : 'No special cases yet...', M + 20, y0 + HEAD + ROW / 2 + 8, { size: 21, color: P.GREY })
}

// Details of a user: the same rows, how many times with a single check and with an average one instead of the bar
function drawSpecialKinds(ctx, y0, cases, icons, vi) {
    const cw = (W - M * 2 - COL_GAP) / 2, rows = SpecialRowsOf(cases.length), Cols = [[430, 'single', vi ? 'Check đơn' : 'Single'], [560, 'average', vi ? `TB (x${HowgayConfig.AvgRolls})` : `Avg (x${HowgayConfig.AvgRolls})`]]
    for (let col = 0; col < 2; col++) {
        const x = M + col * (cw + COL_GAP)
        for (const [at, , label] of Cols) P.text(ctx, label, x + at, y0 + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
        P.text(ctx, vi ? 'Tổng' : 'Total', x + cw - 18, y0 + 20, { size: 18, color: P.GREY, align: 'right', line: 3 })
    }
    cases.forEach((c, i) => {
        const { x, right, y, base, found, color } = SpecialRow(i, rows, cw, y0, c)
        P.panel(ctx, x, y, cw, ROW, null, 10)
        ctx.fillStyle = color
        ctx.fillRect(x, y, 5, ROW - 10)
        drawSpecialName(ctx, c, icons[i], x, base, found)
        for (const [at, kind] of Cols) P.number(ctx, P.Num(c[kind]), x + at, base, { size: 21, color: (c[kind]) ? '#ffffff' : P.GREY, align: 'right', maxW: 100 })
        P.number(ctx, P.Num(c.count), right, base, { size: 21, color: (found) ? SPECIAL_COLOR : P.GREY, align: 'right', maxW: 90 })
    })
}

// "SPECIAL CASES ------ 3 older ones: unknown". unknown = special results from before each user's cases were saved (v1.14.0)
function drawSpecialTitle(ctx, y, unknown, vi) {
    const note = (unknown) ? (vi ? `${P.Num(unknown)} lần cũ không rõ là case nào` : `${P.Num(unknown)} older one${(unknown === 1) ? '' : 's'}: case unknown`) : ''
    const nw = (note) ? P.text(ctx, note, W - M, y + 29, { size: 18, color: P.GREY, align: 'right', line: 3 }) + 20 : 0
    P.drawSection(ctx, y, vi ? 'CASE ĐẶC BIỆT' : 'SPECIAL CASES', P.GOLD, W - M - nw, M)
}
const SpecialHeight = (count) => 52 + HEAD + SpecialRowsOf(count) * ROW + (SpecialRowsOf(count) - 1) * ROW_GAP

const Icons = (list) => Promise.all(list.map(emoji => P.LoadCached(P.EmojiURL(emoji))))

// Every special case of special-cases.js (file order) with how many times it came out, for a server or for a user (single + average)
const Times = (map, key) => Number(map?.[SpecialDbKey(key)]) || 0
const Case = (key, c, count, kinds = {}) => ({ key, name: c.name, emoji: c.emoji, count, ...kinds })
const CasesOf = (special) => Object.entries(SpecialCases).map(([key, c]) => Case(key, c, Times(special, key)))
const UserCasesOf = (data) => Object.entries(SpecialCases).map(([key, c]) => {
    const single = Times(data.SingleSpecial, key), average = Times(data.AverageSpecial, key)
    return Case(key, c, single + average, { single, average })
})
const SumOf = (cases) => cases.reduce((n, c) => n + c.count, 0)

// Every result of a user per range: all time (both kinds), the recent ones when there is no all-time data yet
function UserCounts(data) {
    const Both = (a, b) => a.counts.map((n, i) => n + b.counts[i])
    const all = Both(AllTimeChart(data, 'Single'), AllTimeChart(data, 'Average'))
    return (all.some(n => n)) ? all : Both(RecentChart(data.Single), RecentChart(data.Average))
}
// Colour of a user's avatar frame: the range of their mean
const UserColor = (data) => {
    const mean = AllTimeChart(data, 'Single').mean ?? RecentChart(data.Single).mean
    return ((mean === null) ? Ranges[Ranges.length - 1] : RangeOf(mean)).color
}

// Pure renderers, [Details] of a user: data = HowgayUser document (Total, Special, last 100 Single / Average, all-time <Kind>Counts...)
// 1st picture = the last 100 checks of each kind, 2nd = all time + the special cases; left = single checks, right = average checks.
// Both have exactly the same width AND height: Discord on a computer limits the height of a picture, so the taller one of two
// was shown narrower than the other (fine on a phone). The rows of the 1st one take the room that is left
const ALLTIME_Y = 14, CASES_Y = ALLTIME_Y + CHART_H + 22
const DETAILS_H = CASES_Y + SpecialHeight(Object.keys(SpecialCases).length) + 22 + P.FOOTER_H
const RECENT_ROW = Math.floor((DETAILS_H - TABLE_Y - 22 - P.FOOTER_H - CHART_HEAD - (Cases.length - 1) * CHART_ROW_GAP) / Cases.length)

// The 2 charts of a picture, single checks on the left, average ones on the right
function drawPair(ctx, y, [single, average], { scope, color, Count }, icons, vi, row) {
    const Average = `${vi ? 'TRUNG BÌNH' : 'AVERAGE'} (x${HowgayConfig.AvgRolls})`
    ;[[vi ? 'CHECK ĐƠN' : 'SINGLE', single], [Average, average]].forEach(([kind, chart], i) =>
        drawChart(ctx, M + i * (CHART_W + COL_GAP), y, { title: `${kind}  ·  ${scope}`, count: Count(chart.total), color, chart }, icons, vi, row))
}

async function RenderUserRecent({ data, name, notes, avatar = null, vi = false }) {
    const counts = UserCounts(data)
    const { canvas, ctx } = await P.NewPicture(W, DETAILS_H)
    const icons = await Icons(Ranges.map(r => r.emoji))
    drawHeader(ctx, {
        name: P.PlainName(name), notes, avatar, counts, total: counts.reduce((a, b) => a + b, 0), color: UserColor(data),
        blocks: [
            [vi ? 'Lần check' : 'Checks', P.Num(data.Total || 0), 170],
            [vi ? 'Bình thường' : 'Normal', P.Num((data.Total || 0) - (data.Special || 0)), 200],
            [vi ? 'Đặc biệt' : 'Special', P.Num(data.Special || 0), 240]
        ]
    })
    drawPair(ctx, TABLE_Y, [RecentChart(data.Single), RecentChart(data.Average)], {
        scope: vi ? 'GẦN NHẤT' : 'RECENT', color: P.GOLD, Count: (n) => vi ? `${n} lần gần nhất` : `last ${n}`
    }, icons, vi, RECENT_ROW)
    P.drawFooter(ctx, W, DETAILS_H, vi ? 'Thống Kê Howgay' : 'Howgay Stats', vi, M)
    return P.Encode(canvas)
}

async function RenderUserAllTime({ data, vi = false }) {
    const cases = UserCasesOf(data)
    const { canvas, ctx } = await P.NewPicture(W, DETAILS_H)
    const [icons, caseIcons] = await Promise.all([Icons(Ranges.map(r => r.emoji)), Icons(cases.map(c => c.emoji))])
    drawPair(ctx, ALLTIME_Y, [AllTimeChart(data, 'Single'), AllTimeChart(data, 'Average')], {
        scope: vi ? 'TOÀN BỘ' : 'ALL TIME', color: P.SILVER, Count: (n) => vi ? `${P.Num(n)} lần` : `${P.Num(n)} checks`
    }, icons, vi)
    drawSpecialTitle(ctx, CASES_Y, Math.max((data.Special || 0) - SumOf(cases), 0), vi)
    drawSpecialKinds(ctx, CASES_Y + 52, cases, caseIcons, vi)
    P.drawFooter(ctx, W, DETAILS_H, vi ? 'Thống Kê Howgay' : 'Howgay Stats', vi, M)
    return P.Encode(canvas)
}

// The layout of a server and of a user. counts = results per range, cases = special cases,
// checks / special = the numbers of the header (a user can have more than the ones saved in detail)
async function RenderStats({ counts, cases, checks, special, name, notes, avatar, color, vi }) {
    const total = counts.reduce((a, b) => a + b, 0), found = cases.filter(c => c.count).length
    const CASES_Y = TABLE_Y + TABLE_H + 22, H = CASES_Y + SpecialHeight(cases.length) + 22 + P.FOOTER_H
    const { canvas, ctx } = await P.NewPicture(W, H)
    const [icons, caseIcons] = await Promise.all([Icons(Ranges.map(r => r.emoji)), Icons(cases.map(c => c.emoji))])
    drawHeader(ctx, {
        name: P.PlainName(name), notes, avatar, counts, total, color,
        blocks: [
            [vi ? 'Lần check' : 'Checks', P.Num(checks), 170],
            [vi ? 'Đặc biệt' : 'Special', P.Num(special), 200],
            [vi ? 'Đã tìm ra' : 'Found', `${found} / ${cases.length}`, 240]
        ]
    })
    //Checks from before the all-time numbers were saved are only in the total
    const saved = (total < checks) ? (vi ? ` (có lưu: ${P.Num(total)})` : ` (saved: ${P.Num(total)})`) : ''
    drawTable(ctx, counts, total, `${vi ? 'Số lần check' : 'Checks'}${saved}`, icons, vi)
    drawLuck(ctx, counts, total, icons, vi)

    drawSpecialTitle(ctx, CASES_Y, Math.max(special - SumOf(cases), 0), vi)
    drawSpecialTable(ctx, CASES_Y + 52, cases, total, caseIcons, vi)

    P.drawFooter(ctx, W, H, vi ? 'Thống Kê Howgay' : 'Howgay Stats', vi, M)
    return P.Encode(canvas)
}

// Pure renderers. server: data = HowgayGuild document (Normal, Special); user: data = HowgayUser document
function MostCommon(counts, vi) {
    const total = counts.reduce((a, b) => a + b, 0), most = Ranges[counts.indexOf(Math.max(...counts))]
    return `${vi ? 'Ra nhiều nhất' : 'Most common'}: ${(total) ? `${most.name} (${(counts[most.index] / total * 100).toFixed(1)}%)` : '--'}`
}
function RenderServerStats({ data, name, players = 0, avatar = null, vi = false }) {
    const counts = Ranges.map((_, i) => Number(data.Normal?.[i]) || 0), cases = CasesOf(data.Special)
    return RenderStats({
        counts, cases, checks: counts.reduce((a, b) => a + b, 0), special: SumOf(cases), name, avatar, vi, color: Ranges[Ranges.length - 1].color,
        notes: [`${vi ? 'Người được check' : 'Checked users'}: ${P.Num(players)}`, MostCommon(counts, vi)]
    })
}
function RenderUserStats({ data, name, guildName = '', avatar = null, vi = false }) {
    const counts = UserCounts(data)
    return RenderStats({
        counts, cases: UserCasesOf(data), checks: data.Total || 0, special: data.Special || 0, name, avatar, vi, color: UserColor(data),
        notes: [`Server: ${guildName}`, MostCommon(counts, vi)]
    })
}

// Picture -> [attachment, image reference]. One name for both: Discord refuses the whole message when they differ
const Attach = (buffer, file) => [new AttachmentBuilder(buffer, { name: file }), `attachment://${file}`]

// -> [attachment, image reference]. user: data = HowgayUser + guildName; server: data = HowgayGuild + players
async function HowgayStatsImage({ data, name, avatarUrl, guildName = null, players = null, vi = false }) {
    const avatar = await P.LoadImage(avatarUrl)
    return Attach(await ((players !== null)
        ? RenderServerStats({ data, name, players, avatar, vi })
        : RenderUserStats({ data, name, guildName, avatar, vi })), 'how-gay-stats.jpg')
}

// The 2 pictures of a user's [Details] -> [[attachment, image reference], [attachment, image reference]]
async function HowgayDetailsImages({ data, name, avatarUrl, guildName = null, vi = false }) {
    const notes = [`Server: ${guildName}`, vi ? `Gần nhất = ${HowgayConfig.KeepRecent} lần cuối của mỗi loại` : `Recent = the last ${HowgayConfig.KeepRecent} of each kind`]
    const [recent, allTime] = await Promise.all([
        P.LoadImage(avatarUrl).then(avatar => RenderUserRecent({ data, name, notes, avatar, vi })),
        RenderUserAllTime({ data, vi })
    ])
    return [Attach(recent, 'how-gay-recent.jpg'), Attach(allTime, 'how-gay-all-time.jpg')]
}

module.exports = { HowgayStatsImage, HowgayDetailsImages, RenderUserStats, RenderUserRecent, RenderUserAllTime, RenderServerStats, Ranges }
