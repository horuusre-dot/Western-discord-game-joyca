const players = require('../game/players');

module.exports = {

    name: 'players',

    async execute(interaction) {

        if (players.length === 0) {

            return await interaction.reply(
                'Aucun joueur dans la partie.'
            );
        }

        const playerList = players
            .map(player => `- ${player.username}`)
            .join('\n');

        await interaction.reply(
            `Joueurs dans la partie :\n${playerList}`
        );
    }
};