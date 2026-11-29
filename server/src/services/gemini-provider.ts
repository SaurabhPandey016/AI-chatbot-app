import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";
import { GEMINI_MODEL_PROFILES } from "../config/gemini-models.js";
import { AppError } from "../utils/app-error.js";
import type { AIProvider, AIStreamRequest } from "./ai-provider.js";
import { aiStreamRequestSchema } from "./ai-provider.js";

export class GeminiProvider implements AIProvider {
  private client: GoogleGenAI | undefined;

  async *streamText(request: AIStreamRequest): AsyncGenerator<string> {
    const parsedRequest = aiStreamRequestSchema.parse(request);
    const profile = GEMINI_MODEL_PROFILES[parsedRequest.profile];

    if (!env.GEMINI_API_KEY) {
      throw new AppError(
        503,
        "AI_PROVIDER_NOT_CONFIGURED",
        "Gemini is not configured. Set GEMINI_API_KEY to enable AI responses.",
      );
    }

    this.client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

    const stream = await this.client.interactions.create({
      model: profile.model,
      input: parsedRequest.prompt,
      system_instruction: parsedRequest.systemInstruction,
      generation_config: {
        thinking_level: profile.thinkingLevel,
      },
      // Keep conversation retention under the application's own data policy.
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === "error") {
        throw new AppError(
          502,
          "GEMINI_REQUEST_FAILED",
          "Gemini could not complete the request.",
        );
      }

      if (event.event_type === "step.delta" && event.delta.type === "text") {
        yield event.delta.text;
      }
    }
  }
}

export const geminiProvider = new GeminiProvider();
