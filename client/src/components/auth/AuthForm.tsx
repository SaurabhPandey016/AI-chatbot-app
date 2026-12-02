"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { AuthFields } from "@/components/auth/AuthFields";
import {
  INITIAL_AUTH_FORM_VALUES,
  validateAuthValues,
  type AuthField,
  type AuthFormErrors,
  type AuthFormMode,
  type AuthFormValues,
} from "@/components/auth/auth-form-rules";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { SERVICE_STATUS_SLOW_REQUEST_MS } from "@/lib/constants";
import { APP_NAME } from "@/lib/public-config";

export function AuthForm({ mode }: { mode: AuthFormMode }) {
  const router = useRouter();
  const { login, register } = useAuth();
  const [values, setValues] = useState<AuthFormValues>(
    INITIAL_AUTH_FORM_VALUES,
  );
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
      setFieldErrors(validateAuthValues(mode, nextValues));
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setHasSubmitted(true);

    const errors = validateAuthValues(mode, values);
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

      router.replace("/chat");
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
          <p className="text-sm font-semibold text-primary-text">{APP_NAME}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>

        <AuthFields
          mode={mode}
          values={values}
          fieldErrors={fieldErrors}
          serverError={serverError}
          isSubmitting={isSubmitting}
          isWakingUp={isWakingUp}
          passwordVisible={passwordVisible}
          onChange={updateField}
          onTogglePassword={() =>
            setPasswordVisible((visible) => !visible)
          }
          onSubmit={(event) => void handleSubmit(event)}
        />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isRegister ? "Already have an account?" : "New to CrimsonChat?"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-medium text-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
