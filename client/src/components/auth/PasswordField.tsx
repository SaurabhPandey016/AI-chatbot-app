"use client";

import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MIN_PASSWORD_LENGTH } from "@/components/auth/auth-form-rules";

export function PasswordField({
  value,
  error,
  isRegister,
  isVisible,
  onChange,
  onToggle,
}: {
  value: string;
  error?: string;
  isRegister: boolean;
  isVisible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor="password" className="text-sm font-medium">
        Password
      </label>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={isVisible ? "text" : "password"}
          autoComplete={isRegister ? "new-password" : "current-password"}
          placeholder={isRegister ? "At least 8 characters" : "Password"}
          value={value}
          minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "password-error" : undefined}
          className="h-11 bg-background px-3 pr-12"
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
          onClick={onToggle}
        >
          {isVisible ? (
            <EyeOff aria-hidden="true" className="size-4" />
          ) : (
            <Eye aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
      {error && (
        <p id="password-error" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
