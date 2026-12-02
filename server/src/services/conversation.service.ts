import { CONVERSATION_PREVIEW_LENGTH } from "../config/constants.js";
import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
  CreateConversationInput,
  ListConversationsQuery,
  RenameConversationInput,
} from "../validators/conversation.validators.js";
import { AppError } from "../utils/app-error.js";

const conversationListSelect = {
  id: true,
  title: true,
  createdAt: true,
  updatedAt: true,
  messages: {
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 1,
    select: {
      id: true,
      role: true,
      content: true,
      createdAt: true,
    },
  },
} satisfies Prisma.ConversationSelect;

export interface ConversationListItem {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  lastMessage: {
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
    createdAt: Date;
  } | null;
}

export interface ConversationPage {
  conversations: ConversationListItem[];
  nextCursor: string | null;
}

export interface OwnedConversation {
  id: string;
  title: string;
}

// Return 404 for both missing and foreign conversations to avoid disclosing ownership.
export const assertConversationOwner = async (
  userId: string,
  conversationId: string,
): Promise<OwnedConversation> => {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { id: true, title: true },
  });

  if (!conversation) {
    throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
  }

  return conversation;
};

export const listConversations = async (
  userId: string,
  query: ListConversationsQuery,
): Promise<ConversationPage> => {
  if (query.cursor) {
    const cursorConversation = await prisma.conversation.findFirst({
      where: { id: query.cursor, userId },
      select: { id: true },
    });

    if (!cursorConversation) {
      throw new AppError(400, "INVALID_CURSOR", "Conversation cursor is invalid.");
    }
  }

  const search = query.q
    ? {
        OR: [
          { title: { contains: query.q, mode: "insensitive" as const } },
          {
            messages: {
              some: {
                content: { contains: query.q, mode: "insensitive" as const },
              },
            },
          },
        ],
      }
    : {};

  const conversations = await prisma.conversation.findMany({
    where: { userId, ...search },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    ...(query.cursor
      ? {
          cursor: { id: query.cursor },
          skip: 1,
        }
      : {}),
    take: query.limit + 1,
    select: conversationListSelect,
  });

  const hasMore = conversations.length > query.limit;
  const page = conversations.slice(0, query.limit);

  return {
    conversations: page.map((conversation) => {
      const lastMessage = conversation.messages[0];

      return {
        id: conversation.id,
        title: conversation.title,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        lastMessage: lastMessage
          ? {
              ...lastMessage,
              content: lastMessage.content.slice(0, CONVERSATION_PREVIEW_LENGTH),
            }
          : null,
      };
    }),
    nextCursor: hasMore ? page.at(-1)?.id ?? null : null,
  };
};

export const createConversation = async (
  userId: string,
  input: CreateConversationInput,
) =>
  prisma.conversation.create({
    data: {
      userId,
      ...(input.title ? { title: input.title } : {}),
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });

export const renameConversation = async (
  userId: string,
  conversationId: string,
  input: RenameConversationInput,
) => {
  await assertConversationOwner(userId, conversationId);

  const result = await prisma.conversation.updateMany({
    where: { id: conversationId, userId },
    data: { title: input.title },
  });

  if (result.count === 0) {
    throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
  }

  return prisma.conversation.findFirstOrThrow({
    where: { id: conversationId, userId },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const deleteConversation = async (
  userId: string,
  conversationId: string,
): Promise<{ id: string }> => {
  await assertConversationOwner(userId, conversationId);

  const result = await prisma.conversation.deleteMany({
    where: { id: conversationId, userId },
  });

  if (result.count === 0) {
    throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
  }

  return { id: conversationId };
};
