import {createListenerMiddleware} from "@reduxjs/toolkit";
import {scoreActions} from ".";
import {StoreState} from "..";
import {addThrow, undoLastThrow} from "../../Views/Database/Throws";

export const syncThrowsToDatabase = createListenerMiddleware();

syncThrowsToDatabase.startListening({
    actionCreator: scoreActions.addThrow,
    effect: async (action, listenerAPI) => {
        const currentThrower = (listenerAPI.getState() as StoreState).scores
            .present.currentThrower;
        const playerName = (listenerAPI.getState() as StoreState).scores.present
            .playingPlayers[currentThrower].playerName;
        const gameId = (listenerAPI.getState() as StoreState).application
            .currentGameId;
        try {
            addThrow(playerName, gameId, action.payload);
        } catch (error) {
            console.error(
                `Could not add throw ${action.payload} from ${playerName} to database`,
            );
            console.error(error);
        }
    },
});

syncThrowsToDatabase.startListening({
    actionCreator: scoreActions.undo,
    effect: async action => {
        try {
            undoLastThrow();
        } catch (error) {
            console.error(`Could not undo last throw in database`);
            console.error(error);
        }
    },
});

syncThrowsToDatabase.startListening({
    actionCreator: scoreActions.redo,
    effect: async (action, listenerAPI) => {
        const redoPlayerIndex = (listenerAPI.getState() as StoreState).scores
            .future[0].currentThrower;
        const redoPlayerName = (listenerAPI.getState() as StoreState).scores
            .present.playingPlayers[redoPlayerIndex].playerName;
        const gameId = (listenerAPI.getState() as StoreState).application
            .currentGameId;
        const points = (
            listenerAPI.getState() as StoreState
        ).scores.future[0].playingPlayers[redoPlayerIndex].throws.at(-1);

        if (points === undefined) {
            console.error("Could not read points for redone throw");
            return;
        }
        try {
            addThrow(redoPlayerName, gameId, points);
        } catch (error) {
            console.error(`Could redo throw ${points} from ${redoPlayerName}`);
            console.error(error);
        }
    },
});
