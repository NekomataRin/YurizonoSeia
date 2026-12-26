const { execFile } = require('node:child_process')
const fs = require('fs')
const path = require('path')
const Run = require('node:util').promisify(execFile)

const Log = require('../../Utils/logger')
const { SaveBackup } = require('../../Utils/backup')

const SEIA = path.join(__dirname, '..', '..')
const LOCK = 'package-lock.json'

const VersionOf = (Root) => JSON.parse(fs.readFileSync(path.join(Root, 'package.json'), 'utf8')).version
// What a program said when it failed: its "fatal: ..." / "error: ..." lines (with the files listed under them), else the last ones
function Why(err) {
    if (err.killed) return 'timeout'
    const lines = String(err.stderr || err.message).split('\n').map(l => l.trimEnd()).filter(Boolean)
    const said = lines.filter(l => /^(fatal|error|npm error|npm ERR!)|^\t/.test(l))
    return ((said.length) ? said.slice(0, 4) : lines.slice(-3)).join('\n')
}

// Libraries of a package-lock.json, without the bot's own version (that one changes in every release)
function Libraries(Root) {
    const lock = JSON.parse(fs.readFileSync(path.join(Root, LOCK), 'utf8'))
    delete lock.version
    delete lock.packages?.['']?.version
    return JSON.stringify(lock)
}

const NpmInstall = (Root) => Run('npm', ['install', '--no-audit', '--no-fund'], { cwd: Root, timeout: 10 * 60 * 1000, shell: process.platform === 'win32', maxBuffer: 1e7 })

/*
Gets the new version of the branch from GitHub (git), only as a fast-forward: nothing local is ever overwritten or merged.
-> { state, from, to, commits, why }
- 'latest': nothing new, 'updated': new code on the disk (+ its libraries when they changed), commits = their titles, newest first
- 'skipped': couldn't be done (offline, local changes or commits in the way...), why = the reason, the code didn't change
Undo() (only when updated) goes back to the version before
*/
async function Update(Root = SEIA, Install = NpmInstall) {
    const Git = async (...args) => (await Run('git', args, { cwd: Root, timeout: 90 * 1000, maxBuffer: 1e7, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } })).stdout.trim()
    const from = VersionOf(Root), Skipped = (why) => ({ state: 'skipped', from, to: from, commits: [], why })
    let Undo = null
    try {
        const branch = await Git('rev-parse', '--abbrev-ref', 'HEAD'), remote = `origin/${branch}`
        if (branch === 'HEAD') return Skipped('git: not on a branch')
        await Git('fetch', 'origin', branch)
        const [ahead, behind] = (await Git('rev-list', '--left-right', '--count', `HEAD...${remote}`)).split(/\s+/).map(Number)
        if (!behind) return { state: 'latest', from, to: from, commits: [] }
        if (ahead) return Skipped(`git: ${ahead} local commit(s) that aren't on GitHub`)

        const commits = (await Git('log', '--format=%s', `HEAD..${remote}`)).split('\n'), libraries = Libraries(Root)
        //npm install often rewrites the lock file by itself, and every release changes it: that change would block every update
        if ((await Git('diff', '--name-only', 'HEAD')).split('\n').includes(LOCK)) {
            const file = SaveBackup('package-lock', { Text: fs.readFileSync(path.join(Root, LOCK), 'utf8') })
            await Git('checkout', 'HEAD', '--', LOCK)
            Log.Info(`Update: local changes of ${LOCK} put aside in backups/${file}`)
        }
        const before = await Git('rev-parse', 'HEAD')
        await Git('merge', '--ff-only', remote)
        // --keep: refuses instead of losing anything local
        Undo = () => Git('reset', '--keep', before)
        if (Libraries(Root) !== libraries) {
            try {
                await Install(Root)
            } catch (err) {
                Log.Error('Update: npm install failed:', err)
                await Undo()
                return Skipped(`npm install: ${Why(err)}`)
            }
        }
        return { state: 'updated', from, to: VersionOf(Root), commits, Undo }
    } catch (err) {
        Log.Error('Update failed:', err.message)
        //The new code is already there but something after it failed (a broken lock file...): 'skipped' means the code didn't change
        await Undo?.().catch(e => Log.Error('Update: cannot go back:', e.message))
        return Skipped((err.code === 'ENOENT') ? 'git isn\'t installed' : Why(err))
    }
}

/*
Libraries of package.json that aren't installed in the version of the lock file (the code was pulled by hand, npm install forgotten or
stopped halfway): npm install. -> null = nothing was missing, else { names, why } (why = null when it worked)
*/
async function InstallMissing(Root = SEIA, Install = NpmInstall) {
    const Json = (...file) => JSON.parse(fs.readFileSync(path.join(Root, ...file), 'utf8'))
    const { packages } = Json(LOCK)
    const names = Object.keys(Json('package.json').dependencies ?? {}).filter(name => {
        const want = packages[`node_modules/${name}`]?.version
        try {
            return want && Json('node_modules', name, 'package.json').version !== want
        } catch {
            return true
        }
    })
    if (!names.length) return null
    try {
        await Install(Root)
        return { names, why: null }
    } catch (err) {
        Log.Error('npm install failed:', err)
        return { names, why: Why(err) }
    }
}

// Does the code on the disk start? (Handlers/self-check.js in its own process) -> null = yes, else the error
async function SelfCheck(Root = SEIA) {
    try {
        await Run(process.execPath, [path.join(Root, 'Handlers', 'self-check.js')], { cwd: Root, timeout: 2 * 60 * 1000, maxBuffer: 1e7 })
        return null
    } catch (err) {
        if (err.killed) return 'timeout'
        //The file and the error itself, not the whole stack
        const lines = String(err.stderr || err.message).split('\n').map(l => l.trim()).filter(Boolean), at = lines.findIndex(l => /^\w*Error\b/.test(l))
        if (at < 0) return lines.slice(-3).join('\n')
        const file = (/^Require stack/.test(lines[at + 1])) ? lines[at + 2] : lines.find(l => /\.js:\d+$/.test(l))
        return [file, lines[at]].filter(Boolean).join('\n').replaceAll(Root + path.sep, '')
    }
}

module.exports = { Update, InstallMissing, SelfCheck }
