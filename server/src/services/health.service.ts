import { checkDatabaseConnection } from "../utils/dbCheck.js";

export interface HealthStatus {
  status: "ok";
}

export const getHealthStatus = async (): Promise<HealthStatus> => {
  await checkDatabaseConnection();
  return { status: "ok" };
};
