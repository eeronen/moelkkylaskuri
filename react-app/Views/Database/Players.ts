import {
  getGameDatabase,
  PLAYERS_TABLE,
  PlayersTableColumns,
  THROWS_TABLE,
  ThrowsTableColumns,
  PLACEMENTS_TABLE,
  PlacementsTableColumns,
} from './utils/GameDatabase';

export const getPlayers = () => {
  const players: string[] = [];
  try {
    const gameDatabase = getGameDatabase();
    const results = gameDatabase.getAllSync<{ name: string }>(
      `SELECT ${PlayersTableColumns.name} FROM ${PLAYERS_TABLE};`,
    );
    for (const result of results) {
      players.push(result.name);
    }
  } catch (error) {
    console.error('Could not read players from database:', error);
  }
  return players;
};

export const addPlayer = (playerName: string) => {
  try {
    const gameDatabase = getGameDatabase();
    gameDatabase.runSync(
      `INSERT INTO ${PLAYERS_TABLE} (${PlayersTableColumns.name})
                VALUES (?);`,
      [playerName],
    );
  } catch (error) {
    console.error(`Could not add player ${playerName} to database:`, error);
  }
};

export const deletePlayer = (playerName: string) => {
  try {
    const gameDatabase = getGameDatabase();
    gameDatabase.runSync(
      `DELETE FROM ${PLAYERS_TABLE}
                WHERE ${PlayersTableColumns.name} = ?;`,
      [playerName],
    );
  } catch (error) {
    console.error(
      `Could not delete player ${playerName} from database:`,
      error,
    );
  }
};

export const changePlayerName = (oldName: string, newName: string) => {
  try {
    const gameDatabase = getGameDatabase();
    gameDatabase.runSync(
      `UPDATE ${PLAYERS_TABLE}
                SET ${PlayersTableColumns.name} = ?
                WHERE ${PlayersTableColumns.name} = ?;`,
      [newName, oldName],
    );
  } catch (error) {
    console.error(
      `Could not change player ${oldName} name to ${newName} in database:`,
      error,
    );
  }
};

/**
 * Delete players who have never played a game
 */
export const pruneUnusedPlayers = () => {
  try {
    const gameDatabase = getGameDatabase();

    // Find players with no throws
    const unusedPlayers = gameDatabase.getAllSync<{
      player_id: number;
      name: string;
    }>(
      `SELECT ${PlayersTableColumns.playerId}, ${PlayersTableColumns.name}
             FROM ${PLAYERS_TABLE}
             WHERE ${PlayersTableColumns.playerId} NOT IN (
                 SELECT DISTINCT ${ThrowsTableColumns.playerId} FROM ${THROWS_TABLE}
             )`,
    );

    const deletedPlayers: string[] = [];
    for (const player of unusedPlayers) {
      deletedPlayers.push(player.name);

      gameDatabase.runSync(
        `DELETE FROM ${PLAYERS_TABLE} WHERE ${PlayersTableColumns.playerId} = ?`,
        [player.player_id],
      );
    }

    if (deletedPlayers.length > 0) {
      console.log(
        `Pruned ${deletedPlayers.length} unused players:`,
        deletedPlayers,
      );
    }

    return deletedPlayers;
  } catch (error) {
    console.error('Error pruning unused players:', error);
    return [];
  }
};
