"use client";

import { ArrowUpRight, CircleAlert } from "lucide-react";
import { useServiceStatusState } from "@/context/ServiceStatusContext";
import { DEMO_VIDEO_URL, LINKEDIN_URL } from "@/lib/public-config";
import type { ServiceStatus } from "@/types/service-status";

const bannerStyles: Record<ServiceStatus, string> = {
  live: "",
  "waking-up": "border-amber-500/25 bg-amber-500/5",
  offline: "border-red-500/25 bg-red-500/5",
};

export function StatusBanner() {
  const status = useServiceStatusState();

  if (status === "live") {
    return null;
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      className={`mx-auto mt-4 flex max-w-7xl flex-col gap-4 rounded-2xl border px-4 py-4 sm:mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:mx-auto ${bannerStyles[status]}`}
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          aria-hidden="true"
          className={`mt-0.5 size-5 shrink-0 ${
            status === "offline"
              ? "text-red-700 dark:text-red-300"
              : "text-amber-700 dark:text-amber-300"
          }`}
        />
        <div>
          <h2 className="text-sm font-semibold">
            {status === "offline"
              ? "CrimsonChat is temporarily unavailable"
              : "CrimsonChat is waking up"}
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
            This demo uses free hosting. The backend may take about a minute to
            wake, and the database may be paused. Your conversations will be
            available when the services recover.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 pl-8 sm:pl-0">
        {DEMO_VIDEO_URL && (
          <a
            href={DEMO_VIDEO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Watch demo video
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        )}
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Contact me on LinkedIn to resume the demo
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </aside>
  );
}
