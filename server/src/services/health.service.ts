import { checkDatabaseConnection } from "../utils/dbCheck.js";
import { logger } from "../utils/logger.js";

export interface HealthStatus {
  server: "up";
  database: "up" | "down";
  time: string;
}

// Keep health checks available when Supabase pauses or becomes unreachable.
export const getHealthStatus = async (): Promise<HealthStatus> => {
  let database: HealthStatus["database"] = "up";

  try {
    await checkDatabaseConnection();
  } catch (error) {
    database = "down";
    logger.warn("Health check could not reach the database.", {
      error: error instanceof Error ? error.name : "Unknown error",
    });
  }

  return {
    server: "up",
    database,
    time: new Date().toISOString(),
  };
};
