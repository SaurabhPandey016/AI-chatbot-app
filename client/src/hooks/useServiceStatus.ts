"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  SERVICE_STATUS_POLL_INTERVAL_MS,
  SERVICE_STATUS_SLOW_REQUEST_MS,
} from "@/lib/constants";
import type { ServiceStatus } from "@/types/service-status";

export function useServiceStatus(): ServiceStatus {
  const [status, setStatus] = useState<ServiceStatus>("waking-up");

  useEffect(() => {
    let isMounted = true;
    let requestInFlight = false;
    let pollTimer: number | null = null;
    let slowRequestTimer: number | null = null;

    const checkStatus = async (): Promise<void> => {
      if (!isMounted || document.hidden || requestInFlight) {
        return;
      }

      requestInFlight = true;
      slowRequestTimer = window.setTimeout(() => {
        if (isMounted) {
          setStatus("waking-up");
        }
      }, SERVICE_STATUS_SLOW_REQUEST_MS);

      try {
        const health = await api.health.get();
        if (isMounted) {
          setStatus(
            health.server === "up" && health.database === "up"
              ? "live"
              : "offline",
          );
        }
      } catch {
        if (isMounted) {
          setStatus("offline");
        }
      } finally {
        if (slowRequestTimer !== null) {
          window.clearTimeout(slowRequestTimer);
          slowRequestTimer = null;
        }
        requestInFlight = false;
      }
    };

    const stopPolling = (): void => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const startPolling = (): void => {
      if (document.hidden || pollTimer !== null) {
        return;
      }

      void checkStatus();
      pollTimer = window.setInterval(
        () => void checkStatus(),
        SERVICE_STATUS_POLL_INTERVAL_MS,
      );
    };

    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        stopPolling();
        return;
      }

      startPolling();
    };

    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (slowRequestTimer !== null) {
        window.clearTimeout(slowRequestTimer);
      }
    };
  }, []);

  return status;
}
