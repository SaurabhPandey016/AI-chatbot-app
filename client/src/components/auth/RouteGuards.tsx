"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function AuthLoadingSkeleton() {
  return (
    <main
      aria-label="Checking your session"
      aria-busy="true"
      className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-5 py-16"
    >
      <section className="w-full space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <Skeleton className="h-7 w-40 rounded-full" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </section>
    </main>
  );
}

function AuthUnavailable({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-5 py-16">
      <section
        role="alert"
        className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
      >
        <AlertCircle aria-hidden="true" className="size-6 text-primary-text" />
        <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t reach CrimsonChat</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {message ?? "The server may be waking up. Try again in a moment."}
        </p>
        <Button className="mt-5" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      </section>
    </main>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status, error, refreshAuth } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [router, status]);

  if (status === "unavailable") {
    return <AuthUnavailable message={error} onRetry={() => void refreshAuth()} />;
  }

  if (status !== "authenticated") {
    return <AuthLoadingSkeleton />;
  }

  return children;
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/chat");
    }
  }, [router, status]);

  if (status === "authenticated" || status === "checking") {
    return <AuthLoadingSkeleton />;
  }

  // Keep the sign-in form available so users can retry as soon as a sleeping API wakes.
  return children;
}
