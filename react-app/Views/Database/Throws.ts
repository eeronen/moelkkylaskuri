import {
  getGameDatabase,
  PLAYERS_TABLE,
  PlayersTableColumns,
  THROWS_TABLE,
  ThrowsTableColumns,
} from './utils/GameDatabase';

const throwIds: number[] = [];

export const getThrowsForGame = async (gameId: number) => {
  console.log('missing implementation');
};

export const addThrow = (
  playerName: string,
  activeGameId: number,
  points: number,
) => {
  try {
    const gameDatabase = getGameDatabase();
    const playerIdResult = gameDatabase.getFirstSync<{ player_id: number }>(
      `SELECT ${PlayersTableColumns.playerId} FROM ${PLAYERS_TABLE}
                WHERE ${PlayersTableColumns.name} = ?`,
      [playerName],
    );

    if (!playerIdResult) {
      throw new Error(`Player ${playerName} not found in database`);
    }

    const playerId = playerIdResult.player_id;
    const insertResult = gameDatabase.runSync(
      `INSERT INTO ${THROWS_TABLE}
                (${ThrowsTableColumns.gameId}, ${ThrowsTableColumns.playerId}, ${ThrowsTableColumns.points})
                VALUES (?, ?, ?)`,
      [activeGameId, playerId, points],
    );

    const insertId = insertResult.lastInsertRowId;
    if (!insertId) {
      throw new Error('Failed to insert throw - no insert ID returned');
    }

    throwIds.push(insertId);
  } catch (error) {
    console.error('Failed to add throw to database:', error);
  }
};

export const undoLastThrow = () => {
  try {
    const throwId = throwIds.pop();

    if (throwId === undefined) {
      console.warn('No throw to undo');
      return;
    }

    const gameDatabase = getGameDatabase();
    gameDatabase.runSync(
      `DELETE FROM ${THROWS_TABLE}
            WHERE ${ThrowsTableColumns.throwId} = ?`,
      [throwId],
    );
  } catch (error) {
    console.error('Failed to undo throw:', error);
  }
};
