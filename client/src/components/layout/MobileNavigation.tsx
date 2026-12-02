"use client";

import Link from "next/link";
import {
  LoaderCircle,
  LogOut,
  Menu,
  Settings,
} from "lucide-react";
import { Brand } from "@/components/layout/Brand";
import { StatusBadge } from "@/components/status/StatusBadge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNavigation({
  isOpen,
  isAuthenticated,
  isLoggingOut,
  onOpenChange,
  onSettings,
  onLogout,
}: {
  isOpen: boolean;
  isAuthenticated: boolean;
  isLoggingOut: boolean;
  onOpenChange: (open: boolean) => void;
  onSettings: () => void;
  onLogout: () => void;
}) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger
        className="inline-flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
      >
        <Menu aria-hidden="true" className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(20rem,85vw)] gap-0 border-border bg-surface p-0 text-text"
      >
        <SheetHeader className="border-b border-border p-5">
          <SheetTitle>
            <Link href="/" onClick={() => onOpenChange(false)}>
              <Brand />
            </Link>
          </SheetTitle>
          <SheetDescription>
            Your thoughtful space for AI conversations.
          </SheetDescription>
        </SheetHeader>
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 p-4"
        >
          <Link
            href="/"
            onClick={() => onOpenChange(false)}
            className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            Home
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                href="/chat"
                onClick={() => onOpenChange(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                Chat
              </Link>
              <button
                type="button"
                onClick={onSettings}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Settings aria-hidden="true" className="size-4" />
                Settings
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={onLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
              >
                {isLoggingOut ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <LogOut aria-hidden="true" className="size-4" />
                )}
                {isLoggingOut ? "Signing out..." : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => onOpenChange(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => onOpenChange(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-primary-text hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-ring"
              >
                Create account
              </Link>
            </>
          )}
        </nav>
        <div className="mt-auto border-t border-border p-4">
          <StatusBadge />
        </div>
      </SheetContent>
    </Sheet>
  );
}
