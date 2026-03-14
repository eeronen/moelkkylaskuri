import {createListenerMiddleware} from "@reduxjs/toolkit";
import {scoreActions} from ".";
import {StoreState} from "..";
import {addThrow, undoLastThrow} from "../../Views/Database/Throws";

export const syncThrowsToDatabase = createListenerMiddleware();

syncThrowsToDatabase.startListening({
    actionCreator: scoreActions.addThrow,
    effect: async (action, listenerAPI) => {
        // getOriginalState() gives the state *before* the reducer ran —
        // currentThrower has not yet advanced, so we get the correct thrower.
        const currentThrower = (listenerAPI.getOriginalState() as StoreState)
            .scores.present.currentThrower;
        const playerName = (listenerAPI.getOriginalState() as StoreState).scores
            .present.playingPlayers[currentThrower].playerName;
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
        // Before redo: present = pre-throw state, future[0] = post-throw state.
        // getOriginalState() gives that pre-redo snapshot.
        const originalState = listenerAPI.getOriginalState() as StoreState;
        const redoPlayerIndex = originalState.scores.present.currentThrower;
        const redoPlayerName =
            originalState.scores.present.playingPlayers[redoPlayerIndex]
                .playerName;
        const gameId = originalState.application.currentGameId;
        const points =
            originalState.scores.future[0].playingPlayers[
                redoPlayerIndex
            ].throws.at(-1);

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
