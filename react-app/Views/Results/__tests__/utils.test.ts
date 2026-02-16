import {getRankedPlayers} from "../utils";
import {ScoreItem} from "../../../store/Scores";

describe("Results utils - getRankedPlayers", () => {
    describe("Basic ranking", () => {
        it("Should rank players by score in descending order", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 30,
                    throws: [10, 8, 12],
                    misses: 0,
                },
                {
                    playerName: "Player2",
                    score: 45,
                    throws: [12, 11, 11, 11],
                    misses: 0,
                },
                {
                    playerName: "Player3",
                    score: 20,
                    throws: [8, 12],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].playerName).toBe("Player2");
            expect(ranked[0].place).toBe(1);
            expect(ranked[1].playerName).toBe("Player1");
            expect(ranked[1].place).toBe(2);
            expect(ranked[2].playerName).toBe("Player3");
            expect(ranked[2].place).toBe(3);
        });

        it("Should give same place to players with same score when finished on same round", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 30,
                    throws: [10, 8, 12],
                    misses: 0,
                    finishedOn: 2,
                },
                {
                    playerName: "Player2",
                    score: 30,
                    throws: [12, 6, 12],
                    misses: 0,
                    finishedOn: 2,
                },
                {
                    playerName: "Player3",
                    score: 20,
                    throws: [8, 12],
                    misses: 0,
                    finishedOn: 3,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].place).toBe(1);
            expect(ranked[1].place).toBe(1);
            // Place increments because different finishedOn round
            expect(ranked[2].place).toBe(2);
        });
    });

    describe("Winner with score 50", () => {
        it("Should rank player with score 50 as first", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Winner",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 1,
                },
                {
                    playerName: "Player2",
                    score: 45,
                    throws: [12, 11, 11, 11],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].playerName).toBe("Winner");
            expect(ranked[0].place).toBe(1);
            expect(ranked[0].score).toBe(50);
        });

        it("Should rank by finishedOn when multiple players have score 50", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Second",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 3,
                },
                {
                    playerName: "First",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 2,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].playerName).toBe("First");
            expect(ranked[0].place).toBe(1);
            expect(ranked[1].playerName).toBe("Second");
            expect(ranked[1].place).toBe(2);
        });

        it("Should give same place when finishing on same round with score 50", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 2,
                },
                {
                    playerName: "Player2",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 2,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].place).toBe(1);
            expect(ranked[1].place).toBe(1);
        });
    });

    describe("Dropped players (3 misses)", () => {
        it("Should rank dropped players last when dropFromThreeMisses is true", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Active",
                    score: 20,
                    throws: [8, 12],
                    misses: 1,
                },
                {
                    playerName: "Dropped",
                    score: 35,
                    throws: [12, 11, 12, 0, 0, 0],
                    misses: 3,
                    finishedOn: 2,
                },
            ];

            const ranked = getRankedPlayers(players, true);

            expect(ranked[0].playerName).toBe("Active");
            expect(ranked[0].place).toBe(1);
            expect(ranked[1].playerName).toBe("Dropped");
            expect(ranked[1].place).toBe(2);
        });

        it("Should rank dropped players by score when dropFromThreeMisses is false", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Active",
                    score: 20,
                    throws: [8, 12],
                    misses: 1,
                },
                {
                    playerName: "Dropped",
                    score: 35,
                    throws: [12, 11, 12, 0, 0, 0],
                    misses: 3,
                    finishedOn: 2,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].playerName).toBe("Dropped");
            expect(ranked[0].place).toBe(1);
            expect(ranked[1].playerName).toBe("Active");
            expect(ranked[1].place).toBe(2);
        });

        it("Should rank dropped players by finishedOn when both dropped", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "DroppedLater",
                    score: 25,
                    throws: [12, 11, 2, 0, 0, 0],
                    misses: 3,
                    finishedOn: 3,
                },
                {
                    playerName: "DroppedEarlier",
                    score: 30,
                    throws: [12, 12, 6, 0, 0, 0],
                    misses: 3,
                    finishedOn: 2,
                },
                {
                    playerName: "Active",
                    score: 20,
                    throws: [8, 12],
                    misses: 1,
                },
            ];

            const ranked = getRankedPlayers(players, true);

            // Active players come first
            expect(ranked[0].playerName).toBe("Active");
            // Among dropped, later finishes come first (reverse order)
            expect(ranked[1].playerName).toBe("DroppedLater");
            expect(ranked[1].place).toBe(2);
            expect(ranked[2].playerName).toBe("DroppedEarlier");
            expect(ranked[2].place).toBe(3);
        });

        it("Should give same place to players dropped on same round", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Dropped1",
                    score: 25,
                    throws: [12, 11, 2, 0, 0, 0],
                    misses: 3,
                    finishedOn: 2,
                },
                {
                    playerName: "Dropped2",
                    score: 30,
                    throws: [12, 12, 6, 0, 0, 0],
                    misses: 3,
                    finishedOn: 2,
                },
            ];

            const ranked = getRankedPlayers(players, true);

            expect(ranked[0].place).toBe(1);
            expect(ranked[1].place).toBe(1);
        });
    });

    describe("KPI calculations", () => {
        it("Should calculate average correctly", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 30,
                    throws: [10, 8, 12],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].average).toBe(10);
        });

        it("Should exclude misses from average calculation", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 30,
                    throws: [10, 0, 8, 0, 12],
                    misses: 2,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].average).toBe(10);
            expect(ranked[0].misses).toBe(2);
        });

        it("Should handle average with decimal places", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 35,
                    throws: [10, 11, 14],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].average).toBe(11.7);
        });

        it("Should return 0 average when all throws are misses", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 0,
                    throws: [0, 0, 0],
                    misses: 3,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].average).toBe(0);
        });

        it("Should count total misses correctly", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Player1",
                    score: 30,
                    throws: [10, 0, 0, 8, 12, 0],
                    misses: 3,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].misses).toBe(3);
        });
    });

    describe("Edge cases", () => {
        it("Should handle single player", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Solo",
                    score: 30,
                    throws: [10, 8, 12],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked).toHaveLength(1);
            expect(ranked[0].place).toBe(1);
        });

        it("Should handle player with no throws", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "NoThrows",
                    score: 0,
                    throws: [],
                    misses: 0,
                },
            ];

            const ranked = getRankedPlayers(players, false);

            expect(ranked[0].average).toBe(0);
            expect(ranked[0].misses).toBe(0);
        });

        it("Should handle complex mixed scenario", () => {
            const players: ScoreItem[] = [
                {
                    playerName: "Winner",
                    score: 50,
                    throws: [12, 12, 12, 12, 2],
                    misses: 0,
                    finishedOn: 2,
                },
                {
                    playerName: "Dropped",
                    score: 35,
                    throws: [12, 11, 12, 0, 0, 0],
                    misses: 3,
                    finishedOn: 3,
                },
                {
                    playerName: "Active1",
                    score: 30,
                    throws: [10, 8, 12],
                    misses: 0,
                    finishedOn: 4,
                },
                {
                    playerName: "Active2",
                    score: 30,
                    throws: [11, 7, 12],
                    misses: 0,
                    finishedOn: 4,
                },
            ];

            const ranked = getRankedPlayers(players, true);

            // Winner with score 50 is first
            expect(ranked[0].playerName).toBe("Winner");
            expect(ranked[0].place).toBe(1);
            // Active players with same score, same finishedOn
            expect(ranked[1].playerName).toBe("Active1");
            expect(ranked[1].place).toBe(2);
            expect(ranked[2].playerName).toBe("Active2");
            expect(ranked[2].place).toBe(2);
            // Dropped player comes last, place increments because previous wasn't dropped
            expect(ranked[3].playerName).toBe("Dropped");
            expect(ranked[3].place).toBe(3);
        });
    });
});
