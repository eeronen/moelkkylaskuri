import * as SQLite from 'expo-sqlite';

export const DATABASE_NAME = 'gameDatabase.db';

let database: SQLite.SQLiteDatabase | null = null;

export const getGameDatabase = () => {
  if (!database) {
    database = SQLite.openDatabaseSync(DATABASE_NAME);
  }
  return database;
};

export const PLAYERS_TABLE = 'players';
export const enum PlayersTableColumns {
  playerId = 'player_id',
  name = 'name',
}

export const GAMES_TABLE = 'games';
export const enum GamesTableColumns {
  gameId = 'game_id',
  isFinished = 'is_finished',
  dropFromThreeMisses = 'drop_from_three_misses',
  createdAt = 'created_at',
  finishedAt = 'finished_at',
}

export const THROWS_TABLE = 'throws';
export const enum ThrowsTableColumns {
  throwId = 'throw_id',
  playerId = 'player_id',
  gameId = 'game_id',
  points = 'points',
}

export const PLACEMENTS_TABLE = 'placements';
export const enum PlacementsTableColumns {
  placementId = 'placement_id',
  playerId = 'player_id',
  gameId = 'game_id',
  placement = 'placement',
}
