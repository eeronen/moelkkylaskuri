import * as SQLite from "expo-sqlite";

export const DATABASE_NAME = "gameDatabase.db";

let db: SQLite.SQLiteDatabase | null = null;

export const getGameDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
    if (db) {
        return db;
    }

    db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    return db;
};

export const PLAYERS_TABLE = "players";
export enum PlayersTableColumns {
    playerId = "player_id",
    name = "name",
}

export const GAMES_TABLE = "games";
export enum GamesTableColumns {
    gameId = "game_id",
    isFinished = "is_finished",
    dropFromThreeMisses = "drop_from_three_misses",
    createdAt = "created_at",
    finishedAt = "finished_at",
}

export const THROWS_TABLE = "throws";
export enum ThrowsTableColumns {
    throwId = "throw_id",
    playerId = "player_id",
    gameId = "game_id",
    points = "points",
}

export const PLACEMENTS_TABLE = "placements";
export enum PlacementsTableColumns {
    placementId = "placement_id",
    playerId = "player_id",
    gameId = "game_id",
    placement = "placement",
}
