import {
    getGameDatabase,
    PLACEMENTS_TABLE,
    PlacementsTableColumns,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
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

export const getPlayerThrowStats = async (playerName: string) => {
    try {
        const gameDatabase = await getGameDatabase();
        const results = await gameDatabase.getAllAsync<{
            totalThrows: number;
            missCount: number;
            avgAllThrows: number;
            avgScoringThrows: number;
        }>(
            `SELECT
                COUNT(*) as totalThrows,
                SUM(CASE WHEN ${ThrowsTableColumns.points} = 0 THEN 1 ELSE 0 END) as missCount,
                AVG(${ThrowsTableColumns.points}) as avgAllThrows,
                AVG(CASE WHEN ${ThrowsTableColumns.points} > 0 THEN ${ThrowsTableColumns.points} END) as avgScoringThrows
            FROM ${THROWS_TABLE}
            INNER JOIN ${PLAYERS_TABLE} ON ${PLAYERS_TABLE}.${PlayersTableColumns.playerId} = ${THROWS_TABLE}.${ThrowsTableColumns.playerId}
            WHERE ${PLAYERS_TABLE}.${PlayersTableColumns.name} = ?`,
            [playerName],
        );
        if (results.length === 0 || results[0].totalThrows === 0) {
            return null;
        }
        return {
            totalThrows: results[0].totalThrows,
            missCount: results[0].missCount,
            avgAllThrows: results[0].avgAllThrows,
            avgScoringThrows: results[0].avgScoringThrows,
        };
    } catch (error) {
        console.error("Error getting player throw stats:", error);
        return null;
    }
};

export const getPlayerResultsHistory = async (
    playerName: string,
    excludeGameId: number,
) => {
    try {
        const gameDatabase = await getGameDatabase();
        const results = await gameDatabase.getAllAsync<{
            gamesPlayed: number;
            wins: number;
            totalThrows: number;
            missCount: number;
            avgAllThrows: number;
            avgScoringThrows: number;
        }>(
            `SELECT
                COUNT(DISTINCT ${PLACEMENTS_TABLE}.${PlacementsTableColumns.gameId}) as gamesPlayed,
                SUM(CASE WHEN ${PlacementsTableColumns.placement} = 1 THEN 1 ELSE 0 END) as wins,
                (SELECT COUNT(*) FROM ${THROWS_TABLE} t2
                    INNER JOIN ${PLAYERS_TABLE} p2 ON p2.${PlayersTableColumns.playerId} = t2.${ThrowsTableColumns.playerId}
                    WHERE p2.${PlayersTableColumns.name} = ? AND t2.${ThrowsTableColumns.gameId} != ?) as totalThrows,
                (SELECT SUM(CASE WHEN t2.${ThrowsTableColumns.points} = 0 THEN 1 ELSE 0 END) FROM ${THROWS_TABLE} t2
                    INNER JOIN ${PLAYERS_TABLE} p2 ON p2.${PlayersTableColumns.playerId} = t2.${ThrowsTableColumns.playerId}
                    WHERE p2.${PlayersTableColumns.name} = ? AND t2.${ThrowsTableColumns.gameId} != ?) as missCount,
                (SELECT AVG(t2.${ThrowsTableColumns.points}) FROM ${THROWS_TABLE} t2
                    INNER JOIN ${PLAYERS_TABLE} p2 ON p2.${PlayersTableColumns.playerId} = t2.${ThrowsTableColumns.playerId}
                    WHERE p2.${PlayersTableColumns.name} = ? AND t2.${ThrowsTableColumns.gameId} != ?) as avgAllThrows,
                (SELECT AVG(CASE WHEN t2.${ThrowsTableColumns.points} > 0 THEN t2.${ThrowsTableColumns.points} END) FROM ${THROWS_TABLE} t2
                    INNER JOIN ${PLAYERS_TABLE} p2 ON p2.${PlayersTableColumns.playerId} = t2.${ThrowsTableColumns.playerId}
                    WHERE p2.${PlayersTableColumns.name} = ? AND t2.${ThrowsTableColumns.gameId} != ?) as avgScoringThrows
            FROM ${PLACEMENTS_TABLE}
            INNER JOIN ${PLAYERS_TABLE} ON ${PLAYERS_TABLE}.${PlayersTableColumns.playerId} = ${PLACEMENTS_TABLE}.${PlacementsTableColumns.playerId}
            WHERE ${PLAYERS_TABLE}.${PlayersTableColumns.name} = ?
              AND ${PLACEMENTS_TABLE}.${PlacementsTableColumns.gameId} != ?`,
            [
                playerName,
                excludeGameId,
                playerName,
                excludeGameId,
                playerName,
                excludeGameId,
                playerName,
                excludeGameId,
                playerName,
                excludeGameId,
            ],
        );
        if (results.length === 0 || results[0].gamesPlayed === 0) {
            return null;
        }
        return {
            gamesPlayed: results[0].gamesPlayed,
            wins: results[0].wins,
            totalThrows: results[0].totalThrows,
            missCount: results[0].missCount,
            avgAllThrows: results[0].avgAllThrows,
            avgScoringThrows: results[0].avgScoringThrows,
        };
    } catch (error) {
        console.error("Error getting player results history:", error);
        return null;
    }
};
