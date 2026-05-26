const players = require('../game/players');

module.exports = {

    name: 'status',

    async execute(interaction) {

        const player = players.find(
            p => p.id === interaction.user.id
        );

        if (!player) {

            return await interaction.reply({
                content: 'Tu n’es pas dans la partie.',
                ephemeral: true
            });
        }

        await interaction.reply({

            content:
`👤 ${player.username}

🎭 Rôle : ${player.role}

❤️ Vivant : ${player.alive ? 'Oui' : 'Non'}

🏜️ Saloon : ${player.saloon}`,

            ephemeral: true
        });
    }
};