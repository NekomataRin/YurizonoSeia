const fs = require('fs')
const path = require('path')
const Clock = require('./clock')

const BACKUP_DIR = path.join(__dirname, '..', 'backups')        // gitignored

// Saves data as backups/<Name>-<date>.json before something is deleted for good. Returns the file name.
// Throws when it can't be written: the caller must not delete anything then
function SaveBackup(Name, data) {
    const At = new Date(Clock.Now()).toISOString().replace(/[:.]/g, '-')
    fs.mkdirSync(BACKUP_DIR, { recursive: true })
    const file = `${Name}-${At}.json`
    fs.writeFileSync(path.join(BACKUP_DIR, file), JSON.stringify({ At, ...data }, null, 2))
    return file
}

module.exports = { SaveBackup }
