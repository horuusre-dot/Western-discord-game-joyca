const players = require('../game/players');

function checkVictory() {

    const alivePlayers = players.filter(
        player => player.alive
    );

    if (alivePlayers.length === 0) {

        return {
            winner: 'massacre'
        };
    }

    const sheriff = alivePlayers.find(
        player => player.role === 'Shérif'
    );

    const outlaws = alivePlayers.filter(
        player => player.role === 'Hors-la-loi'
    );

    const citizens = alivePlayers.filter(
        player => player.role === 'Citoyen'
    );

    // ⭐ Victoire solo du Shérif

    if (

        sheriff
        && outlaws.length === 0
        && alivePlayers.length === 1
    ) {

        return {
            winner: 'sheriff',
            sheriff: sheriff.username
        };
    }

    // 🌵 Victoire citoyens

    if (outlaws.length === 0) {

        return {
            winner: 'good'
        };
    }

    // 🏴 Victoire hors-la-loi

    if (

        outlaws.length
        >
        (citizens.length + (sheriff ? 1 : 0))
    ) {

        return {
            winner: 'outlaws'
        };
    }

    return null;
}

module.exports = checkVictory;