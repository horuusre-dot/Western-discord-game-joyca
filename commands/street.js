const players = require('../game/players');
const street = require('../game/street');
const gameState = require('../game/gameState');
const checkVictory = require('../utils/checkVictory');

const {
    ChannelType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

module.exports = {

    name: 'street',

    async execute(interaction) {

        await interaction.deferReply({
            ephemeral: true
        });

        const player = players.find(
            p => p.id === interaction.user.id
        );

        if (!player) {

            return await interaction.editReply({
                content: 'Tu n’es pas dans la partie.'
            });
        }

        if (!player.alive) {

            return await interaction.editReply({
                content: 'Tu es mort.'
            });
        }

        const aliveTeammates = players.filter(

            p =>
                p.saloon === player.saloon
                && p.alive
        );

        if (

            aliveTeammates.length > 1

            &&

            player.lastStreetRound
            === gameState.currentRound - 1
        ) {

            return await interaction.editReply({
                content:
                    'Tu ne peux pas sortir deux fois d’affilée.'
            });
        }

        if (street.active) {

            return await interaction.editReply({
                content: 'Un duel est déjà en cours.'
            });
        }

        if (
            player.saloon === 'golden-nuggets'
            && street.eastPlayer
        ) {

            return await interaction.editReply({
                content:
                    'Quelqu’un de ton saloon est déjà sorti.'
            });
        }

        if (
            player.saloon === 'silver-bullet'
            && street.westPlayer
        ) {

            return await interaction.editReply({
                content:
                    'Quelqu’un de ton saloon est déjà sorti.'
            });
        }

        if (player.saloon === 'golden-nuggets') {

            street.eastPlayer = player;
        }

        if (player.saloon === 'silver-bullet') {

            street.westPlayer = player;
        }

        await interaction.editReply({
            content: '🌵 Tu t’avances dans la rue...'
        });

        if (
            street.eastPlayer
            && street.westPlayer
        ) {

            street.active = true;

            street.eastPlayer.lastStreetRound =
                gameState.currentRound;

            street.westPlayer.lastStreetRound =
                gameState.currentRound;

            const category =
                await interaction.guild.channels.create({

                    name: '🌵 Rue',
                    type: ChannelType.GuildCategory
                });

            const textChannel =
                await interaction.guild.channels.create({

                    name: 'rue',
                    type: ChannelType.GuildText,
                    parent: category.id
                });

            const voiceChannel =
                await interaction.guild.channels.create({

                    name: '🔊 Rue',
                    type: ChannelType.GuildVoice,
                    parent: category.id
                });

            street.category = category;
            street.textChannel = textChannel;
            street.voiceChannel = voiceChannel;

            await textChannel.permissionOverwrites.create(
                interaction.guild.roles.everyone,
                {
                    ViewChannel: false
                }
            );

            await voiceChannel.permissionOverwrites.create(
                interaction.guild.roles.everyone,
                {
                    ViewChannel: false
                }
            );

            const eastMember =
                await interaction.guild.members.fetch(
                    street.eastPlayer.id
                );

            const westMember =
                await interaction.guild.members.fetch(
                    street.westPlayer.id
                );

            await textChannel.permissionOverwrites.create(
                eastMember,
                {
                    ViewChannel: true,
                    SendMessages: true
                }
            );

            await textChannel.permissionOverwrites.create(
                westMember,
                {
                    ViewChannel: true,
                    SendMessages: true
                }
            );

            await voiceChannel.permissionOverwrites.create(
                eastMember,
                {
                    ViewChannel: true,
                    Connect: true,
                    Speak: true
                }
            );

            await voiceChannel.permissionOverwrites.create(
                westMember,
                {
                    ViewChannel: true,
                    Connect: true,
                    Speak: true
                }
            );

            if (eastMember.voice.channel) {

                await eastMember.voice.setChannel(
                    voiceChannel
                );
            }

            if (westMember.voice.channel) {

                await westMember.voice.setChannel(
                    voiceChannel
                );
            }

            const row = new ActionRowBuilder()
                .addComponents(

                    new ButtonBuilder()
                        .setCustomId('shoot')
                        .setLabel('🔫 Tirer')
                        .setStyle(ButtonStyle.Danger),

                    new ButtonBuilder()
                        .setCustomId('holster')
                        .setLabel('🤝 Rengainer')
                        .setStyle(ButtonStyle.Secondary)
                );

            await textChannel.send({

                content:
`🤠 Duel dans la rue.

Vous avez 30 secondes.

Choisissez :`,

                components: [row]
            });

            setTimeout(async () => {

                let result = '';

                const eastSheriff =
                    street.eastPlayer.role === 'Shérif';

                const westSheriff =
                    street.westPlayer.role === 'Shérif';

                if (
                    eastSheriff
                    && street.eastChoice === 'shoot'
                ) {

                    result =
`⭐ Le Shérif ${street.eastPlayer.username}
dégainne plus vite.

💀 ${street.westPlayer.username} est mort.`;

                    street.westPlayer.alive = false;
                }

                else if (
                    westSheriff
                    && street.westChoice === 'shoot'
                ) {

                    result =
`⭐ Le Shérif ${street.westPlayer.username}
dégainne plus vite.

💀 ${street.eastPlayer.username} est mort.`;

                    street.eastPlayer.alive = false;
                }

                else if (
                    street.eastChoice === 'shoot'
                    && street.westChoice === 'shoot'
                ) {

                    result =
                        '💀 Les deux cowboys se sont entretués.';

                    street.eastPlayer.alive = false;
                    street.westPlayer.alive = false;
                }

                else if (
                    street.eastChoice === 'shoot'
                    && street.westChoice !== 'shoot'
                ) {

                    result =
                        `💀 ${street.westPlayer.username} est mort.`;

                    street.westPlayer.alive = false;
                }

                else if (
                    street.westChoice === 'shoot'
                    && street.eastChoice !== 'shoot'
                ) {

                    result =
                        `💀 ${street.eastPlayer.username} est mort.`;

                    street.eastPlayer.alive = false;
                }

                else {

                    result =
`🤝 Les deux cowboys rengainent.

🎭 ${street.eastPlayer.username} était :
${street.eastPlayer.role}

🎭 ${street.westPlayer.username} était :
${street.westPlayer.role}`;
                }

                await textChannel.send(result);

                const eastAlive =
                    street.eastPlayer.alive;

                const westAlive =
                    street.westPlayer.alive;

                const eastVoice =
                    gameState.spectatorChannels.find(
                        channel =>
                            channel.name === '🔊 Golden Nuggets'
                    );

                const westVoice =
                    gameState.spectatorChannels.find(
                        channel =>
                            channel.name === '🔊 Silver Bullet'
                    );

                const eastText =
                    gameState.spectatorChannels.find(
                        channel =>
                            channel.name === 'golden-nuggets'
                    );

                const westText =
                    gameState.spectatorChannels.find(
                        channel =>
                            channel.name === 'silver-bullet'
                    );

                if (!eastAlive) {

                    for (const channel of gameState.spectatorChannels) {

                        await channel.permissionOverwrites.create(
                            eastMember,
                            {
                                ViewChannel: true,
                                SendMessages: false,
                                Connect: false,
                                Speak: false
                            }
                        );
                    }

                    await gameState.cemeteryVoice.permissionOverwrites.create(
                        eastMember,
                        {
                            ViewChannel: true,
                            Connect: true,
                            Speak: true
                        }
                    );

                    await eastMember.voice.setChannel(
                        gameState.cemeteryVoice
                    );

                } else {

                    street.eastPlayer.saloon =
                        'silver-bullet';

                    await westVoice.permissionOverwrites.create(
                        eastMember,
                        {
                            ViewChannel: true,
                            Connect: true,
                            Speak: true
                        }
                    );

                    await westText.permissionOverwrites.create(
                        eastMember,
                        {
                            ViewChannel: true,
                            SendMessages: true
                        }
                    );

                    await eastVoice.permissionOverwrites.delete(
                        eastMember
                    );

                    await eastText.permissionOverwrites.delete(
                        eastMember
                    );

                    await eastMember.voice.setChannel(
                        westVoice
                    );
                }

                if (!westAlive) {

                    for (const channel of gameState.spectatorChannels) {

                        await channel.permissionOverwrites.create(
                            westMember,
                            {
                                ViewChannel: true,
                                SendMessages: false,
                                Connect: false,
                                Speak: false
                            }
                        );
                    }

                    await gameState.cemeteryVoice.permissionOverwrites.create(
                        westMember,
                        {
                            ViewChannel: true,
                            Connect: true,
                            Speak: true
                        }
                    );

                    await westMember.voice.setChannel(
                        gameState.cemeteryVoice
                    );

                } else {

                    street.westPlayer.saloon =
                        'golden-nuggets';

                    await eastVoice.permissionOverwrites.create(
                        westMember,
                        {
                            ViewChannel: true,
                            Connect: true,
                            Speak: true
                        }
                    );

                    await eastText.permissionOverwrites.create(
                        westMember,
                        {
                            ViewChannel: true,
                            SendMessages: true
                        }
                    );

                    await westVoice.permissionOverwrites.delete(
                        westMember
                    );

                    await westText.permissionOverwrites.delete(
                        westMember
                    );

                    await westMember.voice.setChannel(
                        eastVoice
                    );
                }

                const victory = checkVictory();

                if (victory) {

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
                }

                setTimeout(async () => {

                    await street.voiceChannel.delete();

                    await street.textChannel.delete();

                    await street.category.delete();

                    street.eastPlayer = null;
                    street.westPlayer = null;

                    street.eastChoice = null;
                    street.westChoice = null;

                    street.active = false;

                    gameState.currentRound++;

                    street.textChannel = null;
                    street.voiceChannel = null;
                    street.category = null;

                }, 5000);

            }, 30000);
        }
    }
};