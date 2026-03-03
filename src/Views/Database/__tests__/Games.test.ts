import {settingsUtils} from "../../SettingsUtils";
import {endActiveGames, getUnfinishedGame, startGame} from "../Games";
import {getGameDatabase} from "../utils/GameDatabase";

// Mock dependencies
jest.mock("../utils/GameDatabase");
jest.mock("../../SettingsUtils", () => ({
    settingsUtils: {
        getSettings: jest.fn(() => ({
            dropFromThreeMisses: true,
            dropTo25: true,
            colorTheme: "light",
            useLargerFontSize: false,
            showStartGameMessage: true,
            language: "default",
        })),
    },
}));

const mockRunAsync = jest.fn();
const mockGetAllAsync = jest.fn();
const mockGetGameDatabase = getGameDatabase as jest.MockedFunction<
    typeof getGameDatabase
>;

describe("Games database operations", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (mockGetGameDatabase as jest.Mock).mockResolvedValue({
            runAsync: mockRunAsync,
            getAllAsync: mockGetAllAsync,
        });
    });

    describe("startGame", () => {
        it("Should insert a new game with correct settings", async () => {
            mockRunAsync.mockResolvedValue({lastInsertRowId: 1});

            const gameId = await startGame();

            expect(mockRunAsync).toHaveBeenCalledWith(
                expect.stringContaining("INSERT INTO games"),
                expect.arrayContaining([1, expect.any(Number)]),
            );
            expect(gameId).toBe(1);
        });

        it("Should use dropFromThreeMisses setting from settingsUtils", async () => {
            (settingsUtils.getSettings as jest.Mock).mockReturnValue({
                dropFromThreeMisses: false,
                dropTo25: true,
                colorTheme: "light",
                useLargerFontSize: false,
                showStartGameMessage: true,
                language: "default",
            });
            mockRunAsync.mockResolvedValue({lastInsertRowId: 2});

            await startGame();

            expect(mockRunAsync).toHaveBeenCalledWith(
                expect.any(String),
                expect.arrayContaining([0, expect.any(Number)]),
            );
        });

        it("Should include timestamp in created_at", async () => {
            const beforeTime = Date.now();
            mockRunAsync.mockResolvedValue({lastInsertRowId: 1});

            await startGame();

            const callArgs = mockRunAsync.mock.calls[0][1];
            const timestamp = callArgs[1];
            const afterTime = Date.now();

            expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
            expect(timestamp).toBeLessThanOrEqual(afterTime);
        });

        it("Should return the lastInsertRowId", async () => {
            mockRunAsync.mockResolvedValue({lastInsertRowId: 42});

            const result = await startGame();

            expect(result).toBe(42);
        });
    });

    describe("endActiveGames", () => {
        it("Should update unfinished games to finished", async () => {
            mockRunAsync.mockResolvedValue({changes: 1});

            await endActiveGames();

            expect(mockRunAsync).toHaveBeenCalledWith(
                expect.stringContaining("UPDATE games"),
                expect.arrayContaining([expect.any(Number)]),
            );
        });

        it("Should set is_finished to 1", async () => {
            mockRunAsync.mockResolvedValue({changes: 1});

            await endActiveGames();

            const query = mockRunAsync.mock.calls[0][0];
            expect(query).toContain("is_finished = 1");
        });

        it("Should only affect unfinished games", async () => {
            mockRunAsync.mockResolvedValue({changes: 1});

            await endActiveGames();

            const query = mockRunAsync.mock.calls[0][0];
            expect(query).toContain("WHERE is_finished = 0");
        });

        it("Should set finishedAt timestamp", async () => {
            const beforeTime = Date.now();
            mockRunAsync.mockResolvedValue({changes: 1});

            await endActiveGames();

            const callArgs = mockRunAsync.mock.calls[0][1];
            const timestamp = callArgs[0];
            const afterTime = Date.now();

            expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
            expect(timestamp).toBeLessThanOrEqual(afterTime);
        });
    });

    describe("getUnfinishedGame", () => {
        it("Should return null when no unfinished game exists", async () => {
            mockGetAllAsync.mockResolvedValue([]);

            const result = await getUnfinishedGame();

            expect(result).toBeNull();
        });

        it("Should query for unfinished game", async () => {
            mockGetAllAsync.mockResolvedValue([]);

            await getUnfinishedGame();

            expect(mockGetAllAsync).toHaveBeenCalledWith(
                expect.stringContaining("WHERE is_finished = 0"),
            );
        });

        it("Should query for game with LIMIT 1", async () => {
            mockGetAllAsync.mockResolvedValue([]);

            await getUnfinishedGame();

            const query = mockGetAllAsync.mock.calls[0][0];
            expect(query).toContain("LIMIT 1");
        });

        it("Should retrieve game settings", async () => {
            mockGetAllAsync
                .mockResolvedValueOnce([
                    {
                        gameId: 5,
                        dropFromThreeMisses: 1,
                    },
                ])
                .mockResolvedValueOnce([]);

            await getUnfinishedGame();

            const query = mockGetAllAsync.mock.calls[0][0];
            expect(query).toContain("gameId");
            expect(query).toContain("dropFromThreeMisses");
        });

        it("Should retrieve throws for the game", async () => {
            mockGetAllAsync
                .mockResolvedValueOnce([
                    {
                        gameId: 5,
                        dropFromThreeMisses: 1,
                    },
                ])
                .mockResolvedValueOnce([
                    {playerName: "Player1", points: 10},
                    {playerName: "Player2", points: 8},
                ]);

            const result = await getUnfinishedGame();

            expect(result).toEqual({
                gameId: 5,
                throws: [
                    {playerName: "Player1", points: 10},
                    {playerName: "Player2", points: 8},
                ],
            });
        });

        it("Should return game with empty throws array when no throws exist", async () => {
            mockGetAllAsync
                .mockResolvedValueOnce([
                    {
                        gameId: 3,
                        dropFromThreeMisses: 0,
                    },
                ])
                .mockResolvedValueOnce([]);

            const result = await getUnfinishedGame();

            expect(result).toEqual({
                gameId: 3,
                throws: [],
            });
        });

        it("Should handle database errors gracefully", async () => {
            mockGetAllAsync.mockRejectedValue(new Error("Database error"));

            const result = await getUnfinishedGame();

            expect(result).toBeNull();
        });

        it("Should include player name with each throw", async () => {
            mockGetAllAsync
                .mockResolvedValueOnce([
                    {
                        gameId: 7,
                        dropFromThreeMisses: 1,
                    },
                ])
                .mockResolvedValueOnce([
                    {playerName: "Alice", points: 12},
                    {playerName: "Bob", points: 11},
                    {playerName: "Alice", points: 10},
                ]);

            const result = await getUnfinishedGame();

            expect(result?.throws).toEqual([
                {playerName: "Alice", points: 12},
                {playerName: "Bob", points: 11},
                {playerName: "Alice", points: 10},
            ]);
        });
    });

    describe("Database connection", () => {
        it("Should request database connection for all operations", async () => {
            mockRunAsync.mockResolvedValue({lastInsertRowId: 1});

            await startGame();
            expect(mockGetGameDatabase).toHaveBeenCalled();

            await endActiveGames();
            expect(mockGetGameDatabase).toHaveBeenCalledTimes(2);

            mockGetAllAsync.mockResolvedValue([]);
            await getUnfinishedGame();
            expect(mockGetGameDatabase).toHaveBeenCalledTimes(3);
        });
    });
});
