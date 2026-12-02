import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <section className="w-full max-w-2xl rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm sm:p-12">
        <span className="bg-primary-gradient inline-flex rounded-full px-3 py-1 text-sm font-medium text-primary-foreground">
          CrimsonChat
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your workspace is ready.
        </h1>
        <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
          Account access is ready. Sign in or create an account to get started;
          conversation tools are coming next.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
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
        </div>
      </section>
    </main>
  );
}
