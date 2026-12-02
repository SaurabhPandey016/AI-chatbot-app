import { randomUUID } from "node:crypto";
import { parseCookie } from "cookie";
import type { Socket } from "socket.io";
import { ZodError } from "zod";
import {
  CHAT_RATE_LIMIT_WINDOW_MS,
  SOCKET_EVENTS,
  TITLE_MAX_LENGTH,
} from "../config/constants.js";
import { env } from "../config/env.js";
import {
  buildHistory,
  buildSystemPrompt,
  getAIProvider,
  getChatbotName,
} from "../services/ai/ai.service.js";
import {
  assertConversationOwner,
  createConversation,
} from "../services/conversation.service.js";
import {
  createChatMessage,
  getUserMessageForRetry,
  type ChatMessage,
} from "../services/message.service.js";
import type {
  ChatClientEvents,
  ChatInterServerEvents,
  ChatServerEvents,
  ChatSocketData,
  ChatSocketServer,
} from "../types/chat-socket.js";
import { AppError } from "../utils/app-error.js";
import { logger } from "../utils/logger.js";
import { verifyToken } from "../utils/auth-token.js";
import { chatSendSchema, chatStopSchema } from "../validators/chat.validators.js";

interface ActiveChatStream {
  userId: string;
  conversationId: string;
  controller: AbortController;
  accumulatedText: string;
}

type ChatSocket = Socket<
  ChatClientEvents,
  ChatServerEvents,
  ChatInterServerEvents,
  ChatSocketData
>;

const activeStreams = new Map<string, ActiveChatStream>();
const userRequestTimes = new Map<string, number[]>();

const userRoom = (userId: string): string => `user:${userId}`;
const streamKey = (userId: string, conversationId: string): string =>
  `${userId}:${conversationId}`;

const cleanupRateLimitWindows = (): void => {
  const cutoff = Date.now() - CHAT_RATE_LIMIT_WINDOW_MS;

  for (const [userId, timestamps] of userRequestTimes) {
    const activeTimestamps = timestamps.filter((timestamp) => timestamp > cutoff);

    if (activeTimestamps.length === 0) {
      userRequestTimes.delete(userId);
    } else {
      userRequestTimes.set(userId, activeTimestamps);
    }
  }
};

const rateLimitCleanupTimer = setInterval(
  cleanupRateLimitWindows,
  CHAT_RATE_LIMIT_WINDOW_MS,
);
rateLimitCleanupTimer.unref();

const consumeChatRateLimit = (userId: string): boolean => {
  const now = Date.now();
  const cutoff = now - CHAT_RATE_LIMIT_WINDOW_MS;
  const activeTimestamps = (userRequestTimes.get(userId) ?? []).filter(
    (timestamp) => timestamp > cutoff,
  );

  if (activeTimestamps.length >= env.CHAT_RATE_LIMIT_PER_MIN) {
    userRequestTimes.set(userId, activeTimestamps);
    return false;
  }

  activeTimestamps.push(now);
  userRequestTimes.set(userId, activeTimestamps);
  return true;
};

const getSocketError = (
  error: unknown,
): { code: string; message: string } => {
  if (error instanceof ZodError) {
    return {
      code: "INVALID_PAYLOAD",
      message: "The chat request is invalid. Check the message and try again.",
    };
  }

  if (error instanceof AppError) {
    return { code: error.code, message: error.message };
  }

  return {
    code: "CHAT_FAILED",
    message: "Chat could not be completed. Please try again.",
  };
};

const emitChatError = (
  io: ChatSocketServer,
  userId: string,
  conversationId: string | undefined,
  code: string,
  message: string,
): void => {
  io.to(userRoom(userId)).emit(SOCKET_EVENTS.CHAT_ERROR, {
    ...(conversationId ? { conversationId } : {}),
    code,
    message,
  });
};

const logSocketError = (
  error: unknown,
  userId: string,
  conversationId?: string,
): void => {
  logger.error("Socket chat operation failed", {
    userId,
    conversationId,
    error: error instanceof Error ? error.message : "Unknown error",
  });
};

const getConversationTitle = (content: string): string =>
  Array.from(content)
    .slice(0, TITLE_MAX_LENGTH)
    .join("")
    .trimEnd();

const resolveConversation = async (
  io: ChatSocketServer,
  userId: string,
  conversationId: string | undefined,
  content: string,
): Promise<string> => {
  let resolvedId = conversationId;

  if (!resolvedId) {
    const conversation = await createConversation(userId, {
      title: getConversationTitle(content),
    });
    resolvedId = conversation.id;
    io.to(userRoom(userId)).emit(SOCKET_EVENTS.CHAT_CONVERSATION_CREATED, {
      conversation,
    });
    io.to(userRoom(userId)).emit(SOCKET_EVENTS.CHAT_TITLE_UPDATED, {
      conversationId: resolvedId,
      title: conversation.title,
    });
  }

  await assertConversationOwner(userId, resolvedId);
  return resolvedId;
};

const reserveChatStream = (
  io: ChatSocketServer,
  userId: string,
  conversationId: string,
): ActiveChatStream | undefined => {
  const key = streamKey(userId, conversationId);

  if (activeStreams.has(key)) {
    emitChatError(
      io,
      userId,
      conversationId,
      "STREAM_IN_PROGRESS",
      "A response is already being generated for this conversation.",
    );
    return undefined;
  }

  const stream: ActiveChatStream = {
    userId,
    conversationId,
    controller: new AbortController(),
    accumulatedText: "",
  };
  activeStreams.set(key, stream);
  return stream;
};

const saveAndAnnounceUserMessage = async (
  io: ChatSocketServer,
  stream: ActiveChatStream,
  content: string,
): Promise<void> => {
  const message = await createChatMessage(
    stream.userId,
    stream.conversationId,
    "USER",
    content,
  );
  io.to(userRoom(stream.userId)).emit(SOCKET_EVENTS.CHAT_USER_MESSAGE, {
    message,
  });
};

const streamAssistantReply = async (
  io: ChatSocketServer,
  stream: ActiveChatStream,
  history: Awaited<ReturnType<typeof buildHistory>>,
  chatbotName: string,
): Promise<void> => {
  io.to(userRoom(stream.userId)).emit(SOCKET_EVENTS.CHAT_STREAM_START, {
    conversationId: stream.conversationId,
    tempId: randomUUID(),
  });

  const provider = getAIProvider();
  for await (const token of provider.streamReply({
    systemPrompt: buildSystemPrompt(chatbotName),
    history,
    signal: stream.controller.signal,
  })) {
    if (stream.controller.signal.aborted) {
      break;
    }

    stream.accumulatedText += token;
    io.to(userRoom(stream.userId)).emit(SOCKET_EVENTS.CHAT_TOKEN, {
      conversationId: stream.conversationId,
      token,
    });
  }
};

const finishStream = async (
  io: ChatSocketServer,
  stream: ActiveChatStream,
): Promise<void> => {
  let message: ChatMessage | null = null;

  if (stream.accumulatedText.length > 0) {
    message = await createChatMessage(
      stream.userId,
      stream.conversationId,
      "ASSISTANT",
      stream.accumulatedText,
    );
  }

  io.to(userRoom(stream.userId)).emit(SOCKET_EVENTS.CHAT_STREAM_END, {
    conversationId: stream.conversationId,
    message,
  });
};

const handleChatSend = async (
  io: ChatSocketServer,
  socket: Socket<
    ChatClientEvents,
    ChatServerEvents,
    ChatInterServerEvents,
    ChatSocketData
  >,
  payload: unknown,
): Promise<void> => {
  const { userId } = socket.data;
  let conversationId: string | undefined;
  let activeStream: ActiveChatStream | undefined;

  try {
    const input = chatSendSchema.parse(payload);

    if (!consumeChatRateLimit(userId)) {
      emitChatError(
        io,
        userId,
        input.conversationId,
        "RATE_LIMITED",
        "You are sending messages too quickly. Please wait a moment.",
      );
      return;
    }

    const resolvedConversationId = await resolveConversation(
      io,
      userId,
      input.conversationId,
      input.content ?? "",
    );
    conversationId = resolvedConversationId;
    const retryMessage = input.retryMessageId
      ? await getUserMessageForRetry(
          userId,
          resolvedConversationId,
          input.retryMessageId,
        )
      : undefined;
    activeStream = reserveChatStream(io, userId, resolvedConversationId);

    if (!activeStream) {
      return;
    }

    if (!retryMessage) {
      if (!input.content) {
        throw new AppError(
          400,
          "INVALID_PAYLOAD",
          "A message is required.",
        );
      }

      await saveAndAnnounceUserMessage(io, activeStream, input.content);
    }

    const [history, chatbotName] = await Promise.all([
      buildHistory(activeStream.conversationId),
      getChatbotName(userId),
    ]);

    await streamAssistantReply(io, activeStream, history, chatbotName);
    await finishStream(io, activeStream);
  } catch (error) {
    logSocketError(error, userId, conversationId);
    const socketError = getSocketError(error);
    emitChatError(
      io,
      userId,
      conversationId,
      socketError.code,
      socketError.message,
    );
  } finally {
    if (activeStream) {
      const key = streamKey(userId, activeStream.conversationId);
      if (activeStreams.get(key) === activeStream) {
        activeStreams.delete(key);
      }
    }
  }
};

const handleChatStop = (
  io: ChatSocketServer,
  socket: ChatSocket,
  payload: unknown,
): void => {
  const { userId } = socket.data;

  try {
    const { conversationId } = chatStopSchema.parse(payload);
    activeStreams
      .get(streamKey(userId, conversationId))
      ?.controller.abort();
  } catch (error) {
    logSocketError(error, userId);
    const socketError = getSocketError(error);
    emitChatError(io, userId, undefined, socketError.code, socketError.message);
  }
};

const handleSocketDisconnect = async (
  io: ChatSocketServer,
  socket: ChatSocket,
): Promise<void> => {
  const { userId } = socket.data;

  try {
    const remainingSockets = await io.in(userRoom(userId)).fetchSockets();
    if (remainingSockets.length > 0) {
      return;
    }

    for (const stream of activeStreams.values()) {
      if (stream.userId === userId) {
        stream.controller.abort();
      }
    }
  } catch (error) {
    logSocketError(error, userId);
  }
};

const authenticateSocket = (
  socket: ChatSocket,
  next: (error?: Error) => void,
): void => {
  const cookieHeader = socket.handshake.headers.cookie;

  if (!cookieHeader) {
    next(new Error("UNAUTHORIZED"));
    return;
  }

  try {
    const token = parseCookie(cookieHeader)[env.COOKIE_NAME];

    if (!token) {
      next(new Error("UNAUTHORIZED"));
      return;
    }

    socket.data.userId = verifyToken(token);
    next();
  } catch {
    next(new Error("UNAUTHORIZED"));
  }
};

export const registerChatSocket = (io: ChatSocketServer): void => {
  io.use(authenticateSocket);

  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    const { userId } = socket.data;
    const room = userRoom(userId);
    const joinResult = socket.join(room);

    if (joinResult instanceof Promise) {
      void joinResult.catch((error: unknown) => {
        logSocketError(error, userId);
        socket.disconnect(true);
      });
    }

    logger.info("Authenticated chat socket connected", {
      socketId: socket.id,
      userId,
    });

    socket.on(SOCKET_EVENTS.CHAT_SEND, (payload) => {
      void handleChatSend(io, socket, payload);
    });
    socket.on(SOCKET_EVENTS.CHAT_STOP, (payload) => {
      handleChatStop(io, socket, payload);
    });
    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      void handleSocketDisconnect(io, socket);
    });
  });
};
