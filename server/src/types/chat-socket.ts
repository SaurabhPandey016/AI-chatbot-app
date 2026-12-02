import type { Server } from "socket.io";
import { SOCKET_EVENTS } from "../config/constants.js";
import type { ChatMessage } from "../services/message.service.js";

export interface ChatSocketConversation {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatSocketData {
  userId: string;
}

export interface ChatClientEvents {
  /** Starts a response, optionally continuing an existing conversation. */
  [SOCKET_EVENTS.CHAT_SEND]: (payload: unknown) => void;
  /** Aborts generation for one of the authenticated user's conversations. */
  [SOCKET_EVENTS.CHAT_STOP]: (payload: unknown) => void;
}

export interface ChatServerEvents {
  /** A newly created conversation is shared across the user's connected tabs. */
  [SOCKET_EVENTS.CHAT_CONVERSATION_CREATED]: (payload: {
    conversation: ChatSocketConversation;
  }) => void;
  /** The persisted user message is shared before generation begins. */
  [SOCKET_EVENTS.CHAT_USER_MESSAGE]: (payload: { message: ChatMessage }) => void;
  /** Signals the start of generation and identifies its temporary UI entry. */
  [SOCKET_EVENTS.CHAT_STREAM_START]: (payload: {
    conversationId: string;
    tempId: string;
  }) => void;
  /** Delivers one incremental piece of generated text. */
  [SOCKET_EVENTS.CHAT_TOKEN]: (payload: {
    conversationId: string;
    token: string;
  }) => void;
  /** Ends generation with the saved assistant message, or null if no text was produced. */
  [SOCKET_EVENTS.CHAT_STREAM_END]: (payload: {
    conversationId: string;
    message: ChatMessage | null;
  }) => void;
  /** Announces the title assigned from the first user message. */
  [SOCKET_EVENTS.CHAT_TITLE_UPDATED]: (payload: {
    conversationId: string;
    title: string;
  }) => void;
  /** Reports a stable user-facing error without provider diagnostics. */
  [SOCKET_EVENTS.CHAT_ERROR]: (payload: {
    conversationId?: string;
    code: string;
    message: string;
  }) => void;
}

export type ChatInterServerEvents = Record<never, never>;

export type ChatSocketServer = Server<
  ChatClientEvents,
  ChatServerEvents,
  ChatInterServerEvents,
  ChatSocketData
>;
