"use client";

import { useServiceStatusState } from "@/context/ServiceStatusContext";
import type { ServiceStatus } from "@/types/service-status";

const statusStyles: Record<
  ServiceStatus,
  { label: string; className: string; dotClassName: string }
> = {
  live: {
    label: "Live",
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClassName: "bg-emerald-500",
  },
  "waking-up": {
    label: "Waking up",
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClassName: "animate-pulse bg-amber-500",
  },
  offline: {
    label: "Offline",
    className: "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300",
    dotClassName: "bg-red-500",
  },
};

export function StatusBadge() {
  const status = useServiceStatusState();
  const style = statusStyles[status];

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium sm:px-3 ${style.className}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${style.dotClassName}`}
      />
      <span>{style.label}</span>
    </span>
  );
}
