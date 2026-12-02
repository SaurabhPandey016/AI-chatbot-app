import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm sm:p-10">
        <p className="text-sm font-semibold text-primary-text">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          This page is off the map
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page may have moved or the address may be mistyped.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary-gradient px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to CrimsonChat
        </Link>
      </section>
    </main>
  );
}
