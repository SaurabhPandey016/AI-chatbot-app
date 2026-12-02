import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type { ListMessagesQuery } from "../validators/message.validators.js";
import { AppError } from "../utils/app-error.js";
import { assertConversationOwner } from "./conversation.service.js";

const messageSelect = {
  id: true,
  role: true,
  content: true,
  createdAt: true,
} satisfies Prisma.MessageSelect;

export interface MessagePage {
  conversation: {
    id: string;
    title: string;
  };
  messages: {
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
    createdAt: Date;
    feedbackRating: "UP" | "DOWN" | null;
  }[];
  nextCursor: string | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: Date;
}

export const createChatMessage = async (
  userId: string,
  conversationId: string,
  role: ChatMessage["role"],
  content: string,
): Promise<ChatMessage> => {
  await assertConversationOwner(userId, conversationId);

  return prisma.$transaction(async (transaction) => {
    const message = await transaction.message.create({
      data: { conversationId, role, content },
      select: {
        id: true,
        conversationId: true,
        role: true,
        content: true,
        createdAt: true,
      },
    });

    await transaction.conversation.updateMany({
      where: { id: conversationId, userId },
      data: { updatedAt: new Date() },
    });

    return message;
  });
};

// Reuse a persisted user turn so retries do not duplicate conversation history.
export const getUserMessageForRetry = async (
  userId: string,
  conversationId: string,
  messageId: string,
): Promise<{ id: string; content: string }> => {
  const message = await prisma.message.findFirst({
    where: {
      id: messageId,
      conversationId,
      role: "USER",
      conversation: { is: { id: conversationId, userId } },
    },
    select: { id: true, content: true },
  });

  if (!message) {
    throw new AppError(404, "MESSAGE_NOT_FOUND", "Message not found.");
  }

  return message;
};

export const listConversationMessages = async (
  userId: string,
  conversationId: string,
  query: ListMessagesQuery,
): Promise<MessagePage> => {
  const conversation = await assertConversationOwner(userId, conversationId);

  if (query.cursor) {
    const cursorMessage = await prisma.message.findFirst({
      where: {
        id: query.cursor,
        conversation: { is: { id: conversationId, userId } },
      },
      select: { id: true },
    });

    if (!cursorMessage) {
      throw new AppError(400, "INVALID_CURSOR", "Message cursor is invalid.");
    }
  }

  const messages = await prisma.message.findMany({
    where: {
      conversation: { is: { id: conversationId, userId } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...(query.cursor
      ? {
          cursor: { id: query.cursor },
          skip: 1,
        }
      : {}),
    take: query.limit + 1,
    select: {
      ...messageSelect,
      feedback: {
        where: { userId },
        select: { rating: true },
      },
    },
  });

  const hasMore = messages.length > query.limit;
  const page = messages.slice(0, query.limit);

  // Fetch newest-first for the cursor, then reverse so clients can append chronologically.
  return {
    conversation,
    messages: page
      .reverse()
      .map(({ feedback, ...message }) => ({
        ...message,
        feedbackRating: feedback?.rating ?? null,
      })),
    nextCursor: hasMore ? page.at(-1)?.id ?? null : null,
  };
};
