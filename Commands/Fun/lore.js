const { SlashCommandBuilder } = require('discord.js')

const { SeiaEmbed } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { SendRenderedPages } = require('../../Utils/pages')
const { MetBy, LoreBook, PageFile } = require('../../Functions/Fun/lore')

const TIME = 10 * 60 * 1000      // time to read: longer than the usual 2 minutes, shorter than the 15 of an interaction

module.exports = {
    MainOnly: true,      // LazyTale's world: only Lazy Gang has it (Handlers/commandHandler.js)
    data: new SlashCommandBuilder()
        .setName('lore')
        .setDescription('The world of LazyTale in short: places, characters and the story behind /omikuji')
        .setDescriptionLocalizations({ vi: 'Tóm tắt thế giới LazyTale: vùng đất, nhân vật và câu chuyện phía sau /omikuji' }),

    async execute(interaction) {
        await interaction.deferReply()

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const { pages, sections } = LoreBook(vi, await MetBy(interaction.guild.id, interaction.user.id))
        const Page = async (i) => ({
            embeds: [SeiaEmbed(interaction, pages[i].color).setTitle(pages[i].title).setDescription(pages[i].text).setImage('attachment://lore.jpg')],
            files: [PageFile(pages[i])], allowedMentions: { parse: [] }
        })
        interaction.Did = { Lore: true }      // for its stamp (Functions/Fun/stamp-book.js AfterCommand)
        await SendRenderedPages(interaction, pages.length, Page, (i, n) => vi ? `| Trang ${i + 1}/${n} |` : `| Page ${i + 1}/${n} |`, TIME, undefined, sections)
    }
}
