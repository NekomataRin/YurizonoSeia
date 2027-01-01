const QM = require('../../Assets/QuickMath/config')
const { FormatAnswer } = require('./quick-math')

/*
The choices of a single player question (v2.4.0): the right answer + wrong ones that can't be told apart without solving it.
All numbers here are cents (hundredths), like Eqt.Cents.

They stand on a grid: 2 columns (the right number and a slip next to it: a real mistake like + instead of -, or a few units off) x 2 - 4 rows
(the same two, 10 / 20 / 100... away). The right one stands on a random place of that grid, so nothing about the numbers themselves (the one
in the middle, the smallest, the one closest to the others) gives it away, and knowing only its last digit still leaves one choice per row
*/
const Pick = (list) => list[Math.floor(Math.random() * list.length)]
const LIMIT = Math.round(QM.Limit * 100)

// "12 + (3.50 - 1) * (-4) / 2" -> tokens (numbers, their minus included, and + - * / ( ))
const Tokens = (text) => text.match(/\(-[\d.]+\)|[\d.]+|[-+*/()]/g).map(t => (/\d/.test(t)) ? Number(t.replace(/[()]/g, '')) : t)
// The value of tokens, null when it isn't a number. flat = from left to right, as if × ÷ didn't come first (a common mistake)
function Value(tokens, flat = false) {
    let at = 0
    const One = () => {
        const t = tokens[at++]
        if (t !== '(') return t
        const v = Sum()
        at++
        return v
    }
    const Do = (a, op, b) => (op === '+') ? a + b : (op === '-') ? a - b : (op === '*') ? a * b : a / b
    const Run = (Next, ops) => {
        let v = Next()
        while (ops.includes(tokens[at])) v = Do(v, tokens[at++], Next())
        return v
    }
    const Sum = () => (flat) ? Run(One, ['+', '-', '*', '/']) : Run(() => Run(One, ['*', '/']), ['+', '-'])
    const v = Sum()
    return (Number.isFinite(v)) ? v : null
}

// What comes out with one mistake: a + taken for a -, a lost minus, × ÷ done in the wrong order, one factor off by one, the sign turned around
function Mistakes(Eqt) {
    const t = Tokens(Eqt.Plain ?? Eqt.Text), found = [Value(t, true), -Value(t)]
    t.forEach((x, i) => {
        const With = (y) => found.push(Value([...t.slice(0, i), y, ...t.slice(i + 1)]))
        if (x === '+') With('-')
        else if (x === '-') With('+')
        else if (typeof x === 'number') {
            if (x < 0) With(-x)
            if (t[i + 1] === '*' || t[i - 1] === '*') for (const d of [1, -1]) With(x + d)
        }
    })
    return found.filter(v => v !== null).map(v => v * 100).filter(v => Math.abs(v - Math.round(v)) < 1e-6).map(v => Math.round(v))
}

// -> { list: `count` answers as text, right: place of the right one }
function Choices(Eqt, count = 4) {
    const right = Number(Eqt.Cents), whole = right % 100 === 0, unit = (whole) ? 100 : 1, rows = count / 2
    //Every choice looks like the answer: whole numbers with whole ones, decimals with decimals, nothing below 0 on Easy
    const Fits = (v) => Math.abs(v) <= LIMIT && (v % 100 === 0) === whole && !(Eqt.Profile.Positive && v < 0) && (v === right || !Eqt.Also?.(v))
    const Shuffled = (list) => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v)

    //Next to it: a mistake somebody could really make when there is one, else a few units off
    //Close (mod): only a few units off, never a mistake that may be far away
    const slips = Shuffled(((Eqt.Close) ? [1, 2, 3] : [1, 2, 3, 4, 6]).flatMap(n => [n * unit, -n * unit]))
    const beside = [...(!Eqt.Close && Math.random() < 0.6) ? Shuffled((Eqt.Slips ?? Mistakes(Eqt)).map(v => v - right)).filter(d => d % (10 * unit)) : [], ...slips]
    //The other rows: tens (tenths with decimals), hundreds only for big numbers, a few units where there's no room for more (Easy).
    //The rows are made first, then the right one takes one of them: in the middle and at the edge as often
    const size = Math.abs(right) / unit, steps = (Eqt.Close) ? ((size < 40) ? [4, 5] : (size < 100) ? [5, 10] : [10]) : [...(Eqt.Profile.Positive && size < 25) ? [5, 6, 7, 8] : [], 10, 10, 20, 20, 30, ...(size > 400) ? [100, 100, 200] : [], ...(size > 4000) ? [1000] : []]
    const Rows = (below) => {
        const at = [0]
        while (at.length < rows) at.push(at.at(-1) + Pick(steps) * unit)
        return at.map(n => n - at[below])
    }
    const places = Shuffled(Array.from({ length: rows }, (_, i) => i))
    for (const below of places) for (let n = 0; n < 10; n++) {
        const rise = Rows(below)
        for (const d of beside) {
            const all = rise.flatMap(r => [right + r, right + r + d])
            if (new Set(all).size === count && all.every(Fits)) return Answer(all)
        }
    }
    //Small answers of Easy have no room below them: numbers around it
    const near = Shuffled(Array.from({ length: 4 * count }, (_, i) => right + (i - 2 * count) * unit).filter(v => v !== right && Fits(v)))
    return Answer([right, ...near.slice(0, count - 1)])

    function Answer(all) {
        const list = Shuffled(all)
        return { list: list.map(v => FormatAnswer(BigInt(v))), right: list.indexOf(right) }
    }
}

/*
The mod Hint (v2.15.0, owner): a range the answer is in, that leaves half of the choices. Sorted, they are two halves, and it's told in which one
the right answer is: the numbers of the range only depend on that half, never on which of its choices is right, so nothing more is given away.
As round as they can be between the choices next to them. Only 2 choices (Fewer Answers on Easy) = the range holds both. -> [from, to] as text
*/
function RangeOf({ list, right }) {
    const all = list.map(v => Math.round(Number(v) * 100)), sorted = [...all].sort((a, b) => a - b), half = (all.length > 2) ? all.length / 2 : all.length
    const first = Math.floor(sorted.indexOf(all[right]) / half) * half, low = sorted[first], high = sorted[first + half - 1], room = Math.max(high - low, 500)
    //The roundest number from `a` to `b`
    const Round = (a, b) => {
        for (const step of [100000, 50000, 10000, 5000, 1000, 500, 100, 50, 10, 5]) if (Math.ceil(a / step) * step <= b) return Math.ceil(a / step) * step
        return a
    }
    const from = Round((sorted[first - 1] ?? low - room) + 1, low), to = -Round(-((sorted[first + half] ?? high + room) - 1), -high)
    return [from, to].map(v => FormatAnswer(BigInt(v || 0)))
}

module.exports = { RangeOf, Choices, Mistakes, Value, Tokens }
