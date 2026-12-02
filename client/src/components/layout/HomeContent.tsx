"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeContent() {
  const { status } = useAuth();

  if (status === "checking") {
    return (
      <div aria-label="Checking your session" aria-busy="true" className="mt-7">
        <Skeleton className="h-5 w-72 max-w-full" />
        <Skeleton className="mt-7 h-10 w-36 rounded-xl" />
      </div>
    );
  }

  const isAuthenticated = status === "authenticated";

  return (
    <>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
        {isAuthenticated
          ? "Welcome back. Your chat is ready."
          : "Your workspace is ready."}
      </h1>
      <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
        {isAuthenticated
          ? "Continue a conversation or start a new one with your AI assistant."
          : "Ask questions, explore ideas, and keep your conversations together. Sign in or create an account to get started."}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        {isAuthenticated ? (
          <Link
            href="/chat"
            className="bg-primary-gradient inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open chat
          </Link>
        ) : (
          <>
            <Link
              href="/register"
              className="bg-primary-gradient inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </>
  );
}
