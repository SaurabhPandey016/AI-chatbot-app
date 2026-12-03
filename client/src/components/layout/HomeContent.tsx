"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { HomeConversationPreview } from "@/components/layout/HomeConversationPreview";
import { HomeFeatureGrid } from "@/components/layout/HomeFeatureGrid";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeContent() {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated" && user !== null;
  const isCheckingSession = status === "checking";

  return (
    <main className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-32 -z-10 h-[38rem] bg-primary-soft/45 blur-3xl"
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1fr_0.94fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface/80 px-3 py-1.5 text-sm font-medium text-primary-text shadow-sm">
            <Sparkles aria-hidden="true" className="size-4" />
            A calmer space for big ideas
          </div>

          <h1 className="mt-7 text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Make room for
            <span className="block bg-primary-gradient bg-clip-text pb-2 text-transparent">
              better thinking.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Meet your thoughtful AI companion. Explore ideas, untangle
            questions, and turn your next spark of inspiration into something
            real.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isCheckingSession ? (
              <Skeleton
                aria-label="Preparing your workspace"
                className="h-12 w-48 rounded-xl"
              />
            ) : (
              <Link
                href={isAuthenticated ? "/chat" : "/register"}
                className="bg-primary-gradient inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {isAuthenticated ? "Continue to your chats" : "Start chatting for free"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
            <Link
              href="#features"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface/80 px-5 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Explore CrimsonChat
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary" />
              Your conversations, organized
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary" />
              A space that feels like yours
            </span>
          </div>
          {!isAuthenticated && !isCheckingSession && (
            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>

        <HomeConversationPreview />
      </section>

      <HomeFeatureGrid />

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pb-28">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-surface px-6 py-10 shadow-xl shadow-primary/5 sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-36 size-80 rounded-full bg-primary-soft/60 blur-3xl"
          />
          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-text">
              Your next thought starts here
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Come curious. Leave with clarity.
            </h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Start a conversation whenever you&apos;re ready. CrimsonChat will
              help you work through it, one message at a time.
            </p>
          </div>
          {!isCheckingSession && (
            <Link
              href={isAuthenticated ? "/chat" : "/register"}
              className="bg-primary-gradient relative mt-7 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:mt-0"
            >
              {isAuthenticated ? "Open your chats" : "Create your free account"}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
