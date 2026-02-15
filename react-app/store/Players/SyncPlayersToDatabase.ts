import {createListenerMiddleware} from "@reduxjs/toolkit";
import {playersActions} from ".";
import {
    addPlayer,
    changePlayerName,
    deletePlayer,
} from "../../Views/Database/Players";

export const syncPlayersToDatabase = createListenerMiddleware();

syncPlayersToDatabase.startListening({
    actionCreator: playersActions.addPlayer,
    effect: async action => {
        if (action.payload === undefined) {
            return;
        }
        try {
            addPlayer(action.payload);
        } catch (error) {
            console.error(`Could not add player ${action.payload} to database`);
        }
    },
});

syncPlayersToDatabase.startListening({
    actionCreator: playersActions.removePlayer,
    effect: async action => {
        try {
            console.log("deleting player", action.payload);
            deletePlayer(action.payload);
        } catch (error) {
            console.error(
                `Could not delete player ${action.payload} from database`,
            );
        }
    },
});

syncPlayersToDatabase.startListening({
    actionCreator: playersActions.renamePlayer,
    effect: async action => {
        try {
            changePlayerName(action.payload.oldName, action.payload.newName);
        } catch (error) {
            console.error(
                `Could not change player ${action.payload.oldName} name to ${action.payload.newName} in database`,
            );
        }
    },
});
