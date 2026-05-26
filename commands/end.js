const players = require('../game/players');
const street = require('../game/street');
const gameState = require('../game/gameState');

module.exports = {

    name: 'end',

    async execute(interaction) {

        await interaction.deferReply();

        const channels = interaction.guild.channels.cache;

        const lobbyVoice = channels.find(

    channel =>
        channel.name === 'Entrée de la Ville'
);

if (lobbyVoice) {

    for (const player of players) {

        try {

            const member =
                await interaction.guild.members.fetch(
                    player.id
                );

            if (member.voice.channel) {

                await member.voice.setChannel(
                    lobbyVoice
                );
            }

        } catch (error) {

            console.log(
                `Impossible de déplacer ${player.username}`
            );
        }
    }
}

        for (const channel of channels.values()) {

            if (

                channel.name === 'golden-nuggets'
                || channel.name === 'silver-bullet'

                || channel.name === '🔊 Golden Nuggets'
                || channel.name === '🔊 Silver Bullet'

                || channel.name === '💀 Cimetière'

                || channel.name === 'rue'
                || channel.name === '🔊 Rue'

                || channel.name === '🌵 Rue'

                || channel.name === '🎲 Partie'
                
                || channel.name.includes('fin')
            ) {

                try {

                    await channel.delete();

                } catch (error) {

                    console.log(
                        `Impossible de supprimer ${channel.name}`
                    );
                }
            }
        }

        players.length = 0;

        street.eastPlayer = null;
        street.westPlayer = null;

        street.eastChoice = null;
        street.westChoice = null;

        street.active = false;

        street.textChannel = null;
        street.voiceChannel = null;
        street.category = null;

        gameState.started = false;

        gameState.duelInProgress = false;

        gameState.currentRound = 1;

        gameState.cemeteryVoice = null;

        gameState.spectatorChannels = [];

        await interaction.editReply(
            '🏜️ La partie est terminée. Tous les salons ont été supprimés.'
        );

        console.log('Partie reset.');
    }
};