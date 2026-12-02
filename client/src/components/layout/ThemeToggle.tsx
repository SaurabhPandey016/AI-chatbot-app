"use client";

import { useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import type { ThemeMode } from "@/types/api";

const subscribeToMount = (): (() => void) => () => {};
const getClientMountSnapshot = (): boolean => true;
const getServerMountSnapshot = (): boolean => false;

export function ThemeToggle() {
  const { resolvedTheme } = useTheme();
  const { updateSettings } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot,
  );
  const isDark = isMounted && resolvedTheme === "dark";
  const nextTheme: ThemeMode = isDark ? "LIGHT" : "DARK";
  const Icon = nextTheme === "LIGHT" ? Sun : Moon;

  const handleToggle = async (): Promise<void> => {
    setIsSaving(true);

    try {
      await updateSettings({ theme: nextTheme });
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Your theme preference could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${nextTheme.toLowerCase()} mode`}
      aria-pressed={isDark}
      title={`Switch to ${nextTheme.toLowerCase()} mode`}
      disabled={isSaving}
      onClick={() => void handleToggle()}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
