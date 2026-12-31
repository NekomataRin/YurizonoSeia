const { CreateEqt, FormatAnswer, FormatCents, FromCents, ANS } = require('./quick-math')
const { Value, Tokens } = require('./quick-math-choices')

/*
The equations of single player /quick-math with its mods (Assets/QuickMath/mods.js). -> CreateEqt() +
- Text = what the player sees, Solved = the whole thing with its answer, Plain = without "Ans" (for the wrong answers)
- Close = wrong answers right next to the right one, Slips = mistakes (cents), Also(cents) = this one would be right as well (all three for Choices())
*/

// One number of the equation is looked for, the result is given. -> null when none of them has only one answer
function FindX(Eqt) {
    const numbers = [...Eqt.Text.matchAll(/\(-[\d.]+\)|[\d.]+/g)].map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0])
    for (const [, number] of numbers) {
        const found = Without(Eqt, number), unit = (found.Cents % 100n === 0n) ? 100 : 1, x = Number(found.Cents)
        //x * 0, or x / 15: its neighbours give the same (rounded) result
        if (![unit, -unit, 2 * unit, -2 * unit].some(d => found.Also(x + d))) return found
    }
    return null
}
function Without(Eqt, { index, 0: number }) {
    const cents = Math.round(Number(number.replace(/[()]/g, '')) * 100), result = Number(Eqt.Cents)
    const Put = (x) => Eqt.Text.slice(0, index) + x + Eqt.Text.slice(index + number.length)
    //The result with another number at the place of x (cents). null: it can't be calculated (÷ 0)
    const With = (x) => { const v = Value(Tokens(Put(FormatCents(x)).replace(ANS, Eqt.Start))); return (v === null) ? null : v * 100 }
    const without = With(0) ?? 0
    return {
        ...Eqt, Text: `${Put('x')} = ${Eqt.Answer}`, Cents: BigInt(cents), Answer: FormatAnswer(BigInt(cents)),
        //The sign turned around, or the other numbers taken to the wrong side
        Slips: [-cents, result + without, without - result].map(Math.round),
        //Results are shown with 2 decimals: whatever is rounded to the same is right as well (x * 0 = 0 too). ÷ 0 could be ruled out at once: not a choice either
        Also: (x) => { const v = With(x); return v === null || Math.abs(v - result) < 0.51 }
    }
}

// ans = the last answer (cents, BigInt), null = there is none yet
function NextEqt(level, Difficulty, mods, ans = null) {
    const chain = mods.includes('chain') && ans !== null, Start = (chain) ? FormatCents(ans) : null
    const New = () => {
        const Eqt = CreateEqt(level, Difficulty, (chain) ? FromCents(ans) : null), Plain = (chain) ? Eqt.Text.replace(ANS, Start) : Eqt.Text
        return { ...Eqt, Start, Plain, Solved: `${Plain} = ${Eqt.Answer}`, Close: mods.includes('close') }
    }
    if (!mods.includes('find')) return New()
    //Hardly ever more than 2 tries
    for (let i = 0; i < 100; i++) {
        const Eqt = FindX(New())
        if (Eqt) return Eqt
    }
    return New()
}

module.exports = { NextEqt }
