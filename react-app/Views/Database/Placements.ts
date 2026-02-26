import {
  getGameDatabase,
  PLACEMENTS_TABLE,
  PlacementsTableColumns,
  PLAYERS_TABLE,
  PlayersTableColumns,
} from './utils/GameDatabase';

export interface PlayerPlacement {
  playerName: string;
  placement: number;
  score: number;
}

export const savePlacements = (
  gameId: number,
  placements: PlayerPlacement[],
) => {
  try {
    const gameDatabase = getGameDatabase();

    for (const { playerName, placement } of placements) {
      // Get player ID
      const playerIdResult = gameDatabase.getFirstSync<{ player_id: number }>(
        `SELECT ${PlayersTableColumns.playerId} FROM ${PLAYERS_TABLE}
                    WHERE ${PlayersTableColumns.name} = ?`,
        [playerName],
      );

      if (!playerIdResult) {
        console.error(`Player ${playerName} not found when saving placements`);
        continue;
      }

      const playerId = playerIdResult.player_id;

      // Insert placement
      gameDatabase.runSync(
        `INSERT INTO ${PLACEMENTS_TABLE}
                    (${PlacementsTableColumns.gameId}, ${PlacementsTableColumns.playerId}, ${PlacementsTableColumns.placement})
                    VALUES (?, ?, ?)`,
        [gameId, playerId, placement],
      );
    }
  } catch (error) {
    console.error('Error saving placements:', error);
  }
};

export const getPlayerStatistics = (playerName: string) => {
  try {
    const gameDatabase = getGameDatabase();

    const result = gameDatabase.getFirstSync<{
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

    if (!result) {
      return null;
    }

    return {
      gamesPlayed: result.gamesPlayed,
      wins: result.wins,
      avgPlacement: result.avgPlacement,
    };
  } catch (error) {
    console.error('Error getting player statistics:', error);
    return null;
  }
};
