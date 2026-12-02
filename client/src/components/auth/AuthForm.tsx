"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { SERVICE_STATUS_SLOW_REQUEST_MS } from "@/lib/constants";
import { APP_NAME } from "@/lib/public-config";

type AuthFormMode = "login" | "register";
type AuthField = "name" | "email" | "password";
type AuthFormValues = Record<AuthField, string>;
type AuthFormErrors = Partial<Record<AuthField, string>>;

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 50;
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initialValues: AuthFormValues = { name: "", email: "", password: "" };

function validateValues(
  mode: AuthFormMode,
  values: AuthFormValues,
): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const normalizedEmail = values.email.trim();

  if (mode === "register") {
    const nameLength = values.name.trim().length;
    if (nameLength < MIN_NAME_LENGTH || nameLength > MAX_NAME_LENGTH) {
      errors.name = "Name must be between 2 and 50 characters.";
    }
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (mode === "login") {
    if (!values.password) {
      errors.password = "Enter your password.";
    }
  } else if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Za-z]/.test(values.password)) {
    errors.password = "Password must contain at least one letter.";
  } else if (!/[0-9]/.test(values.password)) {
    errors.password = "Password must contain at least one number.";
  }

  return errors;
}

export function AuthForm({ mode }: { mode: AuthFormMode }) {
  const router = useRouter();
  const { login, register } = useAuth();
  const [values, setValues] = useState<AuthFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<AuthFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isRegister = mode === "register";

  const updateField = (field: AuthField, value: string): void => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setServerError(null);
    if (hasSubmitted) {
      setFieldErrors(validateValues(mode, nextValues));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    const errors = validateValues(mode, values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setServerError(null);
    setIsSubmitting(true);
    setIsWakingUp(false);
    const wakeTimer = window.setTimeout(
      () => setIsWakingUp(true),
      SERVICE_STATUS_SLOW_REQUEST_MS,
    );

    try {
      const email = values.email.trim().toLowerCase();
      if (isRegister) {
        await register({
          name: values.name.trim(),
          email,
          password: values.password,
        });
      } else {
        await login({ email, password: values.password });
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : "We couldn't complete your request. Please try again.",
      );
    } finally {
      window.clearTimeout(wakeTimer);
      setIsSubmitting(false);
      setIsWakingUp(false);
    }
  };

  const title = isRegister ? "Create your account" : "Welcome back";
  const description = isRegister
    ? "Create an account to keep your conversations in sync."
    : "Sign in to continue your conversations.";

  return (
    <section className="bg-gradient-to-b from-primary-soft/70 via-background to-background flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xl shadow-red-950/5 sm:p-8">
        <div className="mb-6 flex justify-center">
          <span className="bg-primary-gradient flex size-12 items-center justify-center rounded-2xl text-white shadow-md shadow-red-600/20">
            <MessageCircle aria-hidden="true" className="size-6" />
          </span>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-primary">{APP_NAME}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>

        <form
          className="mt-7 space-y-5"
          noValidate
          aria-busy={isSubmitting}
          onSubmit={(event) => void handleSubmit(event)}
        >
          {isRegister && (
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={values.name}
                minLength={MIN_NAME_LENGTH}
                maxLength={MAX_NAME_LENGTH}
                required
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                className="h-11 bg-background px-3"
                onChange={(event) => updateField("name", event.target.value)}
              />
              {fieldErrors.name && (
                <p id="name-error" className="text-sm text-destructive">
                  {fieldErrors.name}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              required
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className="h-11 bg-background px-3"
              onChange={(event) => updateField("email", event.target.value)}
            />
            {fieldErrors.email && (
              <p id="email-error" className="text-sm text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={passwordVisible ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "At least 8 characters" : "Password"}
                value={values.password}
                minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "password-error" : undefined
                }
                className="h-11 bg-background px-3 pr-12"
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
              />
              <button
                type="button"
                aria-label={passwordVisible ? "Hide password" : "Show password"}
                aria-pressed={passwordVisible}
                className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="password-error" className="text-sm text-destructive">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {serverError}
            </p>
          )}

          {isWakingUp && (
            <p aria-live="polite" className="text-center text-sm text-amber-700">
              The free server can take a moment to wake up. Please keep this
              page open.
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

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isRegister ? "Already have an account?" : "New to CrimsonChat?"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
