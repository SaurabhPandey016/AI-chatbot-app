"use client";

import type { FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CHATBOT_NAME_MAX_LENGTH } from "@/lib/constants";
import type { ThemeMode } from "@/types/api";

export function SettingsPreferences({
  chatbotName,
  themeMode,
  error,
  isSaving,
  onNameChange,
  onThemeChange,
  onRetry,
  onSubmit,
}: {
  chatbotName: string;
  themeMode: ThemeMode;
  error: string | null;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onThemeChange: (theme: string) => void;
  onRetry: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      className="mt-7 space-y-7 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7"
      onSubmit={onSubmit}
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
          onChange={(event) => onNameChange(event.target.value)}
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
          className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring"
          onChange={(event) => onThemeChange(event.currentTarget.value)}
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

      <ThemePreview chatbotName={chatbotName} themeMode={themeMode} />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button type="button" variant="outline" onClick={onRetry}>
            Reload settings
          </Button>
        </div>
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
  );
}

function ThemePreview({
  chatbotName,
  themeMode,
}: {
  chatbotName: string;
  themeMode: ThemeMode;
}) {
  const themeLabel =
    themeMode === "SYSTEM"
      ? "System theme"
      : `${themeMode[0]}${themeMode.slice(1).toLowerCase()} theme`;

  return (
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
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-text">
          {themeLabel}
        </span>
      </div>
      <div className="mt-4 flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary-gradient px-4 py-3 text-sm text-white shadow-sm">
          Your preferences are looking good.
        </div>
      </div>
    </section>
  );
}
