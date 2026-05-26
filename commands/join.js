const players = require('../game/players');

module.exports = {

    name: 'join',

    async execute(interaction) {

        await interaction.deferReply();

        const playerId = interaction.user.id;

        const alreadyJoined = players.find(
            player => player.id === playerId
        );

        if (alreadyJoined) {

            return await interaction.editReply({
                content: 'Tu es déjà dans la partie.'
            });
        }

        players.push({

            id: playerId,

            username: interaction.member.displayName,

            alive: true,

            role: null,

            saloon: null,

            lastStreetRound: -1
        });

        await interaction.editReply(
            `${interaction.member.displayName} a rejoint la partie !`
        );

        console.log(players);
    }
};