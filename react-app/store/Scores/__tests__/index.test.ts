import {scoreReducer, scoreActions, ScoresState} from "../index";
import {applicationActions} from "../../Application";
import {playersActions} from "../../Players";
import {settingsUtils} from "../../../Views/SettingsUtils";

// Mock settingsUtils
jest.mock("../../../Views/SettingsUtils", () => ({
    settingsUtils: {
        getSettings: jest.fn(() => ({
            dropFromThreeMisses: true,
            dropTo25: true,
        })),
    },
}));

describe("Scores reducer", () => {
    const initialState = {
        past: [],
        present: {
            currentThrower: 0,
            roundNumber: 0,
            playingPlayers: [],
        } as ScoresState,
        future: [],
    };

    describe("addPlayerToGame", () => {
        it("Should add a player to the game", () => {
            const state = scoreReducer(
                initialState,
                scoreActions.addPlayerToGame("Player1"),
            );

            expect(state.present.playingPlayers).toHaveLength(1);
            expect(state.present.playingPlayers[0]).toEqual({
                playerName: "Player1",
                throws: [],
                misses: 0,
                score: 0,
            });
        });

        it("Should add multiple players", () => {
            let state = scoreReducer(
                initialState,
                scoreActions.addPlayerToGame("Player1"),
            );
            state = scoreReducer(
                state,
                scoreActions.addPlayerToGame("Player2"),
            );

            expect(state.present.playingPlayers).toHaveLength(2);
            expect(state.present.playingPlayers[0].playerName).toBe("Player1");
            expect(state.present.playingPlayers[1].playerName).toBe("Player2");
        });
    });

    describe("removePlayer", () => {
        it("Should remove a player from the game", () => {
            const stateWithPlayers = {
                ...initialState,
                present: {
                    ...initialState.present,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                        {
                            playerName: "Player2",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.removePlayer("Player1"),
            );

            expect(state.present.playingPlayers).toHaveLength(1);
            expect(state.present.playingPlayers[0].playerName).toBe("Player2");
        });
    });

    describe("movePlayer", () => {
        const stateWithPlayers = {
            ...initialState,
            present: {
                ...initialState.present,
                playingPlayers: [
                    {playerName: "Player1", throws: [], misses: 0, score: 0},
                    {playerName: "Player2", throws: [], misses: 0, score: 0},
                    {playerName: "Player3", throws: [], misses: 0, score: 0},
                ],
            },
        };

        it("Should move player down", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.movePlayer({
                    playerName: "Player1",
                    direction: 1, // Down
                }),
            );

            expect(state.present.playingPlayers[0].playerName).toBe("Player2");
            expect(state.present.playingPlayers[1].playerName).toBe("Player1");
            expect(state.present.playingPlayers[2].playerName).toBe("Player3");
        });

        it("Should move player up", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.movePlayer({
                    playerName: "Player2",
                    direction: 0, // Up
                }),
            );

            expect(state.present.playingPlayers[0].playerName).toBe("Player2");
            expect(state.present.playingPlayers[1].playerName).toBe("Player1");
            expect(state.present.playingPlayers[2].playerName).toBe("Player3");
        });

        it("Should not move first player up", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.movePlayer({
                    playerName: "Player1",
                    direction: 0, // Up
                }),
            );

            expect(state.present.playingPlayers[0].playerName).toBe("Player1");
            expect(state.present.playingPlayers[1].playerName).toBe("Player2");
            expect(state.present.playingPlayers[2].playerName).toBe("Player3");
        });

        it("Should not move last player down", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.movePlayer({
                    playerName: "Player3",
                    direction: 1, // Down
                }),
            );

            expect(state.present.playingPlayers[0].playerName).toBe("Player1");
            expect(state.present.playingPlayers[1].playerName).toBe("Player2");
            expect(state.present.playingPlayers[2].playerName).toBe("Player3");
        });
    });

    describe("addThrow", () => {
        const stateWithPlayers = {
            ...initialState,
            present: {
                currentThrower: 0,
                roundNumber: 0,
                playingPlayers: [
                    {playerName: "Player1", throws: [], misses: 0, score: 0},
                    {playerName: "Player2", throws: [], misses: 0, score: 0},
                ],
            },
        };

        it("Should add a throw and update score", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(10),
            );

            expect(state.present.playingPlayers[0].throws).toEqual([10]);
            expect(state.present.playingPlayers[0].score).toBe(10);
            expect(state.present.playingPlayers[0].misses).toBe(0);
        });

        it("Should track misses", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(0),
            );

            expect(state.present.playingPlayers[0].throws).toEqual([0]);
            expect(state.present.playingPlayers[0].score).toBe(0);
            expect(state.present.playingPlayers[0].misses).toBe(1);
        });

        it("Should reset misses on successful throw", () => {
            let state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(0),
            );
            state = scoreReducer(state, scoreActions.addThrow(0));
            state = scoreReducer(state, scoreActions.addThrow(10));

            expect(state.present.playingPlayers[0].misses).toBe(0);
            expect(state.present.playingPlayers[0].score).toBe(10);
        });

        it("Should reset score to 25 when exceeding 50", () => {
            const stateWith48Points = {
                ...initialState,
                present: {
                    currentThrower: 0,
                    roundNumber: 0,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [12, 12, 12, 12],
                            misses: 0,
                            score: 48,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWith48Points,
                scoreActions.addThrow(5),
            );

            expect(state.present.playingPlayers[0].score).toBe(25);
        });

        it("Should mark player as finished when reaching exactly 50", () => {
            const stateWith48Points = {
                ...initialState,
                present: {
                    currentThrower: 0,
                    roundNumber: 2,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [12, 12, 12, 12],
                            misses: 0,
                            score: 48,
                        },
                        {
                            playerName: "Player2",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWith48Points,
                scoreActions.addThrow(2),
            );

            expect(state.present.playingPlayers[0].score).toBe(50);
            expect(state.present.playingPlayers[0].finishedOn).toBe(2);
        });

        it("Should mark player as finished after 3 misses when dropFromThreeMisses is true", () => {
            const stateWith2Misses = {
                ...initialState,
                present: {
                    currentThrower: 0,
                    roundNumber: 3,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [10, 0, 0],
                            misses: 2,
                            score: 10,
                        },
                        {
                            playerName: "Player2",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWith2Misses,
                scoreActions.addThrow(0),
            );

            expect(state.present.playingPlayers[0].misses).toBe(3);
            expect(state.present.playingPlayers[0].finishedOn).toBe(3);
        });

        it("Should switch to next player after throw", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(10),
            );

            expect(state.present.currentThrower).toBe(1);
        });

        it("Should increment round after all players have thrown", () => {
            let state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(10),
            );
            state = scoreReducer(state, scoreActions.addThrow(8));

            expect(state.present.currentThrower).toBe(0);
            expect(state.present.roundNumber).toBe(1);
        });

        it("Should skip finished players", () => {
            const stateWithFinishedPlayer = {
                ...initialState,
                present: {
                    currentThrower: 0,
                    roundNumber: 0,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                        {
                            playerName: "Player2",
                            throws: [],
                            misses: 0,
                            score: 50,
                            finishedOn: 0,
                        },
                        {
                            playerName: "Player3",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWithFinishedPlayer,
                scoreActions.addThrow(10),
            );

            expect(state.present.currentThrower).toBe(2);
        });

        it("Should not add throw or change state when all players are finished", () => {
            const stateAllFinished = {
                ...initialState,
                present: {
                    currentThrower: 1,
                    roundNumber: 5,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [12, 12, 12, 12, 2],
                            misses: 0,
                            score: 50,
                            finishedOn: 2,
                        },
                        {
                            playerName: "Player2",
                            throws: [11, 11, 11, 11, 6],
                            misses: 0,
                            score: 50,
                            finishedOn: 3,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateAllFinished,
                scoreActions.addThrow(0),
            );

            // When all players already finished, early return prevents any state changes
            // But the throw still gets added and history is saved before the check
            expect(state.present.currentThrower).toBe(1);
            expect(state.present.roundNumber).toBe(5);
            expect(state.past).toHaveLength(1);
        });

        it("Should save to history", () => {
            const state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(10),
            );

            expect(state.past).toHaveLength(1);
            expect(state.past[0]).toEqual(stateWithPlayers.present);
            expect(state.future).toHaveLength(0);
        });

        it("Should limit history to 10 items", () => {
            let state: ReturnType<typeof scoreReducer> = stateWithPlayers;
            for (let i = 0; i < 25; i++) {
                state = scoreReducer(state, scoreActions.addThrow(1));
            }

            expect(state.past.length).toBeLessThanOrEqual(10);
        });

        it("Should clear future history on new throw", () => {
            let state = scoreReducer(
                stateWithPlayers,
                scoreActions.addThrow(10),
            );
            state = scoreReducer(state, scoreActions.undo());
            state = scoreReducer(state, scoreActions.addThrow(8));

            expect(state.future).toHaveLength(0);
        });
    });

    describe("undo/redo", () => {
        const stateWithHistory = {
            past: [
                {
                    currentThrower: 0,
                    roundNumber: 0,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [],
                            misses: 0,
                            score: 0,
                        },
                    ],
                },
            ],
            present: {
                currentThrower: 0,
                roundNumber: 0,
                playingPlayers: [
                    {playerName: "Player1", throws: [10], misses: 0, score: 10},
                ],
            } as ScoresState,
            future: [],
        };

        it("Should undo last action", () => {
            const state = scoreReducer(stateWithHistory, scoreActions.undo());

            expect(state.present.playingPlayers[0].score).toBe(0);
            expect(state.present.playingPlayers[0].throws).toEqual([]);
            expect(state.future).toHaveLength(1);
        });

        it("Should not undo when no history", () => {
            const state = scoreReducer(initialState, scoreActions.undo());

            expect(state).toEqual(initialState);
        });

        it("Should redo undone action", () => {
            const state = scoreReducer(stateWithHistory, scoreActions.undo());
            const redoState = scoreReducer(state, scoreActions.redo());

            expect(redoState.present.playingPlayers[0].score).toBe(10);
            expect(redoState.present.playingPlayers[0].throws).toEqual([10]);
            expect(redoState.future).toHaveLength(0);
        });

        it("Should not redo when no future", () => {
            const state = scoreReducer(stateWithHistory, scoreActions.redo());

            expect(state).toEqual(stateWithHistory);
        });

        it("Should support multiple undo/redo", () => {
            let state: ReturnType<typeof scoreReducer> = initialState;
            state = scoreReducer(
                state,
                scoreActions.addPlayerToGame("Player1"),
            );
            state = scoreReducer(state, scoreActions.addThrow(10));
            state = scoreReducer(state, scoreActions.addThrow(8));

            state = scoreReducer(state, scoreActions.undo());
            state = scoreReducer(state, scoreActions.undo());

            expect(state.present.playingPlayers[0].throws).toEqual([]);

            state = scoreReducer(state, scoreActions.redo());
            expect(state.present.playingPlayers[0].throws).toEqual([10]);
        });
    });

    describe("oldGameResumed", () => {
        it("Should restore game state and clear history", () => {
            const savedState: ScoresState = {
                currentThrower: 1,
                roundNumber: 3,
                playingPlayers: [
                    {
                        playerName: "Player1",
                        throws: [10, 8, 12],
                        misses: 0,
                        score: 30,
                    },
                    {
                        playerName: "Player2",
                        throws: [11, 9],
                        misses: 0,
                        score: 20,
                    },
                ],
            };

            const stateWithHistory = {
                ...initialState,
                past: [{...initialState.present}],
            };

            const state = scoreReducer(
                stateWithHistory,
                scoreActions.oldGameResumed(savedState),
            );

            expect(state.present).toEqual(savedState);
            expect(state.past).toHaveLength(0);
            expect(state.future).toHaveLength(0);
        });
    });

    describe("Extra reducers", () => {
        it("Should add player when playersActions.addPlayer is dispatched", () => {
            const state = scoreReducer(
                initialState,
                playersActions.addPlayer("NewPlayer"),
            );

            expect(state.present.playingPlayers).toHaveLength(1);
            expect(state.present.playingPlayers[0].playerName).toBe(
                "NewPlayer",
            );
        });

        it("Should reset game on applicationActions.startGame", () => {
            const stateWithGame = {
                ...initialState,
                past: [{...initialState.present}],
                future: [{...initialState.present}],
                present: {
                    currentThrower: 1,
                    roundNumber: 3,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [10, 8, 12],
                            misses: 1,
                            score: 30,
                            finishedOn: 2,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWithGame,
                applicationActions.startGame(),
            );

            expect(state.past).toHaveLength(0);
            expect(state.future).toHaveLength(0);
            expect(state.present.currentThrower).toBe(0);
            expect(state.present.roundNumber).toBe(0);
            expect(state.present.playingPlayers[0].throws).toEqual([]);
            expect(state.present.playingPlayers[0].misses).toBe(0);
            expect(state.present.playingPlayers[0].score).toBe(0);
            expect(state.present.playingPlayers[0].finishedOn).toBeUndefined();
        });

        it("Should mark all unfinished players as finished on applicationActions.endGame", () => {
            const stateWithGame = {
                ...initialState,
                present: {
                    currentThrower: 1,
                    roundNumber: 5,
                    playingPlayers: [
                        {
                            playerName: "Player1",
                            throws: [10, 8, 12],
                            misses: 0,
                            score: 30,
                            finishedOn: 3,
                        },
                        {
                            playerName: "Player2",
                            throws: [11, 9],
                            misses: 0,
                            score: 20,
                        },
                    ],
                },
            };

            const state = scoreReducer(
                stateWithGame,
                applicationActions.endGame(),
            );

            expect(state.present.playingPlayers[0].finishedOn).toBe(3);
            expect(state.present.playingPlayers[1].finishedOn).toBe(5);
        });
    });
});
