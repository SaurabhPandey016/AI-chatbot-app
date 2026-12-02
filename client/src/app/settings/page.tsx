"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import { LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/RouteGuards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { CHATBOT_NAME_MAX_LENGTH } from "@/lib/constants";
import type { ThemeMode } from "@/types/api";

const isThemeMode = (value: string): value is ThemeMode =>
  value === "LIGHT" || value === "DARK" || value === "SYSTEM";

function SettingsForm() {
  const { setTheme } = useTheme();
  const { refreshSettings, updateSettings } = useAuth();
  const [chatbotName, setChatbotName] = useState("Crimson");
  const [themeMode, setThemeMode] = useState<ThemeMode>("SYSTEM");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedThemeRef = useRef<ThemeMode>("SYSTEM");
  const hasUnsavedThemeRef = useRef(false);

  useEffect(() => {
    let isCurrent = true;

    const loadSettings = async (): Promise<void> => {
      try {
        const savedSettings = await refreshSettings();
        if (!isCurrent) {
          return;
        }

        if (!savedSettings) {
          setError("Your settings could not be loaded. Please try again.");
          return;
        }

        setChatbotName(savedSettings.chatbotName);
        setThemeMode(savedSettings.theme);
        savedThemeRef.current = savedSettings.theme;
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    void loadSettings();

    return () => {
      isCurrent = false;
      if (hasUnsavedThemeRef.current) {
        setTheme(savedThemeRef.current.toLowerCase());
      }
    };
  }, [refreshSettings, setTheme]);

  const handleThemeChange = useCallback(
    (value: string): void => {
      if (!isThemeMode(value)) {
        return;
      }

      setThemeMode(value);
      hasUnsavedThemeRef.current = value !== savedThemeRef.current;
      setTheme(value.toLowerCase());
    },
    [setTheme],
  );

  const handleSave = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const savedSettings = await updateSettings({
        chatbotName: chatbotName.trim(),
        theme: themeMode,
      });

      if (!savedSettings) {
        setError("Sign in again before saving your preferences.");
        return;
      }

      setChatbotName(savedSettings.chatbotName);
      setThemeMode(savedSettings.theme);
      savedThemeRef.current = savedSettings.theme;
      hasUnsavedThemeRef.current = false;
      setTheme(savedSettings.theme.toLowerCase());
      toast.success("Settings saved.");
    } catch (saveError) {
      setError(
        saveError instanceof ApiError
          ? saveError.message
          : "Your settings could not be saved. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <main
        aria-label="Loading settings"
        aria-busy="true"
        className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6"
      >
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-3 h-5 w-72 max-w-full" />
        <Skeleton className="mt-8 h-80 w-full rounded-2xl" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div>
        <p className="text-sm font-semibold text-primary">Personalize</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose how CrimsonChat looks and how your assistant introduces itself.
        </p>
      </div>

      <form
        className="mt-7 space-y-7 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7"
        onSubmit={(event) => void handleSave(event)}
      >
        <div className="space-y-2">
          <label htmlFor="chatbot-name" className="text-sm font-medium">
            Chatbot name
          </label>
          <Input
            id="chatbot-name"
            value={chatbotName}
            minLength={1}
            maxLength={CHATBOT_NAME_MAX_LENGTH}
            required
            autoComplete="off"
            aria-describedby="chatbot-name-hint"
            onChange={(event) => setChatbotName(event.target.value)}
          />
          <p id="chatbot-name-hint" className="text-xs text-muted-foreground">
            This name appears in the chat header, avatar, and message composer.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="theme-mode" className="text-sm font-medium">
            Appearance
          </label>
          <select
            id="theme-mode"
            value={themeMode}
            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            onChange={(event) => handleThemeChange(event.currentTarget.value)}
          >
            <option value="LIGHT">Light</option>
            <option value="DARK">Dark</option>
            <option value="SYSTEM">System</option>
          </select>
          <p className="text-xs text-muted-foreground">
            The page updates immediately. Save to use this preference on your
            next visit.
          </p>
        </div>

        <section
          aria-label="Theme preview"
          className="rounded-2xl border border-border bg-background p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold">Live preview</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {chatbotName.trim() || "Your assistant"} is ready to help.
              </p>
            </div>
            <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
              {themeMode === "SYSTEM"
                ? "System theme"
                : `${themeMode[0]}${themeMode.slice(1).toLowerCase()} theme`}
            </span>
          </div>
          <div className="mt-4 flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary-gradient px-4 py-3 text-sm text-white shadow-sm">
              Your preferences are looking good.
            </div>
          </div>
        </section>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button type="submit" disabled={isSaving || !chatbotName.trim()}>
            {isSaving ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden="true" className="size-4" />
            )}
            {isSaving ? "Saving..." : "Save settings"}
          </Button>
        </div>
      </form>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsForm />
    </ProtectedRoute>
  );
}
