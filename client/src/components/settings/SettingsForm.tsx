"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/RouteGuards";
import { SettingsPreferences } from "@/components/settings/SettingsPreferences";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import type { ThemeMode } from "@/types/api";

function isThemeMode(value: string): value is ThemeMode {
  return value === "LIGHT" || value === "DARK" || value === "SYSTEM";
}

function SettingsForm() {
  const { setTheme } = useTheme();
  const { refreshSettings, updateSettings } = useAuth();
  const [chatbotName, setChatbotName] = useState("Crimson");
  const [themeMode, setThemeMode] = useState<ThemeMode>("SYSTEM");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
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
      } catch {
        if (isCurrent) {
          setError("Your settings could not be loaded. Please try again.");
        }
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
  }, [refreshSettings, reloadToken, setTheme]);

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

  const retrySettingsLoad = (): void => {
    setError(null);
    setIsLoading(true);
    setReloadToken((token) => token + 1);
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
        <p className="text-sm font-semibold text-primary-text">Personalize</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose how CrimsonChat looks and how your assistant introduces itself.
        </p>
      </div>
      <SettingsPreferences
        chatbotName={chatbotName}
        themeMode={themeMode}
        error={error}
        isSaving={isSaving}
        onNameChange={setChatbotName}
        onThemeChange={handleThemeChange}
        onRetry={retrySettingsLoad}
        onSubmit={(event) => void handleSave(event)}
      />
    </main>
  );
}

export default function SettingsPageContent() {
  return (
    <ProtectedRoute>
      <SettingsForm />
    </ProtectedRoute>
  );
}
