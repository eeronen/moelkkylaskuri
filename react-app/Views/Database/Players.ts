import {
    getGameDatabase,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
    PLACEMENTS_TABLE,
    PlacementsTableColumns,
} from "./utils/GameDatabase";

export const getPlayers = async () => {
    const players: string[] = [];
    try {
        const gameDatabase = await getGameDatabase();
        const results = await gameDatabase.executeSql(
            `SELECT ${PlayersTableColumns.name} FROM ${PLAYERS_TABLE};`,
        );
        for (const result of results) {
            for (let index = 0; index < result.rows.length; index++) {
                players.push(result.rows.item(index).name);
            }
        }
    } catch (error) {
        console.error("Could not read players from database:", error);
    }
    return players;
};

export const addPlayer = async (playerName: string) => {
    try {
        const gameDatabase = await getGameDatabase();
        await gameDatabase.executeSql(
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
        await gameDatabase.executeSql(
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
        await gameDatabase.executeSql(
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
        const unusedPlayersResult = await gameDatabase.executeSql(
            `SELECT ${PlayersTableColumns.playerId}, ${PlayersTableColumns.name}
             FROM ${PLAYERS_TABLE}
             WHERE ${PlayersTableColumns.playerId} NOT IN (
                 SELECT DISTINCT ${ThrowsTableColumns.playerId} FROM ${THROWS_TABLE}
             )`,
        );

        const deletedPlayers: string[] = [];
        for (let i = 0; i < unusedPlayersResult[0].rows.length; i++) {
            const player = unusedPlayersResult[0].rows.item(i);
            deletedPlayers.push(player.name);

            await gameDatabase.executeSql(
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
        console.error("Error pruning unused players:", error);
        return [];
    }
};
