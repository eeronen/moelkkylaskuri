// Setup global Expo test environment
globalThis.__ExpoImportMetaRegistry = {};

// Polyfill structuredClone if not available (Node < 17)
if (typeof globalThis.structuredClone === "undefined") {
    globalThis.structuredClone = (obj: any) => JSON.parse(JSON.stringify(obj));
}

// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () =>
    require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// Mock database initialization functions
jest.mock("./src/Views/Database/utils/CreateDatabase", () => ({
    initializeDatabase: jest.fn(),
}));

jest.mock("./src/Views/Database/utils/DatabaseMaintenance", () => ({
    runMaintenanceIfNeeded: jest.fn(),
}));

// Mock expo-haptics
jest.mock("expo-haptics", () => ({
    impactAsync: jest.fn(),
    ImpactFeedbackStyle: {
        Light: "light",
        Medium: "medium",
        Heavy: "heavy",
    },
}));

// Mock expo-sqlite/kv-store (used by SettingsUtils singleton)
jest.mock("expo-sqlite/kv-store", () => ({
    SQLiteStorage: jest.fn().mockImplementation(() => ({
        getItemAsync: jest.fn().mockResolvedValue(null),
        setItemAsync: jest.fn().mockResolvedValue(undefined),
    })),
}));

// Mock expo-sqlite
jest.mock("expo-sqlite", () => ({
    openDatabaseAsync: jest.fn(),
    SQLiteDatabase: jest.fn(),
}));
