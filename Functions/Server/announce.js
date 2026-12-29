const Announced = require('../../Database/Server/announced')
const { Changelogs, Versions } = require('../../Assets/Changelog')
const { BuildMessages } = require('./changelog')
const Config = require('../../Utils/config')
const Log = require('../../Utils/logger')
const { version: Current } = require('../../package.json')
const wait = require('node:timers/promises').setTimeout

/*
A new version announces itself in every announcement channel (Config.Channels.Announcements), same rules as Iochi Mari:
- big and minor versions (X.0.0, X.Y.0). A fix (Z > 0) only with `Announce: true` in its changelog file; it's still in /changelog
- right at the first start of that version (owner's choice), usually after /restart. The database is migrated before the login already
- every channel remembers the last changelog posted in it. All later ones count, so 2.1.0 is still announced when Seia goes from
  2.0.0 straight to 2.1.1. Only the newest one is posted; a channel that never got one gets the newest too
- remembered once Discord accepted the post, so it's never posted twice. A channel that failed is tried again after 10 minutes,
  then at the next start
- an older version started again (Undo of /restart) changes nothing
*/
const RETRY = 10 * 60 * 1000, TRIES = 3

const Newer = (a, b) => a.localeCompare(b, undefined, { numeric: true }) > 0
const Announces = (version) => /^\d+\.\d+\.0$/.test(version) || Changelogs[version].Announce === true
// The version to post in a channel whose last post was `posted` (null = none yet), or null (Versions = newest first)
const NewsSince = (posted, current = Current) => Versions.find(v => Newer(v, posted ?? '0') && !Newer(v, current) && Announces(v)) ?? null

// Channels that miss the newest changelog: [{ id, news }]
async function Waiting() {
    const posted = new Map((await Announced.find().lean()).map(a => [a.Channel, a.Posted]))
    return Object.values(Config.Channels.Announcements).map(id => ({ id, news: NewsSince(posted.get(id)) })).filter(c => c.news)
}

// Always the Vietnamese text. sent = channels that already have it (the database failed right after): only remembered then, not
// posted again. The nonce does the same for one post: discord.js sends it again when Discord's answer got lost. A different one
// per channel, else Discord could take the second channel's post for the first one
async function Post(client, { id, news }, sent) {
    const [first, ...rest] = BuildMessages(Changelogs[news]), channel = await client.channels.fetch(id)
    if (!sent.has(id)) await channel.send({ ...first, nonce: `${news}-${id.slice(-12)}`.slice(0, 25), enforceNonce: true })
    const again = sent.has(id)
    sent.add(id)
    if (!again) for (const message of rest) await channel.send(message).catch(err => Log.Error(`Changelog v${news}: a part is missing in ${id}:`, err))
    await Announced.updateOne({ Channel: id }, { $set: { Posted: news } }, { upsert: true })
    Log.Info(`Changelog v${news} announced in #${channel.name ?? id}`)
}

// Runs in the background. clientReady can come again after a reconnect: only once per start
let started = false
async function StartAnnouncer(client) {
    if (started) return
    started = true
    const sent = new Set()
    let waiting = await Waiting()
    for (let i = 1; waiting.length && i <= TRIES; i++) {
        if (i > 1) await wait(RETRY, null, { ref: false })
        const failed = []
        for (const target of waiting) {
            try {
                await Post(client, target, sent)
            } catch (err) {
                failed.push(target)
                if (i < TRIES) Log.Warn(`Changelog v${target.news} not announced in ${target.id} yet:`, err.message)
                else Log.Error(`Changelog v${target.news} not announced in ${target.id}, next try at the next start:`, err)
            }
        }
        waiting = failed
    }
}

module.exports = { StartAnnouncer, NewsSince }
