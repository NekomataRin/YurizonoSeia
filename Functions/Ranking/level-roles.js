const { Guilds } = require('../../Utils/Ranking/guilds')
const { LevelRoleColor } = require('../../Assets/RankCards/tiers')
const { SaveBackup } = require('../../Utils/backup')
const BotRole = require('../../Database/Server/bot-roles')
const Log = require('../../Utils/logger')

/*
Level roles of a server (Utils/Ranking/guilds.js RankRoles.Levels), on every start (v2.0.0):
- a milestone without a role ID: the role is found by the ID saved the first time, else by its name, else Seia makes it (no
  permissions) and puts it right above the milestone before it. Its ID is filled into the settings, the rest of the ranking uses it from there
- name and colour (osu! tier) of every level role are set once, and again only when guilds.js changes. How the roles looked before goes
  to backups/ first: no backup = nothing is changed
*/
const Key = (Level) => `level-${Level}`
const LookOf = (m, levels) => ({ name: m.Name, color: LevelRoleColor(m.Level, levels) })
const HexOf = (role) => `#${(role.colors?.primaryColor ?? role.color ?? 0).toString(16).padStart(6, '0')}`

const Save = (GuildID, Level, set) => BotRole.updateOne({ GuildID, Name: Key(Level) }, { $set: set }, { upsert: true })

// Moves `role` right above `below`. Only this role is sent, Discord shifts the others (see owner-role.js).
// The roles in between are counted afterwards: a role that shares its position with others can land one place off
async function PlaceAbove(guild, role, below) {
    const Between = () => guild.roles.cache.filter(r => r.id !== role.id && r.comparePositionTo(below) > 0 && role.comparePositionTo(r) > 0).size
    const Right = () => role.comparePositionTo(below) > 0 && Between() === 0
    for (let i = 0; i < 3 && !Right(); i++) await guild.roles.setPositions([{ role: role.id, position: below.rawPosition + ((i === 1) ? 0 : 1) }])
    return Right()
}

// Milestones without an ID -> the role, made when it doesn't exist
async function FindOrMake(guild, m, levels, Saved) {
    const found = guild.roles.cache.get(Saved?.RoleID) ?? guild.roles.cache.find(r => r.name === m.Name)
    if (found) return { role: found, made: false }
    const { name, color } = LookOf(m, levels)
    const role = await guild.roles.create({ name, colors: { primaryColor: color }, permissions: [], hoist: false, mentionable: false, reason: 'Level role made by Seia' })
    return { role, made: true }
}

// -> { made, placed, changed } (numbers of roles)
async function SetupLevelRoles(guild) {
    const Milestones = [...(Guilds[guild.id]?.RankRoles?.Levels ?? [])].sort((a, b) => a.Level - b.Level), Done = { made: 0, placed: 0, changed: 0 }
    if (!Milestones.length) return Done
    const levels = Milestones.map(m => m.Level)
    //No database = no way to know what was done before: roles that have an ID go on working, the rest waits for the next start
    const Saved = new Map((await BotRole.find({ GuildID: guild.id, Name: { $in: levels.map(Key) } }).lean()).map(doc => [doc.Name, doc]))

    //1. Every milestone gets its role, from the lowest to the highest
    let below = null
    for (const m of Milestones) {
        if (!m.Role) {
            const saved = Saved.get(Key(m.Level)), { role, made } = await FindOrMake(guild, m, levels, saved), look = LookOf(m, levels)
            m.Role = role.id
            const now = (made) ? { RoleID: role.id, Placed: false, Look: `${look.name} ${look.color}` } : { RoleID: role.id }
            Saved.set(Key(m.Level), { ...saved, ...now })
            await Save(guild.id, m.Level, now)
            if (made) Done.made++
            //Moved once: right after it was made, or on a later start when that failed. A role somebody moved by hand stays there
            if (below && Saved.get(Key(m.Level)).Placed === false) {
                const ok = await PlaceAbove(guild, role, below).catch(err => {
                    Log.Warn(`Level role ${m.Name}: cannot move it (${err.message}), trying again on the next start`)
                    return false
                })
                if (ok) {
                    Done.placed++
                    await Save(guild.id, m.Level, { Placed: true })
                }
            }
        }
        //A role that was deleted on Discord is skipped (ranking-check.js warns about it)
        below = guild.roles.cache.get(m.Role) ?? below
    }

    //2. Name + colour, only where guilds.js says something new
    const Change = Milestones.map(m => ({ m, role: guild.roles.cache.get(m.Role), look: LookOf(m, levels) }))
        .filter(({ m, role, look }) => role && m.Name && Saved.get(Key(m.Level))?.Look !== `${look.name} ${look.color}`)
    if (Change.length) {
        const file = SaveBackup(`level-roles-${guild.id}`, { Guild: guild.name, Roles: Change.map(({ m, role }) => ({ Level: m.Level, RoleID: role.id, Name: role.name, Color: HexOf(role) })) })
        Log.Info(`Level roles (${guild.name}): new names + colours for ${Change.length} role(s), the old ones are in backups/${file}`)
        for (const { m, role, look } of Change) {
            try {
                if (role.name !== look.name || HexOf(role) !== look.color) await role.edit({ name: look.name, colors: { primaryColor: look.color }, reason: 'Level roles of Seia v2.0.0' })
                await Save(guild.id, m.Level, { RoleID: role.id, Look: `${look.name} ${look.color}` })
                Done.changed++
            } catch (err) {
                Log.Warn(`Level role ${look.name}: cannot change it (${err.message}), trying again on the next start`)
            }
        }
    }
    if (Done.made || Done.changed) Log.Info(`Level roles (${guild.name}): ${Done.made} made (${Done.placed} in place), ${Done.changed} changed`)
    return Done
}

module.exports = { SetupLevelRoles, PlaceAbove }
