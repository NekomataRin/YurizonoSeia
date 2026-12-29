const path = require('path')
const { Collection, REST, Routes, InteractionContextType } = require('discord.js')
const getAllFiles = require('../Utils/getAllFiles')
const Log = require('../Utils/logger')

// MainOnly: true next to data = the command only exists on the main server (GUILD_ID), the others never see it (/omikuji...)
const WorksOn = (command, GuildID) => !command.MainOnly || GuildID === process.env.GUILD_ID

// Commands/<Category>/<name>.js -> { data, execute, autocomplete?, MainOnly? }
function LoadCommands(client) {
    client.commands = new Collection()

    for (const folder of getAllFiles(path.join(__dirname, '..', 'Commands'), true)) {
        for (const file of getAllFiles(folder).filter(file => file.endsWith('.js'))) {
            const command = require(file)
            if (!command?.data || typeof command.execute !== 'function') {
                Log.Warn(`Skipped ${path.basename(folder)}/${path.basename(file)}: missing "data" or "execute"`)
                continue
            }
            // Every command needs a server, so hide them in DMs
            command.data.setContexts?.(InteractionContextType.Guild)
            // Folder name = category shown by /help
            command.Category = path.basename(folder)
            client.commands.set(command.data.name, command)
        }
    }
    Log.Info(`Loaded ${client.commands.size} Commands`)
}

// Sends the command list to Discord: the MainOnly commands to the main server, the others to every server
async function RegisterCommands(client) {
    try {
        const [main, everywhere] = client.commands.partition(command => command.MainOnly)
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN)
        //The main server first: when it fails nothing else is sent and the old list stays. (contexts are only for global commands)
        const onMain = (process.env.GUILD_ID)
            ? await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: main.map(command => ({ ...command.data.toJSON(), contexts: undefined })) })
            : []
        const data = [...onMain, ...await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: everywhere.map(command => command.data.toJSON()) })]
        // Command IDs: /help shows clickable commands with them (</name:id>)
        for (const registered of data) {
            const command = client.commands.get(registered.name)
            if (command) command.Id = registered.id
        }
        Log.Info(`Successfully Registered ${data.length} Commands (${onMain.length} of them only on the main server)`)
    } catch (err) {
        Log.Error('Cannot register slash commands:', err)
    }
}

module.exports = { LoadCommands, RegisterCommands, WorksOn }
