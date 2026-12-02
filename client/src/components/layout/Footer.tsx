import Link from "next/link";
import { BriefcaseBusiness, CodeXml, MessageCircle } from "lucide-react";
import { StatusBadge } from "@/components/status/StatusBadge";
import { CurrentYear } from "@/components/layout/CurrentYear";
import {
  APP_NAME,
  GITHUB_URL,
  LINKEDIN_URL,
} from "@/lib/public-config";

const productLinks = [
  { label: "Home", href: "/" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/register" },
];

const technologyNames = [
  "Next.js",
  "Express",
  "Socket.io",
  "Prisma",
  "Supabase",
  "Gemini",
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-6 lg:grid-cols-[1.3fr_0.7fr_1fr] lg:gap-12 lg:py-12">
        <div>
          <Link
            href="/"
            aria-label={`${APP_NAME} home`}
            className="inline-flex items-center gap-2 rounded-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="bg-primary-gradient flex size-8 items-center justify-center rounded-xl text-white">
              <MessageCircle aria-hidden="true" className="size-4" />
            </span>
            {APP_NAME}
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            A thoughtful space for clear, useful conversations with AI.
          </p>
        </div>

        <nav aria-label="Product links">
          <h2 className="text-sm font-semibold">Product</h2>
          <ul className="mt-3 space-y-2">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">Built with</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {technologyNames.map((technology) => (
              <li
                key={technology}
                className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
              >
                {technology}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between lg:col-span-3">
          <p className="text-sm text-muted-foreground">
            Built by{" "}
            <span className="font-medium text-foreground">
              Saurabh Pandey
            </span>
            , Full Stack Developer.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Saurabh Pandey on GitHub (opens in a new tab)"
              className="rounded-md text-muted-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <CodeXml aria-hidden="true" className="size-5" />
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Saurabh Pandey on LinkedIn (opens in a new tab)"
              className="rounded-md text-muted-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BriefcaseBusiness aria-hidden="true" className="size-5" />
            </a>
            <StatusBadge />
            <p className="text-xs text-muted-foreground">
              © <CurrentYear /> {APP_NAME}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
