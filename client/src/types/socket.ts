import type { ChatMessage, Conversation } from "@/types/api";

export const SOCKET_EVENTS = {
  CHAT_SEND: "chat:send",
  CHAT_STOP: "chat:stop",
  CHAT_CONVERSATION_CREATED: "chat:conversation_created",
  CHAT_USER_MESSAGE: "chat:user_message",
  CHAT_STREAM_START: "chat:stream_start",
  CHAT_TOKEN: "chat:token",
  CHAT_STREAM_END: "chat:stream_end",
  CHAT_TITLE_UPDATED: "chat:title_updated",
  CHAT_ERROR: "chat:error",
} as const;

/** Contracts for commands emitted by the authenticated client. */
export interface ChatSocketClientEvents {
  [SOCKET_EVENTS.CHAT_SEND]: (
    payload:
      | { conversationId?: string; content: string }
      | { conversationId: string; retryMessageId: string },
  ) => void;
  [SOCKET_EVENTS.CHAT_STOP]: (payload: { conversationId: string }) => void;
}

/** Contracts for server events broadcast to every tab owned by the user. */
export interface ChatSocketServerEvents {
  [SOCKET_EVENTS.CHAT_CONVERSATION_CREATED]: (payload: {
    conversation: Conversation;
  }) => void;
  [SOCKET_EVENTS.CHAT_USER_MESSAGE]: (payload: { message: ChatMessage }) => void;
  [SOCKET_EVENTS.CHAT_STREAM_START]: (payload: {
    conversationId: string;
    tempId: string;
  }) => void;
  [SOCKET_EVENTS.CHAT_TOKEN]: (payload: {
    conversationId: string;
    token: string;
  }) => void;
  [SOCKET_EVENTS.CHAT_STREAM_END]: (payload: {
    conversationId: string;
    message: ChatMessage | null;
  }) => void;
  [SOCKET_EVENTS.CHAT_TITLE_UPDATED]: (payload: {
    conversationId: string;
    title: string;
  }) => void;
  [SOCKET_EVENTS.CHAT_ERROR]: (payload: {
    conversationId?: string;
    code: string;
    message: string;
  }) => void;
}

export type SocketConnectionState =
  | "connected"
  | "connecting"
  | "waking-up"
  | "disconnected";
