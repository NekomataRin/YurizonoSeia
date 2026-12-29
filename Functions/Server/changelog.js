const { EmbedBuilder, AttachmentBuilder } = require('discord.js')
const fs = require('fs')
const path = require('path')

const { Footer } = require('../../Utils/embed')
const Log = require('../../Utils/logger')
const Artists = require('../../Assets/Changelog/artists')

// Discord allows 6000 characters per message (all embeds together), keep some room
const MAX_EMBED = 5800

// One changelog -> messages to send ({ embeds, files }). Too long = continues in another message,
// the image goes under the last one, with its artist (Assets/Changelog/artists.js). English readers get Data.En when the file has it
// source = the interaction when a command shows it (its footer picture)
function BuildMessages(Data, LangKey = 'vi', source = null) {
    const en = (LangKey !== 'vi' && Data.En)
    const Text = (en) ? { ...Data, ...Data.En } : Data
    const file = (Data.Image) ? path.join(__dirname, '..', '..', 'Assets', 'Misc', Data.Image) : null
    const artist = Artists[Data.Image], image = (file && artist && fs.existsSync(file)) ? file : null
    if (file && !image) Log.Warn(`Changelog v${Data.Version}: ${Data.Image} ${(artist) ? 'not found in Assets/Misc' : 'has no artist in Assets/Changelog/artists.js'}, sent without it`)
    const Sections = (image)
        ? [...Text.Sections, { Name: `<:SerikaPray:1242841678214205451> ${(en) ? 'Artwork' : 'Tranh minh hoạ'}`, Value: `-# ${(en) ? 'Artist' : 'Hoạ sĩ'}: [${artist.Name}](${artist.Link})` }]
        : Text.Sections
    const embeds = []
    let embed, size
    const NewEmbed = (first) => {
        embed = new EmbedBuilder()
            .setColor(Data.Color)
            .setTitle((first) ? Text.Title : `${Text.Title} (${(en) ? 'cont.' : 'tiếp'})`)
            .setTimestamp()
            .setFooter(Footer(source))
        size = Text.Title.length + 100
        if (first && Text.Description) {
            embed.setDescription(Text.Description)
            size += Text.Description.length
        }
        embeds.push(embed)
    }

    NewEmbed(true)
    for (const Section of Sections) {
        const add = Section.Name.length + Section.Value.length
        if (size + add > MAX_EMBED || (embed.data.fields?.length ?? 0) >= 25) NewEmbed(false)
        embed.addFields({ name: Section.Name, value: Section.Value })
        size += add
    }

    return embeds.map((e, i) => {
        if (i < embeds.length - 1 || !image) return { embeds: [e] }
        e.setImage(`attachment://${path.basename(image)}`)
        return { embeds: [e], files: [new AttachmentBuilder(image)] }
    })
}

module.exports = { BuildMessages }
