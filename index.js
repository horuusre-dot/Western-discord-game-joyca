require('dotenv').config();

const fs = require('fs');

const street = require('./game/street');

const {
    Client,
    Collection,
    GatewayIntentBits,
    Events
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.commands = new Collection();

const commandFiles = fs.readdirSync('./commands')
    .filter(file => file.endsWith('.js'));

for (const file of commandFiles) {

    const command = require(`./commands/${file}`);

    client.commands.set(command.name, command);
}

client.once(Events.ClientReady, () => {

    console.log('Bot connecté à Discord');
});

client.on(Events.InteractionCreate, async interaction => {

    try {

        if (interaction.isButton()) {

            const playerId = interaction.user.id;

            if (
                street.eastPlayer
                && playerId === street.eastPlayer.id
            ) {

                street.eastChoice = interaction.customId;
            }

            if (
                street.westPlayer
                && playerId === street.westPlayer.id
            ) {

                street.westChoice = interaction.customId;
            }

            return await interaction.reply({
                content:
                    interaction.customId === 'shoot'
                        ? '🔫 Tu dégaines ton arme...'
                        : '🤝 Tu rengaines.',
                ephemeral: true
            });
        }

        if (!interaction.isChatInputCommand()) return;

        console.log(interaction.commandName);

        const command = client.commands.get(
            interaction.commandName
        );

        if (!command) return;

        await command.execute(interaction);

    } catch (error) {

        console.error(error);

        if (
            interaction.deferred
            || interaction.replied
        ) {

            await interaction.followUp({
                content: 'Erreur.',
                ephemeral: true
            });

        } else {

            await interaction.reply({
                content: 'Erreur.',
                ephemeral: true
            });
        }
    }
});

client.login(process.env.TOKEN);