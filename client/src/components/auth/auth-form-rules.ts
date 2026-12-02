export type AuthFormMode = "login" | "register";
export type AuthField = "name" | "email" | "password";
export type AuthFormValues = Record<AuthField, string>;
export type AuthFormErrors = Partial<Record<AuthField, string>>;

export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 50;
export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INITIAL_AUTH_FORM_VALUES: AuthFormValues = {
  name: "",
  email: "",
  password: "",
};

export function validateAuthValues(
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
