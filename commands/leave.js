const players = require('../game/players');

module.exports = {

    name: 'leave',

    async execute(interaction) {

        const playerId = interaction.user.id;

        const playerIndex = players.findIndex(
            player => player.id === playerId
        );

        if (playerIndex === -1) {

            return await interaction.reply({
                content: 'Tu n’es pas dans la partie.',
                ephemeral: true
            });
        }

        const removedPlayer = players[playerIndex];

        players.splice(playerIndex, 1);

        await interaction.reply(
            `${removedPlayer.username} a quitté la partie.`
        );

        console.log(players);
    }
};