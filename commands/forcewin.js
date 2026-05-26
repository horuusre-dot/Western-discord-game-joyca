const checkVictory = require('../utils/checkVictory');
const players = require('../game/players');

const {
    ChannelType
} = require('discord.js');

module.exports = {

    name: 'forcewin',

    async execute(interaction) {

        await interaction.deferReply({
            ephemeral: true
        });

        const victory = checkVictory();

        if (!victory) {

            return await interaction.editReply(
                'Aucune condition de victoire actuellement.'
            );
        }

        const lobbyVoice =
            interaction.guild.channels.cache.find(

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

        const victoryChannel =
            await interaction.guild.channels.create({

                name: '📜 Fin de Partie',

                type: ChannelType.GuildText
            });

        if (victory.winner === 'good') {

            await victoryChannel.send(

`⭐ Shady Butte est de nouveau paisible.

La vermine a été éliminée.`
            );
        }

        else if (victory.winner === 'outlaws') {

            await victoryChannel.send(

`🏴 Désormais la ville de Shady Butte
est aux mains des hors-la-loi,
au prix de beaucoup de sang...`
            );
        }

        else if (victory.winner === 'sheriff') {

            await victoryChannel.send(

`⭐ Cette ville appartient au Shérif
${victory.sheriff}
et à personne d’autre.`
            );
        }

        else if (victory.winner === 'massacre') {

            await victoryChannel.send(

`💀 Massacre à Shady Butte.

Le croque-mort a fait son affaire.`
            );
        }

        let rolesMessage =
            '🎭 Rôles des joueurs :\n';

        for (const player of players) {

            let icon = '🙂';

            if (player.role === 'Shérif') {

                icon = '⭐';
            }

            else if (player.role === 'Hors-la-loi') {

                icon = '🏴';
            }

            else if (player.role === 'Citoyen') {

                icon = '🌵';
            }

            rolesMessage +=
`\n• ${player.username}
→ ${player.role} ${icon}`;
        }

        await victoryChannel.send(
            rolesMessage
        );

        await interaction.deleteReply();
    }
};