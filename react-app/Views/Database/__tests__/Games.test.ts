import { startGame, endActiveGames, getUnfinishedGame } from '../Games';
import { getGameDatabase } from '../utils/GameDatabase';
import { settingsUtils } from '../../SettingsUtils';

// Mock dependencies
jest.mock('../utils/GameDatabase');
jest.mock('../../SettingsUtils', () => ({
  settingsUtils: {
    getSettings: jest.fn(() => ({
      dropFromThreeMisses: true,
      dropTo25: true,
    })),
  },
}));

const mockRunSync = jest.fn();
const mockGetAllSync = jest.fn();
const mockGetFirstSync = jest.fn();
const mockGetGameDatabase = getGameDatabase as jest.MockedFunction<
  typeof getGameDatabase
>;

describe('Games database operations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockGetGameDatabase as jest.Mock).mockReturnValue({
      runSync: mockRunSync,
      getAllSync: mockGetAllSync,
      getFirstSync: mockGetFirstSync,
    });
  });

  describe('startGame', () => {
    it('Should insert a new game with correct settings', () => {
      mockRunSync.mockReturnValue({ lastInsertRowId: 1 } as any);

      const gameId = startGame();

      expect(mockRunSync).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO games'),
        expect.arrayContaining([1, expect.any(Number)]),
      );
      expect(gameId).toBe(1);
    });

    it('Should use dropFromThreeMisses setting from settingsUtils', () => {
      (settingsUtils.getSettings as jest.Mock).mockReturnValue({
        dropFromThreeMisses: false,
      });
      mockRunSync.mockReturnValue({ lastInsertRowId: 2 } as any);

      startGame();

      expect(mockRunSync).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([0, expect.any(Number)]),
      );
    });

    it('Should include timestamp in created_at', () => {
      const beforeTime = Date.now();
      mockRunSync.mockReturnValue({ lastInsertRowId: 1 } as any);

      startGame();

      const callArgs = mockRunSync.mock.calls[0][1];
      const timestamp = callArgs[1];
      const afterTime = Date.now();

      expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(timestamp).toBeLessThanOrEqual(afterTime);
    });

    it('Should return the lastInsertRowId', () => {
      mockRunSync.mockReturnValue({ lastInsertRowId: 42 } as any);

      const result = startGame();

      expect(result).toBe(42);
    });
  });

  describe('endActiveGames', () => {
    it('Should update unfinished games to finished', () => {
      mockRunSync.mockReturnValue({} as any);

      endActiveGames();

      expect(mockRunSync).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE games'),
        expect.arrayContaining([expect.any(Number)]),
      );
    });

    it('Should set is_finished to 1', () => {
      mockRunSync.mockReturnValue({} as any);

      endActiveGames();

      const query = mockRunSync.mock.calls[0][0];
      expect(query).toContain('is_finished = 1');
    });

    it('Should only affect unfinished games', () => {
      mockRunSync.mockReturnValue({} as any);

      endActiveGames();

      const query = mockRunSync.mock.calls[0][0];
      expect(query).toContain('WHERE is_finished = 0');
    });

    it('Should set finishedAt timestamp', () => {
      const beforeTime = Date.now();
      mockRunSync.mockReturnValue({} as any);

      endActiveGames();

      const callArgs = mockRunSync.mock.calls[0][1];
      const timestamp = callArgs[0];
      const afterTime = Date.now();

      expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(timestamp).toBeLessThanOrEqual(afterTime);
    });
  });

  describe('getUnfinishedGame', () => {
    it('Should return null when no unfinished game exists', () => {
      mockGetAllSync.mockReturnValue([]); // games query

      const result = getUnfinishedGame();

      expect(result).toBeNull();
    });

    it('Should query for unfinished game', () => {
      mockGetAllSync.mockReturnValue([]);

      getUnfinishedGame();

      expect(mockGetAllSync).toHaveBeenCalledWith(
        expect.stringContaining('WHERE is_finished = 0'),
      );
    });

    it('Should query for game with LIMIT 1', () => {
      mockGetAllSync.mockReturnValue([]);

      getUnfinishedGame();

      const query = mockGetAllSync.mock.calls[0][0];
      expect(query).toContain('LIMIT 1');
    });

    it('Should retrieve game settings', () => {
      mockGetAllSync
        .mockReturnValueOnce([
          {
            gameId: 5,
            dropFromThreeMisses: 1,
          },
        ])
        .mockReturnValueOnce([]);

      getUnfinishedGame();

      const query = mockGetAllSync.mock.calls[0][0];
      expect(query).toContain('game_id');
      expect(query).toContain('drop_from_three_misses');
    });

    it('Should handle database errors gracefully', () => {
      mockGetAllSync.mockImplementation(() => {
        throw new Error('Database error');
      });

      const result = getUnfinishedGame();

      expect(result).toBeNull();
    });

    // Note: Full integration testing of complex database operations with multiple
    // SQL queries would require a more sophisticated mocking setup or actual test database.
    // The tests above cover the basic SQL query structure, error handling, and connection logic.
  });

  describe('Database connection', () => {
    it('Should request database connection for all operations', () => {
      mockRunSync.mockReturnValue({ lastInsertRowId: 1 } as any);

      startGame();
      expect(mockGetGameDatabase).toHaveBeenCalled();

      endActiveGames();
      expect(mockGetGameDatabase).toHaveBeenCalledTimes(2);

      mockGetAllSync.mockReturnValue([]);
      getUnfinishedGame();
      expect(mockGetGameDatabase).toHaveBeenCalledTimes(3);
    });
  });
});
