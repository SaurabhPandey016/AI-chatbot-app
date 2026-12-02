import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { GeminiProvider } from "./gemini.provider.js";
import type { AIProvider, ChatTurn } from "./ai.types.js";

let aiProvider: AIProvider | undefined;

export const buildSystemPrompt = (chatbotName: string): string =>
  `You are ${chatbotName}, a helpful assistant. Use Markdown for formatting and fenced code blocks with language tags for code.`;

export const getChatbotName = async (userId: string): Promise<string> => {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { chatbotName: true },
  });

  return settings?.chatbotName ?? "Crimson";
};

// Fetch newest records efficiently, then restore chronological order for Gemini.
export const buildHistory = async (
  conversationId: string,
): Promise<ChatTurn[]> => {
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: env.AI_HISTORY_LIMIT,
    select: {
      role: true,
      content: true,
    },
  });

  return messages
    .reverse()
    .map((message) => ({
      role: message.role === "ASSISTANT" ? "assistant" : "user",
      content: message.content,
    }));
};

// Keep one provider instance so replacing Gemini requires changing only this factory.
export const getAIProvider = (): AIProvider => {
  aiProvider ??= new GeminiProvider();
  return aiProvider;
};
