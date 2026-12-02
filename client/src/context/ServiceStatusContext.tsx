"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useServiceStatus } from "@/hooks/useServiceStatus";
import type { ServiceStatus } from "@/types/service-status";

const ServiceStatusContext = createContext<ServiceStatus | undefined>(
  undefined,
);

export function ServiceStatusProvider({ children }: { children: ReactNode }) {
  const status = useServiceStatus();

  return (
    <ServiceStatusContext.Provider value={status}>
      {children}
    </ServiceStatusContext.Provider>
  );
}

export function useServiceStatusState(): ServiceStatus {
  const status = useContext(ServiceStatusContext);

  if (!status) {
    throw new Error(
      "useServiceStatusState must be used within a ServiceStatusProvider.",
    );
  }

  return status;
}
