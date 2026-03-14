/**
 * Integration tests for the full game flow.
 *
 * These tests render the top-level <Application> component (which switches
 * views based on Redux state) together with a real in-memory store, so every
 * layer from UI events down through Redux reducers is exercised.
 *
 * The database layer is mocked globally via testSetup.ts / jest.mock below,
 * so no SQLite I/O occurs during the test run.
 */

import {fireEvent, screen, waitFor} from "@testing-library/react-native";
import * as React from "react";

import {Application} from "../../../app/index";
import {render} from "../../../testUtils";
import {defaultTexts} from "../../Localization";
import {makeStore} from "../../store";
import {applicationActions} from "../../store/Application";
import {playersActions} from "../../store/Players";
import {scoreActions, ScoresState} from "../../store/Scores";
import {settingsUtils} from "../SettingsUtils";

// Silence expected console.error output from the DB-sync middleware when the
// mocked database rejects (intended behaviour in the test environment).
beforeAll(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterAll(() => {
    jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ALICE = "Alice";
const BOB = "Bob";

/** Store with two players waiting to start, positioned at PlayerSelection. */
function createBaseStore() {
    const store = makeStore();
    store.dispatch(playersActions.addPlayer(ALICE));
    store.dispatch(playersActions.addPlayer(BOB));
    return store;
}

/**
 * Store with two players already in the Play view.
 * Optionally pre-set each player's score using `oldGameResumed` so we can
 * test rule-edge-cases without having to throw many pins first.
 */
function createInGameStore(aliceScore = 0, bobScore = 0, currentThrower = 0) {
    const store = makeStore();
    store.dispatch(playersActions.addPlayer(ALICE));
    store.dispatch(playersActions.addPlayer(BOB));

    const gameState: ScoresState = {
        currentThrower,
        roundNumber: 0,
        playingPlayers: [
            {playerName: ALICE, throws: [], score: aliceScore, misses: 0},
            {playerName: BOB, throws: [], score: bobScore, misses: 0},
        ],
    };
    store.dispatch(scoreActions.oldGameResumed(gameState));
    store.dispatch(applicationActions.goToPlayingView());
    return store;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Game flow", () => {
    beforeEach(() => {
        // Pin settings to known defaults before each test.
        settingsUtils.showStartGameMessage = false;
        settingsUtils.dropFromThreeMisses = true;
        settingsUtils.dropTo25 = true;
    });

    afterEach(() => {
        // Restore defaults so changes in one test don't leak into the next.
        settingsUtils.showStartGameMessage = true;
        settingsUtils.dropFromThreeMisses = true;
        settingsUtils.dropTo25 = true;
    });

    // -----------------------------------------------------------------------
    // Player selection
    // -----------------------------------------------------------------------

    describe("Player selection", () => {
        it("shows the player selection screen on startup", () => {
            render(<Application />);
            expect(
                screen.getByText(defaultTexts.playerSelectionTitle),
            ).toBeTruthy();
        });

        it("pressing Start game navigates to the play view", () => {
            const store = createBaseStore();
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.startGame));
            expect(screen.getByText(defaultTexts.gameHeader)).toBeTruthy();
        });

        it("shows the start message screen when the setting is enabled", () => {
            settingsUtils.showStartGameMessage = true;
            const store = createBaseStore();
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.startGame));
            // startMessageHeader is not rendered in the view; check a label
            // that is uniquely present on the StartMessage screen instead.
            expect(screen.getByText(defaultTexts.gameSettings)).toBeTruthy();
        });
    });

    // -----------------------------------------------------------------------
    // Start message
    // -----------------------------------------------------------------------

    describe("Start message screen", () => {
        beforeEach(() => {
            settingsUtils.showStartGameMessage = true;
        });

        it("Start game button on start message navigates to play view", () => {
            const store = createBaseStore();
            render(<Application />, store);
            // First press → PlayerSelection → StartMessage
            fireEvent.press(screen.getByText(defaultTexts.startGame));
            // Second press → StartMessage → Playing
            fireEvent.press(screen.getByText(defaultTexts.startGame));
            expect(screen.getByText(defaultTexts.gameHeader)).toBeTruthy();
        });

        it("Back button on start message returns to player selection", () => {
            const store = createBaseStore();
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.startGame));
            fireEvent.press(screen.getByText(defaultTexts.back));
            expect(
                screen.getByText(defaultTexts.playerSelectionTitle),
            ).toBeTruthy();
        });
    });

    // -----------------------------------------------------------------------
    // Score tracking
    // -----------------------------------------------------------------------

    describe("Score tracking", () => {
        it("updates the current player's score when a pin button is pressed", () => {
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-7"));
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(7);
        });

        it("advances the turn to the next player after each throw", () => {
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-5"));
            expect(store.getState().scores.present.currentThrower).toBe(1);
        });

        it("a miss (0) does not change the score but increments miss counter", () => {
            const store = createInGameStore(20, 0);
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-0"));
            const alice = store.getState().scores.present.playingPlayers[0];
            expect(alice.score).toBe(20);
            expect(alice.misses).toBe(1);
        });

        it("score over 50 resets to 25 when dropTo25 is enabled", () => {
            const store = createInGameStore(45, 0);
            render(<Application />, store);
            // 45 + 7 = 52 > 50 → reset to 25
            fireEvent.press(screen.getByTestId("score-button-7"));
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(25);
        });

        it("score over 50 reverts to previous score when dropTo25 is disabled", () => {
            settingsUtils.dropTo25 = false;
            const store = createInGameStore(45, 0);
            render(<Application />, store);
            // 45 + 7 = 52 > 50 → revert to 45
            fireEvent.press(screen.getByTestId("score-button-7"));
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(45);
        });

        it("reaching exactly 50 marks the player as finished", () => {
            const store = createInGameStore(48, 0);
            render(<Application />, store);
            // 48 + 2 = 50 → finished
            fireEvent.press(screen.getByTestId("score-button-2"));
            expect(
                store.getState().scores.present.playingPlayers[0].finishedOn,
            ).toBeDefined();
        });

        it("three consecutive misses drops a player when dropFromThreeMisses is enabled", () => {
            const store = createInGameStore();
            render(<Application />, store);
            // Alternate: Alice miss, Bob throw, Alice miss, Bob throw, Alice miss
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 1 → Bob
            fireEvent.press(screen.getByTestId("score-button-5")); // Bob 5 → Alice
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 2 → Bob
            fireEvent.press(screen.getByTestId("score-button-5")); // Bob 5 → Alice
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 3 → dropped
            expect(
                store.getState().scores.present.playingPlayers[0].finishedOn,
            ).toBeDefined();
        });

        it("three misses does NOT drop a player when dropFromThreeMisses is disabled", () => {
            settingsUtils.dropFromThreeMisses = false;
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 1
            fireEvent.press(screen.getByTestId("score-button-5")); // Bob
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 2
            fireEvent.press(screen.getByTestId("score-button-5")); // Bob
            fireEvent.press(screen.getByTestId("score-button-0")); // Alice miss 3
            expect(
                store.getState().scores.present.playingPlayers[0].finishedOn,
            ).toBeUndefined();
        });
    });

    // -----------------------------------------------------------------------
    // Undo / Redo
    // -----------------------------------------------------------------------

    describe("Undo / Redo", () => {
        it("undo restores the score to before the last throw", () => {
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-7")); // Alice: 7
            fireEvent.press(screen.getByTestId("undo-button"));
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(0);
        });

        it("redo re-applies an undone throw", () => {
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByTestId("score-button-7")); // Alice: 7
            fireEvent.press(screen.getByTestId("undo-button")); // back to 0
            fireEvent.press(screen.getByTestId("redo-button")); // Alice: 7 again
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(7);
        });

        it("undo also restores the current thrower", () => {
            const store = createInGameStore();
            render(<Application />, store);
            // Throw for Alice → turn is now Bob's
            fireEvent.press(screen.getByTestId("score-button-3"));
            expect(store.getState().scores.present.currentThrower).toBe(1);
            // Undo → turn should revert to Alice
            fireEvent.press(screen.getByTestId("undo-button"));
            expect(store.getState().scores.present.currentThrower).toBe(0);
        });
    });

    // -----------------------------------------------------------------------
    // Navigation between views
    // -----------------------------------------------------------------------

    describe("Navigation", () => {
        it("End game button in play view navigates to results", () => {
            const store = createInGameStore();
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.endGameButton));
            expect(screen.getByText(defaultTexts.resultsHeader)).toBeTruthy();
        });

        it("all players finishing automatically navigates to results", async () => {
            const store = makeStore();
            store.dispatch(playersActions.addPlayer(ALICE));
            store.dispatch(playersActions.addPlayer(BOB));
            store.dispatch(
                scoreActions.oldGameResumed({
                    currentThrower: 0,
                    roundNumber: 0,
                    playingPlayers: [
                        {
                            playerName: ALICE,
                            throws: [],
                            score: 48,
                            misses: 0,
                        },
                        {
                            playerName: BOB,
                            throws: [],
                            score: 48,
                            misses: 0,
                        },
                    ],
                }),
            );
            store.dispatch(applicationActions.goToPlayingView());
            render(<Application />, store);

            fireEvent.press(screen.getByTestId("score-button-2")); // Alice → 50, done
            fireEvent.press(screen.getByTestId("score-button-2")); // Bob → 50, done → auto-end

            await waitFor(() => {
                expect(
                    screen.getByText(defaultTexts.resultsHeader),
                ).toBeTruthy();
            });
        });

        it("results screen shows both players", () => {
            const store = createInGameStore(30, 20);
            store.dispatch(applicationActions.endGame());
            render(<Application />, store);
            expect(screen.getByText(ALICE)).toBeTruthy();
            expect(screen.getByText(BOB)).toBeTruthy();
        });

        it("winner is shown with place 1 in results", () => {
            // Alice reaches 50 (finishes in round 0), Bob still at 20
            const store = makeStore();
            store.dispatch(playersActions.addPlayer(ALICE));
            store.dispatch(playersActions.addPlayer(BOB));
            store.dispatch(
                scoreActions.oldGameResumed({
                    currentThrower: 0,
                    roundNumber: 1,
                    playingPlayers: [
                        {
                            playerName: ALICE,
                            throws: [50],
                            score: 50,
                            misses: 0,
                            finishedOn: 0,
                        },
                        {
                            playerName: BOB,
                            throws: [20],
                            score: 20,
                            misses: 0,
                        },
                    ],
                }),
            );
            store.dispatch(applicationActions.endGame());
            render(<Application />, store);
            // The ranked list has the winner first — their row shows "1"
            const placeTexts = screen.getAllByText("1");
            expect(placeTexts.length).toBeGreaterThan(0);
        });

        it("Play again from results starts a fresh game", () => {
            const store = createInGameStore(30, 20);
            store.dispatch(applicationActions.endGame());
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.playAgain));
            expect(screen.getByText(defaultTexts.gameHeader)).toBeTruthy();
            // Scores are reset
            expect(
                store.getState().scores.present.playingPlayers[0].score,
            ).toBe(0);
        });

        it("Return to start from results goes back to player selection", () => {
            const store = createInGameStore();
            store.dispatch(applicationActions.endGame());
            render(<Application />, store);
            fireEvent.press(screen.getByText(defaultTexts.returnToStart));
            expect(
                screen.getByText(defaultTexts.playerSelectionTitle),
            ).toBeTruthy();
        });
    });
});
