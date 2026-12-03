import { ArrowUp, Bot, Check, Paperclip, Sparkles } from "lucide-react";

export function HomeConversationPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mx-0">
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-[2rem] bg-primary/10 blur-2xl"
      />
      <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/95 shadow-2xl shadow-primary/10">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="bg-primary-gradient flex size-10 items-center justify-center rounded-2xl text-primary-foreground shadow-md shadow-primary/20">
              <Bot aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">A conversation with Crimson</p>
              <p className="text-xs text-muted-foreground">A little more clarity, together</p>
            </div>
          </div>
          <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground">
            Preview
          </span>
        </div>

        <div className="space-y-5 px-4 py-6 sm:px-6 sm:py-7">
          <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-primary-gradient px-4 py-3 text-sm leading-6 text-primary-foreground shadow-md shadow-primary/10">
            I have a big idea but I&apos;m not sure where to start.
          </div>

          <div className="flex items-start gap-3">
            <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary-soft text-primary-text">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 rounded-2xl rounded-tl-md border border-border bg-background px-4 py-3.5 text-sm leading-6">
              <p>
                Every great project starts with a first step. Let&apos;s make
                yours feel simple:
              </p>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-primary-text" />
                  Describe what you want to make
                </li>
                <li className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-primary-text" />
                  Find one small first step
                </li>
                <li className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-primary-text" />
                  Build momentum from there
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pl-11">
            {["Brainstorm", "Make a plan", "Keep exploring"].map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-border bg-surface/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-background p-2">
            <button
              type="button"
              aria-label="Attachment preview"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground"
              disabled
            >
              <Paperclip aria-hidden="true" className="size-4" />
            </button>
            <span className="min-w-0 flex-1 truncate px-1 text-sm text-muted-foreground">
              Ask Crimson anything...
            </span>
            <span className="bg-primary-gradient flex size-9 shrink-0 items-center justify-center rounded-xl text-primary-foreground shadow-sm">
              <ArrowUp aria-hidden="true" className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            A helpful place to think out loud
          </p>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-lg sm:flex lg:-left-8">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
          <Sparkles aria-hidden="true" className="size-4" />
        </span>
        Thoughtful answers, saved for later
      </div>
    </div>
  );
}
