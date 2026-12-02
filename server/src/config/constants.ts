const MINUTES_PER_HOUR = 60;
const MILLISECONDS_PER_MINUTE = 60_000;

export const BCRYPT_ROUNDS = 12;
export const COOKIE_MAX_AGE_MS = 7 * 24 * MILLISECONDS_PER_MINUTE * MINUTES_PER_HOUR;
export const MESSAGE_MAX_LENGTH = 4_000;
export const TITLE_MAX_LENGTH = 40;
export const CONVERSATION_TITLE_MAX_LENGTH = 80;
export const CONVERSATION_PREVIEW_LENGTH = 160;
export const DEFAULT_PAGE_SIZE = 20;
export const DEFAULT_MESSAGE_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;
export const REQUEST_BODY_LIMIT = "10kb";
export const AUTH_RATE_LIMIT_WINDOW_MS =
  15 * MILLISECONDS_PER_MINUTE;
export const AUTH_RATE_LIMIT_MAX = 10;
export const API_RATE_LIMIT_WINDOW_MS = MILLISECONDS_PER_MINUTE;
export const API_RATE_LIMIT_MAX = 120;
export const CHAT_RATE_LIMIT_WINDOW_MS = MILLISECONDS_PER_MINUTE;
export const MAX_AI_PROMPT_CHARACTERS = 100_000;
export const MAX_AI_SYSTEM_INSTRUCTION_CHARACTERS = 8_000;
export const API_PREFIX = "/api";

export const SOCKET_EVENTS = {
  CONNECTION: "connection",
  DISCONNECT: "disconnect",
  CONVERSATION_JOIN: "conversation:join",
  CONVERSATION_LEAVE: "conversation:leave",
  MESSAGE_SEND: "message:send",
  MESSAGE_CHUNK: "message:chunk",
  MESSAGE_COMPLETE: "message:complete",
  MESSAGE_ERROR: "message:error",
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
