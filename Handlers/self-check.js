/*
Loads everything the bot loads at startup, without Discord or the database. Exit 1 + the error when something is broken
(syntax, a missing file or library, wrong case in a require, an invalid command).
/restart runs it on the new code before Seia stops: a broken version never takes her down. By hand: node Handlers/self-check.js
*/
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const { wrap } = require('module')

const INDEX = path.join(__dirname, '..', 'index.js')
new vm.Script(wrap(fs.readFileSync(INDEX, 'utf8')), { filename: INDEX })

const client = { on: () => client }
require('./commandHandler').LoadCommands(client)
for (const command of client.commands.values()) command.data.toJSON()
require('./eventHandler')(client)
require('../Database/connect')
require('../Database/migrate')
process.exit(0)
