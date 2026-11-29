export interface HealthStatus {
  status: "ok";
}

export const getHealthStatus = (): HealthStatus => ({ status: "ok" });
