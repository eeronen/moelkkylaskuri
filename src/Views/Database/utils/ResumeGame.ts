import {ScoreItem, ScoresState} from "../../../store/Scores";
import {settingsUtils} from "../../SettingsUtils";

interface ThrowData {
    playerName: string;
    points: number;
}

/**
 * Reconstruct game state from database throws
 */
export const reconstructGameState = (
    throws: ThrowData[],
): ScoresState | null => {
    if (throws.length === 0) {
        return null;
    }

    const {dropFromThreeMisses, dropTo25} = settingsUtils.getSettings();

    // Get unique players in order of first appearance
    const playerNames: string[] = [];
    for (const throwData of throws) {
        if (!playerNames.includes(throwData.playerName)) {
            playerNames.push(throwData.playerName);
        }
    }

    // Initialize player scores
    const players: ScoreItem[] = playerNames.map(name => ({
        playerName: name,
        throws: [],
        score: 0,
        misses: 0,
        finishedOn: undefined,
    }));

    // Replay all throws to reconstruct state
    let currentThrowerIndex = 0;
    let roundNumber = 0;

    for (const throwData of throws) {
        const playerIndex = players.findIndex(
            p => p.playerName === throwData.playerName,
        );
        if (playerIndex === -1) continue;

        const player = players[playerIndex];
        player.throws.push(throwData.points);

        if (throwData.points === 0) {
            player.misses++;
        } else {
            player.score = player.score + throwData.points;
            player.misses = 0;
        }

        if (player.score > 50) {
            if (dropTo25) {
                player.score = 25;
            } else {
                player.score -= throwData.points;
            }
        } else if (
            (dropFromThreeMisses && player.misses === 3) ||
            player.score === 50
        ) {
            player.finishedOn = roundNumber;
        }

        // Move to next player
        do {
            currentThrowerIndex++;
            if (currentThrowerIndex >= players.length) {
                currentThrowerIndex = 0;
                roundNumber++;
            }
        } while (
            players[currentThrowerIndex].finishedOn !== undefined &&
            !players.every(p => p.finishedOn !== undefined)
        );
    }

    // If all players are finished, the game is over
    const allFinished = players.every(p => p.finishedOn !== undefined);

    return {
        currentThrower: allFinished ? 0 : currentThrowerIndex,
        roundNumber,
        playingPlayers: players,
    };
};
