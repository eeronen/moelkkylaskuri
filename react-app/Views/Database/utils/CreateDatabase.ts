import {
    getGameDatabase,
    GAMES_TABLE,
    GamesTableColumns,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
    PLACEMENTS_TABLE,
    PlacementsTableColumns,
} from "./GameDatabase";

export const initializeDatabase = async () => {
    const gameDataBase = await getGameDatabase();
    await gameDataBase.executeSql("PRAGMA foreign_keys = ON;");
    /*
    await gameDataBase.executeSql(
        `DROP TABLE IF EXISTS ${PLAYERS_TABLE};
        DROP TABLE IF EXISTS ${GAMES_TABLE};
        DROP TABLE IF EXISTS ${THROWS_TABLE};
        DROP TABLE IF EXISTS ${PLACEMENTS_TABLE};`,
    );
    */
    await createPlayersTable();
    await createGamesTable();
    await createThrowsTable();
    await createPlacementsTable();
    await migrateDatabase();
};

const createPlayersTable = async () => {
    const gameDatabase = await getGameDatabase();
    await gameDatabase.executeSql(`
        CREATE TABLE IF NOT EXISTS ${PLAYERS_TABLE} (
            ${PlayersTableColumns.playerId} INTEGER PRIMARY KEY AUTOINCREMENT,
            ${PlayersTableColumns.name} TEXT NOT NULL
        );`);
};

const createGamesTable = async () => {
    const gameDatabase = await getGameDatabase();
    await gameDatabase.executeSql(`
        CREATE TABLE IF NOT EXISTS ${GAMES_TABLE} (
            ${GamesTableColumns.gameId} INTEGER PRIMARY KEY AUTOINCREMENT,
            ${GamesTableColumns.isFinished} BOOLEAN,
            ${GamesTableColumns.dropFromThreeMisses} BOOLEAN,
            ${GamesTableColumns.createdAt} INTEGER NOT NULL,
            ${GamesTableColumns.finishedAt} INTEGER
        );`);
};

const createThrowsTable = async () => {
    const gameDatabase = await getGameDatabase();
    await gameDatabase.executeSql(`
        CREATE TABLE IF NOT EXISTS ${THROWS_TABLE} (
            ${ThrowsTableColumns.throwId} INTEGER PRIMARY KEY AUTOINCREMENT,
            ${ThrowsTableColumns.playerId} INTEGER NOT NULL,
            ${ThrowsTableColumns.gameId} INTEGER NOT NULL,
            ${ThrowsTableColumns.points} INTEGER NOT NULL,
            FOREIGN KEY (${ThrowsTableColumns.playerId})
                REFERENCES ${PLAYERS_TABLE}(${PlayersTableColumns.playerId}),
            FOREIGN KEY (${ThrowsTableColumns.gameId})
                REFERENCES ${GAMES_TABLE}(${GamesTableColumns.gameId})
        );`);
};

const createPlacementsTable = async () => {
    const gameDatabase = await getGameDatabase();
    await gameDatabase.executeSql(`
        CREATE TABLE IF NOT EXISTS ${PLACEMENTS_TABLE} (
            ${PlacementsTableColumns.placementId} INTEGER PRIMARY KEY AUTOINCREMENT,
            ${PlacementsTableColumns.playerId} INTEGER NOT NULL,
            ${PlacementsTableColumns.gameId} INTEGER NOT NULL,
            ${PlacementsTableColumns.placement} INTEGER NOT NULL,
            FOREIGN KEY (${PlacementsTableColumns.playerId})
                REFERENCES ${PLAYERS_TABLE}(${PlayersTableColumns.playerId}),
            FOREIGN KEY (${PlacementsTableColumns.gameId})
                REFERENCES ${GAMES_TABLE}(${GamesTableColumns.gameId})
        );`);
};

/**
 * Handle database migrations for existing installations
 */
const migrateDatabase = async () => {
    const gameDatabase = await getGameDatabase();

    try {
        // Check if games table has timestamp columns
        const tableInfo = await gameDatabase.executeSql(
            `PRAGMA table_info(${GAMES_TABLE});`,
        );

        const hasCreatedAt = tableInfo[0].rows
            .raw()
            .some((col: any) => col.name === GamesTableColumns.createdAt);
        const hasFinishedAt = tableInfo[0].rows
            .raw()
            .some((col: any) => col.name === GamesTableColumns.finishedAt);

        // Add columns if they don't exist
        if (!hasCreatedAt) {
            console.log("Adding created_at column to games table");
            await gameDatabase.executeSql(
                `ALTER TABLE ${GAMES_TABLE} ADD COLUMN ${GamesTableColumns.createdAt} INTEGER;`,
            );

            // Set default timestamps for existing games (use game_id as proxy for age)
            await gameDatabase.executeSql(
                `UPDATE ${GAMES_TABLE}
                 SET ${GamesTableColumns.createdAt} = ?
                 WHERE ${GamesTableColumns.createdAt} IS NULL;`,
                [Date.now()],
            );
        }

        if (!hasFinishedAt) {
            console.log("Adding finished_at column to games table");
            await gameDatabase.executeSql(
                `ALTER TABLE ${GAMES_TABLE} ADD COLUMN ${GamesTableColumns.finishedAt} INTEGER;`,
            );

            // Set finished_at for already finished games
            await gameDatabase.executeSql(
                `UPDATE ${GAMES_TABLE}
                 SET ${GamesTableColumns.finishedAt} = ${GamesTableColumns.createdAt}
                 WHERE ${GamesTableColumns.isFinished} = 1
                   AND ${GamesTableColumns.finishedAt} IS NULL;`,
            );
        }

        console.log("Database migration completed successfully");
    } catch (error) {
        console.error("Database migration failed:", error);
    }
};
