import {
    getGameDatabase,
    PLAYERS_TABLE,
    PlayersTableColumns,
    THROWS_TABLE,
    ThrowsTableColumns,
} from "./utils/GameDatabase";

const throwIds: number[] = [];

export const getThrowsForGame = async (gameId: number) => {
    console.log("missing implementation");
};

export const addThrow = async (
    playerName: string,
    activeGameId: number,
    points: number,
) => {
    try {
        const gameDatabase = await getGameDatabase();
        const playerIdResult = await gameDatabase.executeSql(
            `SELECT ${PlayersTableColumns.playerId} FROM ${PLAYERS_TABLE}
                WHERE ${PlayersTableColumns.name} = ?`,
            [playerName],
        );

        if (playerIdResult[0].rows.length === 0) {
            throw new Error(`Player ${playerName} not found in database`);
        }

        const playerId = playerIdResult[0].rows.item(0).player_id;
        const insertResult = await gameDatabase.executeSql(
            `INSERT INTO ${THROWS_TABLE}
                (${ThrowsTableColumns.gameId}, ${ThrowsTableColumns.playerId}, ${ThrowsTableColumns.points})
                VALUES (?, ?, ?)`,
            [activeGameId, playerId, points],
        );

        const insertId = insertResult[0].insertId;
        if (!insertId) {
            throw new Error("Failed to insert throw - no insert ID returned");
        }

        throwIds.push(insertId);
    } catch (error) {
        console.error("Failed to add throw to database:", error);
    }
};

export const undoLastThrow = async () => {
    try {
        const throwId = throwIds.pop();

        if (throwId === undefined) {
            console.warn("No throw to undo");
            return;
        }

        const gameDatabase = await getGameDatabase();
        await gameDatabase.executeSql(
            `DELETE FROM ${THROWS_TABLE}
            WHERE ${ThrowsTableColumns.throwId} = ?`,
            [throwId],
        );
    } catch (error) {
        console.error("Failed to undo throw:", error);
    }
};
