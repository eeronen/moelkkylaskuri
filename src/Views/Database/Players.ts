import {
    getGameDatabase,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
} from "./utils/GameDatabase";

export const getPlayers = async () => {
    const players: string[] = [];
    try {
        const gameDatabase = await getGameDatabase();
        const results = await gameDatabase.getAllAsync<{name: string}>(
            `SELECT ${PlayersTableColumns.name} as name FROM ${PLAYERS_TABLE};`,
        );
        for (const result of results) {
            players.push(result.name);
        }
    } catch (error) {
        console.error("Could not read players from database:", error);
    }
    return players;
};

export const addPlayer = async (playerName: string) => {
    try {
        const gameDatabase = await getGameDatabase();
        await gameDatabase.runAsync(
            `INSERT INTO ${PLAYERS_TABLE} (${PlayersTableColumns.name})
                VALUES (?);`,
            [playerName],
        );
    } catch (error) {
        console.error(`Could not add player ${playerName} to database:`, error);
    }
};

export const deletePlayer = async (playerName: string) => {
    try {
        const gameDatabase = await getGameDatabase();
        await gameDatabase.runAsync(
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

export const changePlayerName = async (oldName: string, newName: string) => {
    try {
        const gameDatabase = await getGameDatabase();
        await gameDatabase.runAsync(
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
export const pruneUnusedPlayers = async () => {
    try {
        const gameDatabase = await getGameDatabase();

        // Find players with no throws
        const unusedPlayersResult = await gameDatabase.getAllAsync<{
            playerId: number;
            name: string;
        }>(
            `SELECT ${PlayersTableColumns.playerId} as playerId, ${PlayersTableColumns.name} as name
             FROM ${PLAYERS_TABLE}
             WHERE ${PlayersTableColumns.playerId} NOT IN (
                 SELECT DISTINCT ${ThrowsTableColumns.playerId} FROM ${THROWS_TABLE}
             )`,
        );

        const deletedPlayers: string[] = [];
        for (const player of unusedPlayersResult) {
            deletedPlayers.push(player.name);

            await gameDatabase.runAsync(
                `DELETE FROM ${PLAYERS_TABLE} WHERE ${PlayersTableColumns.playerId} = ?`,
                [player.playerId],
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
        console.error("Error pruning unused players:", error);
        return [];
    }
};
