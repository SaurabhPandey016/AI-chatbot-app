import {
  Code2,
  MessageSquareText,
  Search,
  type LucideIcon,
} from "lucide-react";

const features: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: MessageSquareText,
    title: "Conversations that flow",
    description:
      "Watch helpful answers arrive as they are written, and keep the thread going naturally.",
  },
  {
    icon: Search,
    title: "Find your way back",
    description:
      "Your chat history stays organized, searchable, and ready whenever you need it.",
  },
  {
    icon: Code2,
    title: "Clarity in every format",
    description:
      "From readable Markdown to highlighted code, ideas stay easy to follow.",
  },
];

export function HomeFeatureGrid() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="border-y border-border/70 bg-surface/55"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-text">
            Made for your momentum
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Less friction. More discovery.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Everything you need to turn a passing question into a useful
            conversation.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article
              key={title}
              className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-text transition group-hover:scale-105">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="text-xs font-semibold tracking-[0.15em] text-muted-foreground/70">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
