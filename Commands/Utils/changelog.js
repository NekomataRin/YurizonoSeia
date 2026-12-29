const { SlashCommandBuilder, MessageFlags } = require('discord.js')

const { SeiaEmbed, Cut } = require('../../Utils/embed')
const { GetLanguage } = require('../../Utils/language')
const { Changelogs, Versions } = require('../../Assets/Changelog')
const { version: CurrentVersion } = require('../../package.json')
const { BuildMessages } = require('../../Functions/Server/changelog')

// A version typed by hand, like the names of the list or not: "v1.9.2", " V1.9 ", "1.9."
const Clean = (typed) => String(typed ?? '').trim().toLowerCase().replace(/^v\s*/, '').replace(/\.+$/, '')
// Suggestions while typing (newest first)
const Matching = (typed) => Versions.filter(v => v.startsWith(Clean(typed)))
// The version to show: nothing typed = the current one, the exact one, else the newest of "1.9" (1.9.x, never 1.10.0). undefined = none
function FindVersion(typed) {
    const q = Clean(typed)
    if (!q) return (Changelogs[CurrentVersion]) ? CurrentVersion : Versions[0]
    return Versions.find(v => v === q) ?? Versions.find(v => v.startsWith(`${q}.`))
}

// Only to read: a new version announces itself (Functions/Server/announce.js)
module.exports = {
    data: new SlashCommandBuilder()
        .setName('changelog')
        .setDescription('See what\'s new in Seia')
        .setDescriptionLocalizations({ vi: 'Xem Seia có gì mới' })
        .addStringOption(option =>
            option.setName('version')
                .setDescription('The version - Default: the current version')
                .setDescriptionLocalizations({ vi: 'Phiên bản - Mặc định: phiên bản hiện tại' })
                .setAutocomplete(true)
                .setRequired(false)),

    async autocomplete(interaction) {
        await interaction.respond(Matching(interaction.options.getFocused()).slice(0, 25).map(v => ({ name: `v${v}`, value: v })))
    },

    async execute(interaction) {
        //Only the user sees it, in their language
        await interaction.deferReply({ flags: MessageFlags.Ephemeral })

        const LangKey = await GetLanguage(interaction)
        if (!LangKey) return
        const vi = (LangKey === 'vi')

        const typed = interaction.options.getString('version'), version = FindVersion(typed)
        const Data = Changelogs[version]
        if (!Data) {
            return interaction.editReply({
                embeds: [SeiaEmbed(interaction, 'Red')
                    .setTitle(`<:seiaconcerned:1244128341540208793> • ${vi ? 'Không tìm thấy changelog' : 'Changelog not found'}`)
                    .setDescription(`<:seiaehem:1244128370669650060> • ${vi ? `Không có changelog cho \`${Cut(typed, 30)}\`... Hiện có` : `There is no changelog for \`${Cut(typed, 30)}\`... Available`}: ${Versions.map(v => `\`${v}\``).join(', ') || 'none'}`)]
            })
        }

        const [First, ...Rest] = BuildMessages(Data, LangKey, interaction)
        await interaction.editReply(First)
        for (const message of Rest) await interaction.followUp({ ...message, flags: MessageFlags.Ephemeral })
    },

    Matching, FindVersion
}
