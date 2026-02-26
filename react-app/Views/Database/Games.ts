import { settingsUtils } from '../SettingsUtils';
import {
  GAMES_TABLE,
  GamesTableColumns,
  getGameDatabase,
  PLAYERS_TABLE,
  PlayersTableColumns,
  THROWS_TABLE,
  ThrowsTableColumns,
  PLACEMENTS_TABLE,
  PlacementsTableColumns,
} from './utils/GameDatabase';

export const startGame = () => {
  const gameDatabase = getGameDatabase();
  const insertResult = gameDatabase.runSync(
    `INSERT INTO ${GAMES_TABLE} (
            ${GamesTableColumns.isFinished},
            ${GamesTableColumns.dropFromThreeMisses},
            ${GamesTableColumns.createdAt}
        )
        VALUES (0, ?, ?)`,
    [settingsUtils.getSettings().dropFromThreeMisses ? 1 : 0, Date.now()],
  );

  return insertResult.lastInsertRowId;
};

export const endActiveGames = () => {
  const gameDatabase = getGameDatabase();
  gameDatabase.runSync(
    `UPDATE ${GAMES_TABLE}
            SET ${GamesTableColumns.isFinished} = 1,
                ${GamesTableColumns.finishedAt} = ?
            WHERE ${GamesTableColumns.isFinished} = 0`,
    [Date.now()],
  );
};

export const getUnfinishedGame = () => {
  try {
    const gameDatabase = getGameDatabase();

    // Get the unfinished game
    const gameResults = gameDatabase.getAllSync<{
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
    const throws = gameDatabase.getAllSync<{
      playerName: string;
      points: number;
    }>(
      `SELECT
                    ${PlayersTableColumns.name} as playerName,
                    ${ThrowsTableColumns.points}
                FROM
                    ${THROWS_TABLE}
                    INNER JOIN ${PLAYERS_TABLE} ON ${PLAYERS_TABLE}.${PlayersTableColumns.playerId} = ${THROWS_TABLE}.${ThrowsTableColumns.playerId}
                WHERE
                    ${THROWS_TABLE}.${ThrowsTableColumns.gameId} = ?
                ORDER BY ${THROWS_TABLE}.${ThrowsTableColumns.throwId}`,
      [gameId],
    );

    return { gameId, throws };
  } catch (error) {
    console.error('Error retrieving unfinished game:', error);
    return null;
  }
};

/**
 * Delete games older than the specified number of days (default: 180 days)
 * Also deletes associated throws and placements
 */
export const deleteOldGames = (daysToKeep: number = 180) => {
  try {
    const gameDatabase = getGameDatabase();
    const cutoffDate = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;

    // Find games older than cutoff date
    const oldGames = gameDatabase.getAllSync<{ gameId: number }>(
      `SELECT ${GamesTableColumns.gameId} as gameId FROM ${GAMES_TABLE}
             WHERE ${GamesTableColumns.isFinished} = 1
               AND ${GamesTableColumns.finishedAt} < ?`,
      [cutoffDate],
    );

    if (oldGames.length === 0) {
      console.log('No old games to delete');
      return;
    }

    for (const { gameId } of oldGames) {
      // Delete associated throws
      gameDatabase.runSync(
        `DELETE FROM ${THROWS_TABLE} WHERE ${ThrowsTableColumns.gameId} = ?`,
        [gameId],
      );

      // Delete associated placements
      gameDatabase.runSync(
        `DELETE FROM ${PLACEMENTS_TABLE} WHERE ${PlacementsTableColumns.gameId} = ?`,
        [gameId],
      );

      // Delete game
      gameDatabase.runSync(
        `DELETE FROM ${GAMES_TABLE} WHERE ${GamesTableColumns.gameId} = ?`,
        [gameId],
      );
    }

    console.log(
      `Deleted ${oldGames.length} games older than ${daysToKeep} days`,
    );
  } catch (error) {
    console.error('Error deleting old games:', error);
  }
};

/**
 * Check database integrity and attempt repairs
 */
export const verifyDatabaseIntegrity = (): boolean => {
  try {
    const gameDatabase = getGameDatabase();

    // Check for orphaned throws (throws without valid game_id)
    const orphanedThrowsResult = gameDatabase.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${THROWS_TABLE}
             WHERE ${ThrowsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
    );

    const orphanedThrows = orphanedThrowsResult?.count || 0;
    if (orphanedThrows > 0) {
      console.warn(`Found ${orphanedThrows} orphaned throws, cleaning up...`);
      gameDatabase.runSync(
        `DELETE FROM ${THROWS_TABLE}
                 WHERE ${ThrowsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
      );
    }

    // Check for orphaned placements
    const orphanedPlacementsResult = gameDatabase.getFirstSync<{
      count: number;
    }>(
      `SELECT COUNT(*) as count FROM ${PLACEMENTS_TABLE}
             WHERE ${PlacementsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
    );

    const orphanedPlacements = orphanedPlacementsResult?.count || 0;
    if (orphanedPlacements > 0) {
      console.warn(
        `Found ${orphanedPlacements} orphaned placements, cleaning up...`,
      );
      gameDatabase.runSync(
        `DELETE FROM ${PLACEMENTS_TABLE}
                 WHERE ${PlacementsTableColumns.gameId} NOT IN (SELECT ${GamesTableColumns.gameId} FROM ${GAMES_TABLE})`,
      );
    }

    return true;
  } catch (error) {
    console.error('Database integrity check failed:', error);
    return false;
  }
};
