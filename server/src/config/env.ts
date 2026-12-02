import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";
import { z } from "zod";

dotenv.config();

const requiredEnvironmentVariables = [
  "CLIENT_URL",
  "DATABASE_URL",
  "DIRECT_URL",
  "JWT_SECRET",
  "GEMINI_API_KEY",
] as const;

const missingVariables = requiredEnvironmentVariables.filter(
  (key) => !process.env[key]?.trim(),
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingVariables.join(", ")}`,
  );
}

const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CLIENT_URL: z.string().url(),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+(?:s|m|h|d|w|y)$/, "Use a numeric JWT duration such as 7d.")
    .transform(
      (value): SignOptions["expiresIn"] =>
        value as SignOptions["expiresIn"],
    )
    .default("7d"),
  COOKIE_NAME: z.string().min(1).default("crimsonchat_session"),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().min(1).default("gemini-4-hydrogen"),
  GEMINI_MODEL_FAST: z.string().min(1).default("gemini-3.5-flash-lite"),
  GEMINI_MODEL_ADVANCED: z.string().min(1).default("gemini-4-neon"),
  GEMINI_MODEL_REASONING: z.string().min(1).default("gemini-4-carbon"),
  AI_HISTORY_LIMIT: z.coerce.number().int().positive().default(20),
  CHAT_RATE_LIMIT_PER_MIN: z.coerce.number().int().positive().default(20),
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid server environment configuration: ${issues}`);
}

export const env = Object.freeze(result.data);
