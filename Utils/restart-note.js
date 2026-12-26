const fs = require('fs')
const path = require('path')

// What /restart leaves for the next process ({ app, token, user, at, vi, text }): backups/ is gitignored, the file lives a few seconds
const FILE = path.join(__dirname, '..', 'backups', 'restart.json')

function Save(note) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.writeFileSync(FILE, JSON.stringify(note), { mode: 0o600 })
}

// Read once, then gone. null = this start doesn't come from /restart
function Take() {
    try {
        const note = JSON.parse(fs.readFileSync(FILE, 'utf8'))
        fs.unlinkSync(FILE)
        return note
    } catch {
        return null
    }
}

module.exports = { Save, Take }
