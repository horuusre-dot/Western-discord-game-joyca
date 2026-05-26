require('dotenv').config();

const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [

    new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Répond Pong!'),

    new SlashCommandBuilder()
        .setName('join')
        .setDescription('Rejoindre la partie'),

    new SlashCommandBuilder()
        .setName('players')
        .setDescription('Voir les joueurs'),

    new SlashCommandBuilder()
        .setName('leave')
        .setDescription('Quitter la partie'),

    new SlashCommandBuilder()
        .setName('start')
        .setDescription('Lancer la partie'),

    new SlashCommandBuilder()
        .setName('end')
        .setDescription('Terminer la partie'),

    new SlashCommandBuilder()
        .setName('status')
        .setDescription('Voir ton statut'),

        new SlashCommandBuilder()
    .setName('street')
    .setDescription('Sortir dans la rue'),
    
     new SlashCommandBuilder()
    .setName('clear')
    .setDescription(
        'Supprime les messages du salon'
    ),
    new SlashCommandBuilder()
    .setName('forcewin')
    .setDescription(
        'Force la vérification des victoires'
    ),
]

.map(command => command.toJSON());

const rest = new REST({ version: '10' })
    .setToken(process.env.TOKEN);

rest.put(
    Routes.applicationGuildCommands(
        '1508731954537693285',
        '1508722428962934788'
    ),

    { body: commands }
)

.then(() => console.log('Commandes enregistrées'))

.catch(console.error);