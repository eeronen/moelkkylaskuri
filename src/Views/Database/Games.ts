import {settingsUtils} from "../SettingsUtils";
import {
    GAMES_TABLE,
    GamesTableColumns,
    getGameDatabase,
    PLACEMENTS_TABLE,
    PlacementsTableColumns,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
} from "./utils/GameDatabase";

export const startGame = async () => {
    const gameDatabase = await getGameDatabase();
    const result = await gameDatabase.runAsync(
        `INSERT INTO ${GAMES_TABLE} (
            ${GamesTableColumns.isFinished},
            ${GamesTableColumns.dropFromThreeMisses},
            ${GamesTableColumns.createdAt}
        )
        VALUES (0, ?, ?)`,
        [settingsUtils.getSettings().dropFromThreeMisses ? 1 : 0, Date.now()],
    );

    return result.lastInsertRowId;
};

export const endActiveGames = async () => {
    const gameDatabase = await getGameDatabase();
    await gameDatabase.runAsync(
        `UPDATE ${GAMES_TABLE}
            SET ${GamesTableColumns.isFinished} = 1,
                ${GamesTableColumns.finishedAt} = ?
            WHERE ${GamesTableColumns.isFinished} = 0`,
        [Date.now()],
    );
};

export const getUnfinishedGame = async () => {
    try {
        const gameDatabase = await getGameDatabase();

        // Get the unfinished game
        const gameResults = await gameDatabase.getAllAsync<{
            gameId: number;
            dropFromThreeMisses: number;
        }>(
            `SELECT ${GamesTableColumns.gameId} as gameId, ${GamesTableColumns.dropFromThreeMisses} as dropFromThreeMisses
             FROM ${GAMES_TABLE}
             WHERE ${GamesTableColumns.isFinished} = 0
             LIMIT 1`,
        );

        if (!gameResults.length) {
            return null;
        }

        const gameId = gameResults[0].gameId;

        // Get all throws for this game
        const throwsResults = await gameDatabase.getAllAsync<{
            playerName: string;
            points: number;
        }>(
            `SELECT
                    ${PlayersTableColumns.name} as playerName,
                    ${ThrowsTableColumns.points} as points
                FROM
                    ${THROWS_TABLE}
                    INNER JOIN ${PLAYERS_TABLE} ON ${PLAYERS_TABLE}.${PlayersTableColumns.playerId} = ${THROWS_TABLE}.${ThrowsTableColumns.playerId}
                WHERE
                    ${THROWS_TABLE}.${ThrowsTableColumns.gameId} = ?
                ORDER BY ${THROWS_TABLE}.${ThrowsTableColumns.throwId}`,
            [gameId],
        );

        const throws: {playerName: string; points: number}[] = [];
        for (const row of throwsResults) {
            throws.push(row);
        }

        return {gameId, throws};
    } catch (error) {
        console.error("Error retrieving unfinished game:", error);
        return null;
    }
};

/**
 * Delete games older than the specified number of days (default: 180 days)
 * Also deletes associated throws and placements
 */
export const deleteOldGames = async (daysToKeep: number = 180) => {
    try {
        const gameDatabase = await getGameDatabase();
        const cutoffDate = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;

        // Find games older than cutoff date
        const oldGamesResult = await gameDatabase.getAllAsync<{
            gameId: number;
        }>(
            `SELECT ${GamesTableColumns.gameId} as gameId FROM ${GAMES_TABLE}
             WHERE ${GamesTableColumns.isFinished} = 1
               AND ${GamesTableColumns.finishedAt} < ?`,
            [cutoffDate],
        );

        if (oldGamesResult.length === 0) {
            console.log("No old games to delete");
            return;
        }

        for (const game of oldGamesResult) {
            const gameId = game.gameId;

            // Delete associated throws
            await gameDatabase.runAsync(
                `DELETE FROM ${THROWS_TABLE} WHERE ${ThrowsTableColumns.gameId} = ?`,
                [gameId],
            );

            // Delete associated placements
            await gameDatabase.runAsync(
                `DELETE FROM ${PLACEMENTS_TABLE} WHERE ${PlacementsTableColumns.gameId} = ?`,
                [gameId],
            );

            // Delete game
            await gameDatabase.runAsync(
                `DELETE FROM ${GAMES_TABLE} WHERE ${GamesTableColumns.gameId} = ?`,
                [gameId],
            );
        }

        console.log(
            `Deleted ${oldGamesResult.length} games older than ${daysToKeep} days`,
        );
    } catch (error) {
        console.error("Error deleting old games:", error);
    }
};

/**
 * Check database integrity and attempt repairs
 */
export const verifyDatabaseIntegrity = async (): Promise<boolean> => {
    try {
        const gameDatabase = await getGameDatabase();

        // Check for orphaned throws (throws without valid game_id)
        const orphanedThrowsResult = await gameDatabase.getAllAsync<{
            count: number;
        }>(
            `SELECT COUNT(*) as count FROM ${THROWS_TABLE}
             WHERE ${ThrowsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
        );

        const orphanedThrows = orphanedThrowsResult[0].count;
        if (orphanedThrows > 0) {
            console.warn(
                `Found ${orphanedThrows} orphaned throws, cleaning up...`,
            );
            await gameDatabase.runAsync(
                `DELETE FROM ${THROWS_TABLE}
                 WHERE ${ThrowsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
            );
        }

        // Check for orphaned placements
        const orphanedPlacementsResult = await gameDatabase.getAllAsync<{
            count: number;
        }>(
            `SELECT COUNT(*) as count FROM ${PLACEMENTS_TABLE}
             WHERE ${PlacementsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
        );

        const orphanedPlacements = orphanedPlacementsResult[0].count;
        if (orphanedPlacements > 0) {
            console.warn(
                `Found ${orphanedPlacements} orphaned placements, cleaning up...`,
            );
            await gameDatabase.runAsync(
                `DELETE FROM ${PLACEMENTS_TABLE}
                 WHERE ${PlacementsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
            );
        }

        return true;
    } catch (error) {
        console.error("Database integrity check failed:", error);
        return false;
    }
};
