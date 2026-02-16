import {startGame, endActiveGames, getUnfinishedGame} from "../Games";
import {getGameDatabase} from "../utils/GameDatabase";
import {settingsUtils} from "../../SettingsUtils";

// Mock dependencies
jest.mock("../utils/GameDatabase");
jest.mock("../../SettingsUtils", () => ({
    settingsUtils: {
        getSettings: jest.fn(() => ({
            dropFromThreeMisses: true,
            dropTo25: true,
        })),
    },
}));

const mockExecuteSql = jest.fn();
const mockGetGameDatabase = getGameDatabase as jest.MockedFunction<
    typeof getGameDatabase
>;

describe("Games database operations", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (mockGetGameDatabase as jest.Mock).mockResolvedValue({
            executeSql: mockExecuteSql,
        });
    });

    describe("startGame", () => {
        it("Should insert a new game with correct settings", async () => {
            mockExecuteSql.mockResolvedValue([{insertId: 1}] as any);

            const gameId = await startGame();

            expect(mockExecuteSql).toHaveBeenCalledWith(
                expect.stringContaining("INSERT INTO games"),
                expect.arrayContaining([1, expect.any(Number)]),
            );
            expect(gameId).toBe(1);
        });

        it("Should use dropFromThreeMisses setting from settingsUtils", async () => {
            (settingsUtils.getSettings as jest.Mock).mockReturnValue({
                dropFromThreeMisses: false,
            });
            mockExecuteSql.mockResolvedValue([{insertId: 2}] as any);

            await startGame();

            expect(mockExecuteSql).toHaveBeenCalledWith(
                expect.any(String),
                expect.arrayContaining([0, expect.any(Number)]),
            );
        });

        it("Should include timestamp in created_at", async () => {
            const beforeTime = Date.now();
            mockExecuteSql.mockResolvedValue([{insertId: 1}] as any);

            await startGame();

            const callArgs = mockExecuteSql.mock.calls[0][1];
            const timestamp = callArgs[1];
            const afterTime = Date.now();

            expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
            expect(timestamp).toBeLessThanOrEqual(afterTime);
        });

        it("Should return the insertId", async () => {
            mockExecuteSql.mockResolvedValue([{insertId: 42}] as any);

            const result = await startGame();

            expect(result).toBe(42);
        });
    });

    describe("endActiveGames", () => {
        it("Should update unfinished games to finished", async () => {
            mockExecuteSql.mockResolvedValue([{}] as any);

            await endActiveGames();

            expect(mockExecuteSql).toHaveBeenCalledWith(
                expect.stringContaining("UPDATE games"),
                expect.arrayContaining([expect.any(Number)]),
            );
        });

        it("Should set is_finished to 1", async () => {
            mockExecuteSql.mockResolvedValue([{}] as any);

            await endActiveGames();

            const query = mockExecuteSql.mock.calls[0][0];
            expect(query).toContain("is_finished = 1");
        });

        it("Should only affect unfinished games", async () => {
            mockExecuteSql.mockResolvedValue([{}] as any);

            await endActiveGames();

            const query = mockExecuteSql.mock.calls[0][0];
            expect(query).toContain("WHERE is_finished = 0");
        });

        it("Should set finishedAt timestamp", async () => {
            const beforeTime = Date.now();
            mockExecuteSql.mockResolvedValue([{}] as any);

            await endActiveGames();

            const callArgs = mockExecuteSql.mock.calls[0][1];
            const timestamp = callArgs[0];
            const afterTime = Date.now();

            expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
            expect(timestamp).toBeLessThanOrEqual(afterTime);
        });
    });

    describe("getUnfinishedGame", () => {
        it("Should return null when no unfinished game exists", async () => {
            mockExecuteSql
                .mockResolvedValueOnce([{rows: {length: 0}}] as any) // games query
                .mockResolvedValueOnce([{rows: []}] as any); // players query

            const result = await getUnfinishedGame();

            expect(result).toBeNull();
        });

        it("Should query for unfinished game", async () => {
            mockExecuteSql
                .mockResolvedValueOnce([{rows: {length: 0}}] as any)
                .mockResolvedValueOnce([{rows: []}] as any);

            await getUnfinishedGame();

            expect(mockExecuteSql).toHaveBeenCalledWith(
                expect.stringContaining("WHERE is_finished = 0"),
            );
        });

        it("Should query for game with LIMIT 1", async () => {
            mockExecuteSql
                .mockResolvedValueOnce([{rows: {length: 0}}] as any)
                .mockResolvedValueOnce([{rows: []}] as any);

            await getUnfinishedGame();

            const query = mockExecuteSql.mock.calls[0][0];
            expect(query).toContain("LIMIT 1");
        });

        it("Should retrieve game settings", async () => {
            mockExecuteSql
                .mockResolvedValueOnce([
                    {
                        rows: {
                            length: 1,
                            item: () => ({
                                gameId: 5,
                                dropFromThreeMisses: 1,
                            }),
                        },
                    },
                ] as any)
                .mockResolvedValueOnce([{rows: {length: 0}}] as any)
                .mockResolvedValueOnce([{rows: {length: 0}}] as any);

            await getUnfinishedGame();

            const query = mockExecuteSql.mock.calls[0][0];
            expect(query).toContain("game_id");
            expect(query).toContain("drop_from_three_misses");
        });

        it("Should handle database errors gracefully", async () => {
            mockExecuteSql.mockRejectedValue(new Error("Database error"));

            const result = await getUnfinishedGame();

            expect(result).toBeNull();
        });

        // Note: Full integration testing of complex database operations with multiple
        // SQL queries would require a more sophisticated mocking setup or actual test database.
        // The tests above cover the basic SQL query structure, error handling, and connection logic.
    });

    describe("Database connection", () => {
        it("Should request database connection for all operations", async () => {
            mockExecuteSql.mockResolvedValue([{insertId: 1}] as any);

            await startGame();
            expect(mockGetGameDatabase).toHaveBeenCalled();

            await endActiveGames();
            expect(mockGetGameDatabase).toHaveBeenCalledTimes(2);

            mockExecuteSql.mockResolvedValue([{rows: {length: 0}}] as any);
            await getUnfinishedGame();
            expect(mockGetGameDatabase).toHaveBeenCalledTimes(3);
        });
    });
});
