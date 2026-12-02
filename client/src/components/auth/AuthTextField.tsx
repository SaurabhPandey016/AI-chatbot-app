"use client";

import { Input } from "@/components/ui/input";

export function AuthTextField({
  id,
  label,
  type,
  autoComplete,
  placeholder,
  value,
  error,
  minLength,
  maxLength,
  onChange,
}: {
  id: string;
  label: string;
  type: "email" | "text";
  autoComplete: string;
  placeholder: string;
  value: string;
  error?: string;
  minLength?: number;
  maxLength?: number;
  onChange: (value: string) => void;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        minLength={minLength}
        maxLength={maxLength}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-11 bg-background px-3"
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
