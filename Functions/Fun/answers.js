/*
Answers typed in the chat during a /quick-math multiplayer game (v2.4.0), so none is lost on a slow connection:
- the channel is listened to during the whole game, not only from when Discord has confirmed that the question was posted: a quick answer
  can arrive before that
- time is up and nothing came in: Discord is asked once what was written meanwhile (the connection was gone for a moment)
Only Discord's times count: an answer belongs to a question when it was written after it
*/
const ASK_MS = 3000

// Filter(message) = looks like an answer of somebody who plays. Close() when the game is over
function Answers(channel, Filter) {
    const list = [], known = new Set()
    let wake = null, closed = false, skip = false
    const Add = (m) => {
        if (known.has(m.id)) return
        known.add(m.id)
        list.push(m)
        wake?.()
    }
    const collector = channel.createMessageCollector({ filter: Filter })
    collector.on('collect', Add)
    //Also when the channel is gone
    collector.on('end', () => {
        closed = true
        wake?.()
    })
    const Take = (after) => {
        while (list.length) {
            const m = list.shift()
            if (m.createdTimestamp >= after) return m
        }
        return null
    }
    const Missed = async (id, after, until) => {
        let timer
        const found = await Promise.race([
            channel.messages.fetch({ after: id, limit: 100, cache: false }).catch(() => null),
            new Promise(resolve => { timer = setTimeout(resolve, ASK_MS, null) })
        ])
        clearTimeout(timer)
        for (const m of [...(found?.values() ?? [])].sort((a, b) => a.createdTimestamp - b.createdTimestamp)) if (m.createdTimestamp >= after && m.createdTimestamp <= until && Filter(m)) Add(m)
    }
    return {
        /*
        The next answer written after `from` (the message of the question, or the answer before this one), null when there is none within `ms`.
        from = { id, createdTimestamp }, ms = how long to wait from now on, last = until when it may be written (Discord's time)
        */
        async Next(from, ms, last = from.createdTimestamp + ms) {
            const end = performance.now() + ms
            skip = false
            for (let asked = false; !closed && !skip;) {
                const m = Take(from.createdTimestamp)
                if (m) return m
                const left = end - performance.now()
                if (left > 0) {
                    await new Promise(resolve => {
                        const timer = setTimeout(resolve, left)
                        wake = () => {
                            clearTimeout(timer)
                            resolve()
                        }
                    })
                    wake = null
                } else if (asked) break
                else {
                    asked = true
                    await Missed(from.id, from.createdTimestamp, last)
                }
            }
            return null
        },
        // The running Next() gives up right now
        Skip() {
            skip = true
            wake?.()
        },
        Close() {
            closed = true
            collector.stop('over')
            wake?.()
        }
    }
}

module.exports = { Answers }
