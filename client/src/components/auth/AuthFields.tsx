"use client";

import type { FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { AuthTextField } from "@/components/auth/AuthTextField";
import { PasswordField } from "@/components/auth/PasswordField";
import {
  MAX_NAME_LENGTH,
  MIN_NAME_LENGTH,
  type AuthField,
  type AuthFormErrors,
  type AuthFormMode,
  type AuthFormValues,
} from "@/components/auth/auth-form-rules";
import { Button } from "@/components/ui/button";

export function AuthFields({
  mode,
  values,
  fieldErrors,
  serverError,
  isSubmitting,
  isWakingUp,
  passwordVisible,
  onChange,
  onTogglePassword,
  onSubmit,
}: {
  mode: AuthFormMode;
  values: AuthFormValues;
  fieldErrors: AuthFormErrors;
  serverError: string | null;
  isSubmitting: boolean;
  isWakingUp: boolean;
  passwordVisible: boolean;
  onChange: (field: AuthField, value: string) => void;
  onTogglePassword: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const isRegister = mode === "register";

  return (
    <form
      className="mt-7 space-y-5"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={onSubmit}
    >
      {isRegister && (
        <AuthTextField
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          value={values.name}
          error={fieldErrors.name}
          minLength={MIN_NAME_LENGTH}
          maxLength={MAX_NAME_LENGTH}
          onChange={(value) => onChange("name", value)}
        />
      )}
      <AuthTextField
        id="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={values.email}
        error={fieldErrors.email}
        onChange={(value) => onChange("email", value)}
      />
      <PasswordField
        value={values.password}
        error={fieldErrors.password}
        isRegister={isRegister}
        isVisible={passwordVisible}
        onChange={(value) => onChange("password", value)}
        onToggle={onTogglePassword}
      />
      {serverError && (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
        >
          {serverError}
        </p>
      )}
      {isWakingUp && (
        <p
          aria-live="polite"
          className="text-center text-sm text-amber-800 dark:text-amber-300"
        >
          The free server can take a moment to wake up. Please keep this page
          open.
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="h-11 w-full rounded-xl"
        disabled={isSubmitting}
      >
        {isSubmitting && (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        )}
        {isSubmitting
          ? isWakingUp
            ? "Waking up the server, please wait..."
            : isRegister
              ? "Creating account..."
              : "Signing in..."
          : isRegister
            ? "Create account"
            : "Sign in"}
      </Button>
    </form>
  );
}
