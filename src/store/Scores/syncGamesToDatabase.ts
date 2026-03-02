import {createListenerMiddleware} from "@reduxjs/toolkit";
import {StoreState} from "..";
import {endActiveGames, startGame} from "../../Views/Database/Games";
import {PlayerPlacement, savePlacements} from "../../Views/Database/Placements";
import {getRankedPlayers} from "../../Views/Results/utils";
import {settingsUtils} from "../../Views/SettingsUtils";
import {applicationActions} from "../Application";

export const syncGamesToDatabase = createListenerMiddleware();

syncGamesToDatabase.startListening({
    actionCreator: applicationActions.startGame,
    effect: async (action, listenerAPI) => {
        try {
            await endActiveGames();
            const gameId = await startGame();
            listenerAPI.dispatch(applicationActions.setCurrentGameId(gameId));
        } catch (error) {
            console.error(`Could not start new game in database`);
            console.error(error);
        }
    },
});

syncGamesToDatabase.startListening({
    actionCreator: applicationActions.endGame,
    effect: async (action, listenerAPI) => {
        try {
            const state = listenerAPI.getState() as StoreState;
            const gameId = state.application.currentGameId;
            const players = state.scores.present.playingPlayers;

            if (gameId === -1) {
                console.warn("No active game ID when ending game");
                return;
            }

            // Use existing ranking logic from Results view
            const {dropFromThreeMisses} = settingsUtils.getSettings();
            const rankedPlayers = getRankedPlayers(
                players,
                dropFromThreeMisses,
            );

            // Convert to placements format
            const placements: PlayerPlacement[] = rankedPlayers.map(player => ({
                playerName: player.playerName,
                placement: player.place,
                score: player.score,
            }));

            await savePlacements(gameId, placements);
            await endActiveGames();
        } catch (error) {
            console.error("Could not save game placements to database");
            console.error(error);
        }
    },
});
