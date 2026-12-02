"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/layout/Brand";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { StatusBadge } from "@/components/status/StatusBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { APP_NAME } from "@/lib/public-config";

export function Navbar() {
  const router = useRouter();
  const { status, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isAuthenticated = status === "authenticated" && user !== null;
  const canShowGuestLinks =
    status === "unauthenticated" || status === "unavailable";

  const handleLogout = async (): Promise<void> => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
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
    } finally {
      setIsLoggingOut(false);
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
            <>
              <Link
                href="/chat"
                className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                Chat
              </Link>
              <button
                type="button"
                onClick={openSettings}
                className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                Settings
              </button>
            </>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <StatusBadge />
          <ThemeToggle />
          {isAuthenticated && user ? (
            <AccountMenu
              name={user.name}
              email={user.email}
              isLoggingOut={isLoggingOut}
              onSettings={openSettings}
              onLogout={() => void handleLogout()}
            />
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
          <MobileNavigation
            isOpen={mobileMenuOpen}
            isAuthenticated={isAuthenticated}
            isLoggingOut={isLoggingOut}
            onOpenChange={setMobileMenuOpen}
            onSettings={openSettings}
            onLogout={() => void handleLogout()}
          />
        </div>
      </div>
    </header>
  );
}

function AccountMenu({
  name,
  email,
  isLoggingOut,
  onSettings,
  onLogout,
}: {
  name: string;
  email: string;
  isLoggingOut: boolean;
  onSettings: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="hidden md:block">
      <DropdownMenu>
        <DropdownMenuTrigger
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={`Account menu for ${name}`}
        >
          <UserRound aria-hidden="true" className="size-4" />
          <span className="max-w-28 truncate">{name}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{email}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onSettings}>
            <Settings aria-hidden="true" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onClick={onLogout}
          >
            {isLoggingOut ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            {isLoggingOut ? "Signing out..." : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
