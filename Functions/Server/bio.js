const { version } = require('../../package.json')
const Log = require('../../Utils/logger')

// "1.9.1" in a text, not a piece of something longer (1.2.3.4)
const Pattern = /(?<![\d.])\d{1,3}\.\d{1,3}\.\d{1,3}(?!\.?\d)/g
const Major = (v) => Number(v.split('.')[0])
const Newest = (list) => [...list].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0]

/*
The same bio with the current version in it, nothing else changes. null = no version of Seia found.
Several versions in the bio: only the newest one that can be Seia's is hers ("discord.js 14.27.0" and "since v1.4.0" stay)
*/
function WithVersion(bio, current = version) {
    const old = Newest((bio.match(Pattern) ?? []).filter(v => Major(v) <= Major(current)))
    return (old) ? bio.replace(Pattern, v => (v === old) ? current : v) : null
}

// The bot's "About Me" is the description of the application. The owner writes it on the Developer Portal, Seia only keeps
// the version in it up to date. Nothing is sent when it's already right
async function UpdateBio(client) {
    const app = await client.application.fetch()
    const bio = app.description ?? '', next = WithVersion(bio)
    if (next === null) return Log.Warn(`Bio: no version (like v${version}) found in it, left as it is`)
    if (next === bio) return
    await app.edit({ description: next })
    Log.Info(`Bio: version updated to v${version}`)
}

module.exports = { UpdateBio, WithVersion }
