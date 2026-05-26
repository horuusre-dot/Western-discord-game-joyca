module.exports = {

    name: 'clear',

    async execute(interaction) {

        await interaction.reply({
            content: '🧹',
            ephemeral: true
        });

        setTimeout(async () => {

            try {

                await interaction.channel.bulkDelete(
                    100,
                    true
                );

                await interaction.deleteReply();

            } catch (error) {

                console.log(error);
            }

        }, 100);
    }
};