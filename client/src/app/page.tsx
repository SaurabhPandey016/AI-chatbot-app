export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <section className="w-full max-w-2xl rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm sm:p-12">
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          CrimsonChat
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your workspace is ready.
        </h1>
        <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
          The application scaffold is in place. Chat, accounts, and AI features
          will be added in the next steps.
        </p>
      </section>
    </main>
  );
}
