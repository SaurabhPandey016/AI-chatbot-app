import { env } from "./env.js";

export const GEMINI_MODEL_PROFILES = {
  fast: {
    model: env.GEMINI_MODEL_FAST,
    thinkingLevel: "minimal",
  },
  balanced: {
    model: env.GEMINI_MODEL,
    thinkingLevel: "medium",
  },
  advanced: {
    model: env.GEMINI_MODEL_ADVANCED,
    thinkingLevel: "high",
  },
  reasoning: {
    model: env.GEMINI_MODEL_REASONING,
    thinkingLevel: "high",
  },
} as const;

export type GeminiModelProfile = keyof typeof GEMINI_MODEL_PROFILES;
