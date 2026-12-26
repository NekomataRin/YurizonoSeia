// Dates typed by the owners: YYYYMMDD-HHMM like the commit messages (20261231-2359), always on Vietnam's clock (UTC+7)
// wherever the bot runs, or epoch time: seconds (10 digits), milliseconds (13 digits), or Discord's <t:1794329999:F>
const Offset = 7 * 60 * 60 * 1000

// Text -> milliseconds, anything else (31 February, 25:00...) = null
function ParseDate(text) {
    const str = String(text ?? '').trim().replace(/^<t:(\d+)(?::\w)?>$/, '$1')
    if (/^\d{10}$/.test(str)) return Number(str) * 1000
    if (/^\d{13}$/.test(str)) return Number(str)

    const typed = str.match(/^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/)
    if (!typed) return null
    const [year, month, day, hour, minute] = typed.slice(1).map(Number)
    const ms = Date.UTC(year, month - 1, day, hour, minute) - Offset
    //Date.UTC turns 31 February into 3 March: only a date that reads the same afterwards is a real one
    return (FormatDate(ms) === str) ? ms : null
}

// Milliseconds -> "20261231-2359"
function FormatDate(ms) {
    return new Date(ms + Offset).toISOString().slice(0, 16).replace(/-/g, '').replace('T', '-').replace(':', '')
}

module.exports = { ParseDate, FormatDate }
