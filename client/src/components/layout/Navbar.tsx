"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { StatusBadge } from "@/components/status/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { APP_NAME } from "@/lib/public-config";

function Brand() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="bg-primary-gradient flex size-8 items-center justify-center rounded-xl text-white shadow-sm">
        <MessageCircle aria-hidden="true" className="size-4" />
      </span>
      <span className="text-sm font-bold tracking-tight sm:text-base">
        {APP_NAME}
      </span>
    </span>
  );
}

export function Navbar() {
  const router = useRouter();
  const { status, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = status === "authenticated" && user !== null;
  const canShowGuestLinks =
    status === "unauthenticated" || status === "unavailable";

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      setMobileMenuOpen(false);
      router.replace("/login");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "You could not be signed out. Please try again.",
      );
    }
  };

  const openSettings = (): void => {
    router.push("/settings");
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/80 bg-background/90 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          aria-label={`${APP_NAME} home`}
          className="rounded-xl text-foreground outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Brand />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            Home
          </Link>
          {isAuthenticated && (
            <button
              type="button"
              onClick={openSettings}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              Settings
            </button>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <StatusBadge />
          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="hidden md:block">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  aria-label={`Account menu for ${user.name}`}
                >
                  <UserRound aria-hidden="true" className="size-4" />
                  <span className="max-w-28 truncate">{user.name}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={openSettings}>
                    <Settings aria-hidden="true" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut aria-hidden="true" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            canShowGuestLinks && (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/login"
                  className="inline-flex h-7 items-center justify-center rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="bg-primary-gradient inline-flex h-7 items-center justify-center rounded-lg px-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Create account
                </Link>
              </div>
            )
          )}

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              className="inline-flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu aria-hidden="true" className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(20rem,85vw)] gap-0 border-border bg-surface p-0 text-text"
            >
              <SheetHeader className="border-b border-border p-5">
                <SheetTitle>
                  <Link href="/" onClick={() => setMobileMenuOpen(false)}>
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
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Home
                </Link>
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={openSettings}
                      className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <Settings aria-hidden="true" className="size-4" />
                      Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <LogOut aria-hidden="true" className="size-4" />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg px-3 py-3 text-sm font-medium text-primary hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-ring"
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
        </div>
      </div>
    </header>
  );
}
