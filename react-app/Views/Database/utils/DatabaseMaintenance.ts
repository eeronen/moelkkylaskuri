import {deleteOldGames, verifyDatabaseIntegrity} from "../Games";
import {pruneUnusedPlayers} from "../Players";

export interface MaintenanceResult {
    success: boolean;
    deletedGames?: number;
    prunedPlayers?: string[];
    integrityCheck?: boolean;
    errors?: string[];
}

/**
 * Run database maintenance tasks
 * Should be called periodically (e.g., on app start or monthly)
 */
export const runDatabaseMaintenance = async (): Promise<MaintenanceResult> => {
    const result: MaintenanceResult = {
        success: true,
        errors: [],
    };

    try {
        // Check database integrity first
        console.log("Running database integrity check...");
        result.integrityCheck = await verifyDatabaseIntegrity();

        if (!result.integrityCheck) {
            result.errors?.push("Database integrity check failed");
        }

        // Delete old games (keep last 100 finished games)
        console.log("Cleaning up old games...");
        try {
            await deleteOldGames(180); // Keep 180 days
            console.log("Old games cleanup completed");
        } catch (error) {
            result.errors?.push(`Failed to delete old games: ${error}`);
            console.error(error);
        }

        // Prune unused players
        console.log("Pruning unused players...");
        try {
            result.prunedPlayers = await pruneUnusedPlayers();
            console.log("Unused players pruned");
        } catch (error) {
            result.errors?.push(`Failed to prune players: ${error}`);
            console.error(error);
        }

        if (result.errors && result.errors.length > 0) {
            result.success = false;
        }

        console.log("Database maintenance completed", result);
        return result;
    } catch (error) {
        console.error("Database maintenance failed:", error);
        return {
            success: false,
            errors: [`Critical maintenance error: ${error}`],
        };
    }
};

/**
 * Get last maintenance run timestamp from AsyncStorage
 */
export const getLastMaintenanceTimestamp = async (): Promise<number | null> => {
    try {
        const AsyncStorage =
            require("@react-native-async-storage/async-storage").default;
        const timestamp = await AsyncStorage.getItem("lastDatabaseMaintenance");
        return timestamp ? parseInt(timestamp, 10) : null;
    } catch (error) {
        console.error("Failed to get last maintenance timestamp:", error);
        return null;
    }
};

/**
 * Save maintenance run timestamp to AsyncStorage
 */
export const saveMaintenanceTimestamp = async (): Promise<void> => {
    try {
        const AsyncStorage =
            require("@react-native-async-storage/async-storage").default;
        await AsyncStorage.setItem(
            "lastDatabaseMaintenance",
            Date.now().toString(),
        );
    } catch (error) {
        console.error("Failed to save maintenance timestamp:", error);
    }
};

/**
 * Check if maintenance should run (once per month)
 */
export const shouldRunMaintenance = async (): Promise<boolean> => {
    const lastRun = await getLastMaintenanceTimestamp();
    if (!lastRun) return true;

    const oneMonth = 30 * 24 * 60 * 60 * 1000;
    return Date.now() - lastRun > oneMonth;
};

/**
 * Run maintenance if needed (call this on app start)
 */
export const runMaintenanceIfNeeded = async (): Promise<void> => {
    try {
        if (await shouldRunMaintenance()) {
            console.log("Running scheduled database maintenance...");
            await runDatabaseMaintenance();
            await saveMaintenanceTimestamp();
        } else {
            console.log("Database maintenance not needed yet");
        }
    } catch (error) {
        console.error("Scheduled maintenance check failed:", error);
    }
};
