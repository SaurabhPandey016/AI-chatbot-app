import { GoogleGenAI, type Content, type GenerateContentResponse } from "@google/genai";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";
import { logger } from "../../utils/logger.js";
import type { AIProvider, ChatTurn } from "./ai.types.js";

const SAFETY_FINISH_REASONS = new Set([
  "SAFETY",
  "BLOCKLIST",
  "PROHIBITED_CONTENT",
  "SPII",
  "IMAGE_SAFETY",
]);

interface ProviderErrorDetails {
  statusCode?: number;
  code: string;
  searchableText: string;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;

const getProviderErrorDetails = (error: unknown): ProviderErrorDetails => {
  const record = asRecord(error);
  const nestedError = asRecord(record?.error);
  const response = asRecord(record?.response);
  const numericStatus = [
    record?.status,
    record?.statusCode,
    response?.status,
    nestedError?.code,
  ].find((value): value is number => typeof value === "number");
  const providerCode = [
    record?.code,
    nestedError?.status,
    nestedError?.code,
  ].find((value): value is string => typeof value === "string");
  const message =
    error instanceof Error
      ? error.message
      : typeof record?.message === "string"
        ? record.message
        : "";

  return {
    statusCode: numericStatus,
    code: providerCode ?? "",
    searchableText: `${providerCode ?? ""} ${message}`.toLowerCase(),
  };
};

const isTransientProviderFailure = (error: unknown): boolean => {
  const { statusCode } = getProviderErrorDetails(error);
  return [500, 502, 503, 504].includes(statusCode ?? 0);
};

const isSafetyBlocked = (response: GenerateContentResponse): boolean => {
  const blockReason = response.promptFeedback?.blockReason;
  const candidateReasons =
    response.candidates?.map((candidate) =>
      String(candidate.finishReason ?? "").toUpperCase(),
    ) ?? [];

  return (
    (blockReason !== undefined &&
      String(blockReason) !== "BLOCKED_REASON_UNSPECIFIED") ||
    candidateReasons.some((reason) => SAFETY_FINISH_REASONS.has(reason))
  );
};

// Keep provider-specific diagnostics internal and return stable application errors.
const mapProviderError = (error: unknown): AppError => {
  const details = getProviderErrorDetails(error);
  const text = details.searchableText;

  if (
    text.includes("safety") ||
    text.includes("blocked") ||
    text.includes("prohibited_content")
  ) {
    return new AppError(
      400,
      "AI_BLOCKED",
      "I couldn't help with that request. Please try a different prompt.",
    );
  }

  if (
    [500, 502, 503, 504].includes(details.statusCode ?? 0) ||
    details.statusCode === 429 ||
    text.includes("quota") ||
    text.includes("rate limit") ||
    text.includes("resource_exhausted") ||
    text.includes("overloaded")
  ) {
    return new AppError(
      503,
      "AI_BUSY",
      "The AI service is busy right now. Please try again shortly.",
    );
  }

  if (
    details.statusCode === 401 ||
    details.statusCode === 403 ||
    text.includes("api key") ||
    text.includes("apikey") ||
    text.includes("permission_denied") ||
    text.includes("unauthenticated")
  ) {
    return new AppError(
      503,
      "AI_CONFIG_ERROR",
      "The AI service is misconfigured. Check GEMINI_API_KEY and GEMINI_MODEL in the server environment.",
    );
  }

  if (
    details.statusCode === 404 ||
    text.includes("not_found") ||
    text.includes("model not found")
  ) {
    return new AppError(
      503,
      "AI_CONFIG_ERROR",
      "The configured AI model is unavailable. Check GEMINI_MODEL in the server environment.",
    );
  }

  return new AppError(
    503,
    "AI_UNAVAILABLE",
    "The AI service is temporarily unavailable. Please try again later.",
  );
};

const mapHistoryToGeminiContents = (history: ChatTurn[]): Content[] =>
  history.map((turn) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [{ text: turn.content }],
  }));

export class GeminiProvider implements AIProvider {
  private readonly client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  private async *streamModel({
    model,
    systemPrompt,
    history,
    signal,
  }: {
    model: string;
    systemPrompt: string;
    history: ChatTurn[];
    signal: AbortSignal;
  }): AsyncGenerator<string> {
    const stream = await this.client.models.generateContentStream({
      model,
      contents: mapHistoryToGeminiContents(history),
      config: {
        systemInstruction: systemPrompt,
        abortSignal: signal,
      },
    });

    for await (const chunk of stream) {
      if (signal.aborted) {
        return;
      }

      if (isSafetyBlocked(chunk)) {
        throw new AppError(
          400,
          "AI_BLOCKED",
          "I couldn't help with that request. Please try a different prompt.",
        );
      }

      if (chunk.text) {
        yield chunk.text;
      }
    }
  }

  async *streamReply({
    systemPrompt,
    history,
    signal,
  }: {
    systemPrompt: string;
    history: ChatTurn[];
    signal: AbortSignal;
  }): AsyncGenerator<string> {
    if (signal.aborted) {
      return;
    }

    const models = [...new Set([env.GEMINI_MODEL, env.GEMINI_MODEL_FAST])];

    for (const [modelIndex, model] of models.entries()) {
      let yieldedToken = false;

      try {
        for await (const token of this.streamModel({
          model,
          systemPrompt,
          history,
          signal,
        })) {
          yieldedToken = true;
          yield token;
        }

        if (signal.aborted) {
          return;
        }

        return;
      } catch (error) {
        if (signal.aborted) {
          return;
        }

        if (
          error instanceof AppError &&
          error.code === "AI_BLOCKED"
        ) {
          throw error;
        }

        const details = getProviderErrorDetails(error);
        if (
          modelIndex === 0 &&
          !yieldedToken &&
          models.length > 1 &&
          isTransientProviderFailure(error)
        ) {
          logger.warn("Primary Gemini model unavailable; trying fallback", {
            model,
            fallbackModel: models[1],
            statusCode: details.statusCode,
          });
          continue;
        }

        const mappedError = mapProviderError(error);
        logger.error("Gemini request failed", {
          code: mappedError.code,
          statusCode: details.statusCode,
          providerCode: details.code || undefined,
          errorName: error instanceof Error ? error.name : undefined,
        });
        throw mappedError;
      }
    }
  }
}
