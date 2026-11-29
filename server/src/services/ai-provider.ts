import { z } from "zod";
import {
  MAX_AI_PROMPT_CHARACTERS,
  MAX_AI_SYSTEM_INSTRUCTION_CHARACTERS,
} from "../config/constants.js";

export const aiStreamRequestSchema = z.object({
  prompt: z.string().trim().min(1).max(MAX_AI_PROMPT_CHARACTERS),
  systemInstruction: z
    .string()
    .trim()
    .min(1)
    .max(MAX_AI_SYSTEM_INSTRUCTION_CHARACTERS)
    .optional(),
  profile: z.enum(["fast", "balanced", "advanced", "reasoning"]).default("balanced"),
});

export type AIStreamRequest = z.input<typeof aiStreamRequestSchema>;

export interface AIProvider {
  streamText(request: AIStreamRequest): AsyncIterable<string>;
}
