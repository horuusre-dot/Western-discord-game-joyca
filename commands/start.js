const players = require('../game/players');
const gameState = require('../game/gameState');

const {
    ChannelType
} = require('discord.js');

module.exports = {

    name: 'start',

    async execute(interaction) {

        await interaction.deferReply();

        if (players.length < 1) {

            return await interaction.editReply(
                'Il faut au moins 1 joueur pour commencer.'
            );
        }

        const roles = [
            'Shérif',
            'Hors-la-loi',
            'Hors-la-loi'
        ];

        while (roles.length < players.length) {

            roles.push('Citoyen');
        }

        roles.sort(() => Math.random() - 0.5);

        players.sort(() => Math.random() - 0.5);

        for (let i = 0; i < players.length; i++) {

            players[i].role = roles[i];

            players[i].alive = true;

            players[i].lastStreetRound = -1;

            const member = await interaction.guild.members.fetch(
                players[i].id
            );

            await member.send(
                `Ton rôle est : ${roles[i]}`
            );
        }

        const category = await interaction.guild.channels.create({
            name: '🎲 Partie',
            type: ChannelType.GuildCategory
        });

        const eastText = await interaction.guild.channels.create({
            name: 'golden-nuggets',
            type: ChannelType.GuildText,
            parent: category.id
        });

        const westText = await interaction.guild.channels.create({
            name: 'silver-bullet',
            type: ChannelType.GuildText,
            parent: category.id
        });

        const eastVoice = await interaction.guild.channels.create({
            name: '🔊 Golden Nuggets',
            type: ChannelType.GuildVoice,
            parent: category.id
        });

        const westVoice = await interaction.guild.channels.create({
            name: '🔊 Silver Bullet',
            type: ChannelType.GuildVoice,
            parent: category.id
        });

        const cemeteryVoice = await interaction.guild.channels.create({
            name: '💀 Cimetière',
            type: ChannelType.GuildVoice,
            parent: category.id
        });

        gameState.cemeteryVoice = cemeteryVoice;

        gameState.spectatorChannels = [
            eastText,
            westText,
            eastVoice,
            westVoice
        ];

        await eastText.permissionOverwrites.create(
            interaction.guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await westText.permissionOverwrites.create(
            interaction.guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await eastVoice.permissionOverwrites.create(
            interaction.guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await westVoice.permissionOverwrites.create(
            interaction.guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        await cemeteryVoice.permissionOverwrites.create(
            interaction.guild.roles.everyone,
            {
                ViewChannel: false
            }
        );

        for (let i = 0; i < players.length; i++) {

            const member = await interaction.guild.members.fetch(
                players[i].id
            );

            const targetText =
                i % 2 === 0
                    ? eastText
                    : westText;

            const targetVoice =
                i % 2 === 0
                    ? eastVoice
                    : westVoice;

            players[i].saloon = targetText.name;

            await targetText.permissionOverwrites.create(
                member,
                {
                    ViewChannel: true,
                    SendMessages: true
                }
            );

            await targetVoice.permissionOverwrites.create(
                member,
                {
                    ViewChannel: true,
                    Connect: true,
                    Speak: true
                }
            );

            if (member.voice.channel) {

                await member.voice.setChannel(
                    targetVoice
                );
            }
        }

        await interaction.editReply(
            '🌵 La partie commence ! Les joueurs ont été répartis dans les saloons.'
        );

        console.log(players);
    }
};