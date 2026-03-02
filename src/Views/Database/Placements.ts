import {
    getGameDatabase,
    PLACEMENTS_TABLE,
    PlacementsTableColumns,
    PLAYERS_TABLE,
    PlayersTableColumns,
} from "./utils/GameDatabase";

export interface PlayerPlacement {
    playerName: string;
    placement: number;
    score: number;
}

export const savePlacements = async (
    gameId: number,
    placements: PlayerPlacement[],
) => {
    try {
        const gameDatabase = await getGameDatabase();

        for (const {playerName, placement} of placements) {
            // Get player ID
            const playerIdResult = await gameDatabase.getAllAsync<{
                playerId: number;
            }>(
                `SELECT ${PlayersTableColumns.playerId} as playerId FROM ${PLAYERS_TABLE}
                    WHERE ${PlayersTableColumns.name} = ?`,
                [playerName],
            );

            if (playerIdResult.length === 0) {
                console.error(
                    `Player ${playerName} not found when saving placements`,
                );
                continue;
            }

            const playerId = playerIdResult[0].playerId;

            // Insert placement
            await gameDatabase.runAsync(
                `INSERT INTO ${PLACEMENTS_TABLE}
                    (${PlacementsTableColumns.gameId}, ${PlacementsTableColumns.playerId}, ${PlacementsTableColumns.placement})
                    VALUES (?, ?, ?)`,
                [gameId, playerId, placement],
            );
        }
    } catch (error) {
        console.error("Error saving placements:", error);
    }
};

export const getPlayerStatistics = async (playerName: string) => {
    try {
        const gameDatabase = await getGameDatabase();

        const results = await gameDatabase.getAllAsync<{
            gamesPlayed: number;
            wins: number;
            avgPlacement: number;
        }>(
            `SELECT
                COUNT(*) as gamesPlayed,
                SUM(CASE WHEN ${PlacementsTableColumns.placement} = 1 THEN 1 ELSE 0 END) as wins,
                AVG(${PlacementsTableColumns.placement}) as avgPlacement
            FROM ${PLACEMENTS_TABLE}
            INNER JOIN ${PLAYERS_TABLE} ON ${PLAYERS_TABLE}.${PlayersTableColumns.playerId} = ${PLACEMENTS_TABLE}.${PlacementsTableColumns.playerId}
            WHERE ${PLAYERS_TABLE}.${PlayersTableColumns.name} = ?`,
            [playerName],
        );

        if (results.length === 0) {
            return null;
        }

        return {
            gamesPlayed: results[0].gamesPlayed,
            wins: results[0].wins,
            avgPlacement: results[0].avgPlacement,
        };
    } catch (error) {
        console.error("Error getting player statistics:", error);
        return null;
    }
};
