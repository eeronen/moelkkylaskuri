import {configureStore} from "@reduxjs/toolkit";
import {useDispatch, useSelector} from "react-redux";
import {applicationReducer} from "./Application";
import {playersReducer} from "./Players";
import {syncPlayersToDatabase} from "./Players/SyncPlayersToDatabase";
import {scoreReducer} from "./Scores";
import {syncThrowsToDatabase} from "./Scores/SyncThrowsToDatabase";
import {syncGamesToDatabase} from "./Scores/syncGamesToDatabase";

export const makeStore = () =>
    configureStore({
        reducer: {
            application: applicationReducer,
            players: playersReducer,
            scores: scoreReducer,
        },
        middleware: defaultMiddleware =>
            defaultMiddleware().prepend(
                syncPlayersToDatabase.middleware,
                syncThrowsToDatabase.middleware,
                syncGamesToDatabase.middleware,
            ),
    });

export const store = makeStore();

export type StoreState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppSelector = useSelector<StoreState>;
export const useAppDispatch = useDispatch<AppDispatch>;
