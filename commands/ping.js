module.exports = {

    name: 'ping',

    async execute(interaction) {

        await interaction.deferReply();

        await interaction.editReply('Pong!');
    }
};