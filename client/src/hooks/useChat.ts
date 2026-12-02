"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useConversationsState } from "@/context/ConversationsContext";
import { useSocket } from "@/hooks/useSocket";
import { ApiError, api } from "@/lib/api";
import {
  CHAT_MESSAGE_MAX_LENGTH,
  CHAT_SCROLL_BOTTOM_THRESHOLD_PX,
  MESSAGE_PAGE_SIZE,
} from "@/lib/constants";
import { SOCKET_EVENTS, type SocketConnectionState } from "@/types/socket";
import type {
  ChatMessage,
  Conversation,
  ConversationMessage,
  FeedbackRating,
} from "@/types/api";

export interface ChatMessageItem extends ChatMessage {
  feedbackRating: FeedbackRating | null;
  pending?: boolean;
  streaming?: boolean;
  failed?: boolean;
  failureMessage?: string;
}

export interface ChatState {
  activeConversationId: string | null;
  conversationTitle: string;
  chatbotName: string;
  messages: ChatMessageItem[];
  draft: string;
  setDraft: (draft: string) => void;
  isLoadingMessages: boolean;
  isLoadingOlder: boolean;
  hasOlderMessages: boolean;
  loadError: string | null;
  reloadMessages: () => void;
  isStreaming: boolean;
  isStopping: boolean;
  isConnected: boolean;
  connectionState: SocketConnectionState;
  showJumpToLatest: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  handleMessagesScroll: () => void;
  jumpToLatest: () => void;
  loadOlderMessages: () => Promise<void>;
  updateMessageFeedback: (
    messageId: string,
    rating: FeedbackRating | null,
    comment?: string,
  ) => Promise<boolean>;
  sendMessage: (content?: string) => void;
  stopGeneration: () => void;
  retryMessage: (messageId: string) => void;
  startNewChat: () => void;
  selectConversation: (conversationId: string) => void;
}

// Read the active ID from the shared URL so both chat routes keep one stream provider mounted.
const getConversationIdFromPath = (pathname: string): string | null => {
  const match = pathname.match(/^\/chat\/([^/]+)\/?$/);

  if (!match) {
    return null;
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
};

// The history endpoint omits conversationId because it is already present in the route.
const toChatMessage = (
  conversationId: string,
  message: ConversationMessage,
): ChatMessageItem => ({
  ...message,
  conversationId,
});

const toDisplayMessage = (message: ChatMessage): ChatMessageItem => ({
  ...message,
  feedbackRating: null,
});

// Override the two frequent transient failures with concise retry guidance.
const getFriendlyChatError = (code: string, message: string): string => {
  if (code === "AI_BUSY") {
    return "The AI is busy, please try again in a moment.";
  }

  if (code === "RATE_LIMITED") {
    return "You are sending messages too quickly. Please wait a moment and try again.";
  }

  return message;
};

// Room events are shared across tabs, so only the selected thread should change this panel.
function isRelevantConversation(
  eventConversationId: string,
  activeConversationId: string | null,
): boolean {
  return eventConversationId === activeConversationId;
}

export function useChat(): ChatState {
  const pathname = usePathname();
  const router = useRouter();
  const routeConversationId = getConversationIdFromPath(pathname);
  const { settings } = useAuth();
  const { socket, isConnected, connectionState } = useSocket();
  const {
    conversations,
    refresh: refreshConversations,
    updateConversationTitle,
  } = useConversationsState();
  const [activeConversationId, setActiveConversationId] =
    useState<string | null>(routeConversationId);
  const [conversationTitleFromHistory, setConversationTitleFromHistory] =
    useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(
    routeConversationId !== null,
  );
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [nextMessageCursor, setNextMessageCursor] = useState<string | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [historyReloadVersion, setHistoryReloadVersion] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const activeConversationIdRef = useRef(routeConversationId);
  const messagesRef = useRef<ChatMessageItem[]>([]);
  const pendingConversationCreateRef = useRef(false);
  const pendingCreatedConversationIdsRef = useRef(new Set<string>());
  const pendingUserMessageIdRef = useRef<string | null>(null);
  const activeAssistantTempIdRef = useRef<string | null>(null);
  const tokenBufferRef = useRef("");
  const tokenFrameRef = useRef<number | null>(null);
  const historyRequestIdRef = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  // Batch token-driven updates to one React render per animation frame.
  const appendBufferedTokens = useCallback((): void => {
    const tokenChunk = tokenBufferRef.current;
    const tempId = activeAssistantTempIdRef.current;
    tokenBufferRef.current = "";

    if (!tokenChunk || !tempId) {
      return;
    }

    setMessages((current) =>
      current.map((message) =>
        message.id === tempId
          ? { ...message, content: message.content + tokenChunk }
          : message,
      ),
    );
  }, []);

  // Flush pending animation-frame text before replacing a temporary stream message with its saved record.
  const flushBufferedTokens = useCallback((): void => {
    if (tokenFrameRef.current !== null) {
      window.cancelAnimationFrame(tokenFrameRef.current);
      tokenFrameRef.current = null;
    }

    appendBufferedTokens();
  }, [appendBufferedTokens]);

  const resetActiveConversation = useCallback(
    (conversationId: string | null, loading: boolean): void => {
      activeConversationIdRef.current = conversationId;
      setActiveConversationId(conversationId);
      setConversationTitleFromHistory(null);
      setMessages([]);
      setDraft("");
      setNextMessageCursor(null);
      setHasOlderMessages(false);
      setLoadError(null);
      setIsLoadingMessages(loading);
      setIsLoadingOlder(false);
      setIsStreaming(false);
      setIsStopping(false);
      setIsNearBottom(true);
      shouldAutoScrollRef.current = true;
      pendingUserMessageIdRef.current = null;
      activeAssistantTempIdRef.current = null;
      pendingConversationCreateRef.current = false;
      tokenBufferRef.current = "";
      if (tokenFrameRef.current !== null) {
        window.cancelAnimationFrame(tokenFrameRef.current);
        tokenFrameRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (routeConversationId === activeConversationIdRef.current) {
      return;
    }

    resetActiveConversation(routeConversationId, routeConversationId !== null);
  }, [resetActiveConversation, routeConversationId]);

  useEffect(() => {
    const conversationId = activeConversationId;
    const requestId = ++historyRequestIdRef.current;

    if (!conversationId) {
      return;
    }

    if (pendingCreatedConversationIdsRef.current.delete(conversationId)) {
      return;
    }

    let isCurrent = true;

    const loadMessages = async (): Promise<void> => {
      try {
        const page = await api.conversations.messages(conversationId, {
          limit: MESSAGE_PAGE_SIZE,
        });

        if (!isCurrent || requestId !== historyRequestIdRef.current) {
          return;
        }

        setConversationTitleFromHistory(page.conversation.title);
        setNextMessageCursor(page.nextCursor);
        setHasOlderMessages(page.nextCursor !== null);
        setMessages((current) => {
          const loaded = page.messages.map((message) =>
            toChatMessage(conversationId, message),
          );
          const loadedIds = new Set(loaded.map((message) => message.id));
          const liveMessages = current.filter(
            (message) =>
              (message.pending || message.streaming) &&
              !loadedIds.has(message.id),
          );

          return [...loaded, ...liveMessages];
        });
        setLoadError(null);
      } catch (requestError) {
        if (isCurrent && requestId === historyRequestIdRef.current) {
          setLoadError(
            requestError instanceof ApiError
              ? requestError.message
              : "This conversation could not be loaded.",
          );
        }
      } finally {
        if (isCurrent && requestId === historyRequestIdRef.current) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadMessages();

    return () => {
      isCurrent = false;
    };
  }, [activeConversationId, historyReloadVersion]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(
    () => () => {
      if (tokenFrameRef.current !== null) {
        window.cancelAnimationFrame(tokenFrameRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleConversationCreated = ({
      conversation,
    }: {
      conversation: Conversation;
    }): void => {
      refreshConversations();

      if (!pendingConversationCreateRef.current) {
        return;
      }

      pendingConversationCreateRef.current = false;
      pendingCreatedConversationIdsRef.current.add(conversation.id);
      activeConversationIdRef.current = conversation.id;
      setActiveConversationId(conversation.id);
      setConversationTitleFromHistory(conversation.title);
      setIsLoadingMessages(false);
      router.replace(`/chat/${encodeURIComponent(conversation.id)}`, {
        scroll: false,
      });
    };

    const handleUserMessage = ({ message }: { message: ChatMessage }): void => {
      if (
        !isRelevantConversation(
          message.conversationId,
          activeConversationIdRef.current,
        )
      ) {
        refreshConversations();
        return;
      }

      const pendingId = pendingUserMessageIdRef.current;
      pendingUserMessageIdRef.current = null;
      setMessages((current) => {
        const withoutPending = pendingId
          ? current.filter((entry) => entry.id !== pendingId)
          : current;

        if (withoutPending.some((entry) => entry.id === message.id)) {
          return withoutPending;
        }

        return [...withoutPending, toDisplayMessage(message)];
      });
    };

    const handleStreamStart = ({
      conversationId,
      tempId,
    }: {
      conversationId: string;
      tempId: string;
    }): void => {
      if (
        !isRelevantConversation(
          conversationId,
          activeConversationIdRef.current,
        )
      ) {
        return;
      }

      activeAssistantTempIdRef.current = tempId;
      setIsStreaming(true);
      setIsStopping(false);
      setMessages((current) => [
        ...current.filter((message) => !message.streaming),
        {
          id: tempId,
          conversationId,
          role: "ASSISTANT",
          content: "",
          createdAt: new Date().toISOString(),
          feedbackRating: null,
          streaming: true,
        },
      ]);
    };

    const handleToken = ({
      conversationId,
      token,
    }: {
      conversationId: string;
      token: string;
    }): void => {
      if (
        !isRelevantConversation(
          conversationId,
          activeConversationIdRef.current,
        )
      ) {
        return;
      }

      tokenBufferRef.current += token;
      if (tokenFrameRef.current === null) {
        tokenFrameRef.current = window.requestAnimationFrame(() => {
          tokenFrameRef.current = null;
          appendBufferedTokens();
        });
      }
    };

    const handleStreamEnd = ({
      conversationId,
      message,
    }: {
      conversationId: string;
      message: ChatMessage | null;
    }): void => {
      if (
        isRelevantConversation(
          conversationId,
          activeConversationIdRef.current,
        )
      ) {
        flushBufferedTokens();
        const tempId = activeAssistantTempIdRef.current;
        activeAssistantTempIdRef.current = null;
        pendingUserMessageIdRef.current = null;
        setIsStreaming(false);
        setIsStopping(false);
        setMessages((current) => {
          const withoutTemporary = tempId
            ? current.filter((entry) => entry.id !== tempId)
            : current;

          if (!message || withoutTemporary.some((entry) => entry.id === message.id)) {
            return withoutTemporary;
          }

          return [...withoutTemporary, toDisplayMessage(message)];
        });
      }

      refreshConversations();
    };

    const handleTitleUpdated = ({
      conversationId,
      title,
    }: {
      conversationId: string;
      title: string;
    }): void => {
      updateConversationTitle(conversationId, title);
      if (
        isRelevantConversation(
          conversationId,
          activeConversationIdRef.current,
        )
      ) {
        setConversationTitleFromHistory(title);
      }
    };

    const handleChatError = ({
      conversationId,
      code,
      message,
    }: {
      conversationId?: string;
      code: string;
      message: string;
    }): void => {
      if (
        !conversationId &&
        !pendingUserMessageIdRef.current &&
        !pendingConversationCreateRef.current
      ) {
        return;
      }

      if (
        conversationId &&
        !isRelevantConversation(
          conversationId,
          activeConversationIdRef.current,
        )
      ) {
        refreshConversations();
        return;
      }

      const friendlyMessage = getFriendlyChatError(code, message);
      if (
        (code === "RATE_LIMITED" || code === "STREAM_IN_PROGRESS") &&
        !pendingUserMessageIdRef.current
      ) {
        return;
      }

      toast.error(friendlyMessage);
      pendingConversationCreateRef.current = false;
      tokenBufferRef.current = "";
      if (tokenFrameRef.current !== null) {
        window.cancelAnimationFrame(tokenFrameRef.current);
        tokenFrameRef.current = null;
      }

      const pendingId = pendingUserMessageIdRef.current;
      pendingUserMessageIdRef.current = null;
      const tempId = activeAssistantTempIdRef.current;
      activeAssistantTempIdRef.current = null;
      setIsStreaming(false);
      setIsStopping(false);
      setMessages((current) => {
        const withoutTemporary = tempId
          ? current.filter((entry) => entry.id !== tempId)
          : current;
        let failedMessageId = pendingId;

        if (!failedMessageId) {
          failedMessageId = [...withoutTemporary]
            .reverse()
            .find(
              (entry) =>
                entry.role === "USER" &&
                (!conversationId || entry.conversationId === conversationId),
            )?.id ?? null;
        }

        if (!failedMessageId) {
          return withoutTemporary;
        }

        return withoutTemporary.map((entry) =>
          entry.id === failedMessageId
            ? {
                ...entry,
                failed: true,
                failureMessage: friendlyMessage,
              }
            : entry,
        );
      });
      refreshConversations();
    };

    socket.on(SOCKET_EVENTS.CHAT_CONVERSATION_CREATED, handleConversationCreated);
    socket.on(SOCKET_EVENTS.CHAT_USER_MESSAGE, handleUserMessage);
    socket.on(SOCKET_EVENTS.CHAT_STREAM_START, handleStreamStart);
    socket.on(SOCKET_EVENTS.CHAT_TOKEN, handleToken);
    socket.on(SOCKET_EVENTS.CHAT_STREAM_END, handleStreamEnd);
    socket.on(SOCKET_EVENTS.CHAT_TITLE_UPDATED, handleTitleUpdated);
    socket.on(SOCKET_EVENTS.CHAT_ERROR, handleChatError);

    return () => {
      socket.off(SOCKET_EVENTS.CHAT_CONVERSATION_CREATED, handleConversationCreated);
      socket.off(SOCKET_EVENTS.CHAT_USER_MESSAGE, handleUserMessage);
      socket.off(SOCKET_EVENTS.CHAT_STREAM_START, handleStreamStart);
      socket.off(SOCKET_EVENTS.CHAT_TOKEN, handleToken);
      socket.off(SOCKET_EVENTS.CHAT_STREAM_END, handleStreamEnd);
      socket.off(SOCKET_EVENTS.CHAT_TITLE_UPDATED, handleTitleUpdated);
      socket.off(SOCKET_EVENTS.CHAT_ERROR, handleChatError);
    };
  }, [
    appendBufferedTokens,
    flushBufferedTokens,
    refreshConversations,
    router,
    socket,
    updateConversationTitle,
  ]);

  const sendMessage = useCallback(
    (content?: string): void => {
      const normalizedContent = (content ?? draft).trim();

      if (!normalizedContent || !socket || !isConnected || isStreaming) {
        return;
      }

      if (normalizedContent.length > CHAT_MESSAGE_MAX_LENGTH) {
        toast.error(`Messages must be ${CHAT_MESSAGE_MAX_LENGTH} characters or fewer.`);
        return;
      }

      const conversationId = activeConversationIdRef.current;
      const pendingId = `pending-${crypto.randomUUID()}`;
      const pendingMessage: ChatMessageItem = {
        id: pendingId,
        conversationId: conversationId ?? "",
        role: "USER",
        content: normalizedContent,
        createdAt: new Date().toISOString(),
        feedbackRating: null,
        pending: true,
      };

      if (!conversationId) {
        pendingConversationCreateRef.current = true;
      }

      pendingUserMessageIdRef.current = pendingId;
      setMessages((current) => [...current, pendingMessage]);
      setDraft("");
      setLoadError(null);
      socket.emit(SOCKET_EVENTS.CHAT_SEND, {
        ...(conversationId ? { conversationId } : {}),
        content: normalizedContent,
      });
    },
    [draft, isConnected, isStreaming, socket],
  );

  const stopGeneration = useCallback((): void => {
    const conversationId = activeConversationIdRef.current;

    if (!socket || !isConnected || !conversationId || !isStreaming) {
      return;
    }

    setIsStopping(true);
    socket.emit(SOCKET_EVENTS.CHAT_STOP, { conversationId });
  }, [isConnected, isStreaming, socket]);

  // Reuse the saved user turn so transient failures do not duplicate chat history.
  const retryMessage = useCallback(
    (messageId: string): void => {
      const failedMessage = messagesRef.current.find(
        (message) => message.id === messageId && message.failed,
      );

      if (!failedMessage || !isConnected || isStreaming) {
        return;
      }

      const conversationId = activeConversationIdRef.current;
      if (!socket || !conversationId) {
        return;
      }

      pendingUserMessageIdRef.current = failedMessage.id;
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId
            ? { ...message, failed: false, failureMessage: undefined }
            : message,
        ),
      );
      setLoadError(null);
      socket.emit(SOCKET_EVENTS.CHAT_SEND, {
        conversationId,
        retryMessageId: failedMessage.id,
      });
    },
    [isConnected, isStreaming, socket],
  );

  // Update ratings immediately, then restore the prior value if persistence fails.
  const updateMessageFeedback = useCallback(
    async (
      messageId: string,
      rating: FeedbackRating | null,
      comment?: string,
    ): Promise<boolean> => {
      const message = messagesRef.current.find(
        (entry) => entry.id === messageId,
      );

      if (
        !message ||
        message.role !== "ASSISTANT" ||
        message.pending ||
        message.streaming
      ) {
        return false;
      }

      const previousRating = message.feedbackRating;
      setMessages((current) =>
        current.map((entry) =>
          entry.id === messageId
            ? { ...entry, feedbackRating: rating }
            : entry,
        ),
      );

      try {
        if (rating) {
          await api.feedback.upsert(messageId, {
            rating,
            ...(comment?.trim() ? { comment: comment.trim() } : {}),
          });
        } else {
          await api.feedback.remove(messageId);
        }

        return true;
      } catch (requestError) {
        setMessages((current) =>
          current.map((entry) =>
            entry.id === messageId
              ? { ...entry, feedbackRating: previousRating }
              : entry,
          ),
        );
        toast.error(
          requestError instanceof ApiError
            ? requestError.message
            : "Your feedback could not be saved. Please try again.",
        );
        return false;
      }
    },
    [],
  );

  const selectConversation = useCallback(
    (conversationId: string): void => {
      if (conversationId === activeConversationIdRef.current) {
        return;
      }

      resetActiveConversation(conversationId, true);
    },
    [resetActiveConversation],
  );

  const startNewChat = useCallback((): void => {
    const currentConversationId = activeConversationIdRef.current;

    if (
      currentConversationId &&
      isStreaming &&
      socket?.connected
    ) {
      socket.emit(SOCKET_EVENTS.CHAT_STOP, {
        conversationId: currentConversationId,
      });
    }

    resetActiveConversation(null, false);
    if (pathname !== "/chat") {
      router.push("/chat", { scroll: false });
    }
  }, [isStreaming, pathname, resetActiveConversation, router, socket]);

  const loadOlderMessages = useCallback(async (): Promise<void> => {
    const conversationId = activeConversationIdRef.current;
    const cursor = nextMessageCursor;

    if (!conversationId || !cursor || isLoadingOlder) {
      return;
    }

    setIsLoadingOlder(true);

    try {
      const page = await api.conversations.messages(conversationId, {
        cursor,
        limit: MESSAGE_PAGE_SIZE,
      });

      if (activeConversationIdRef.current !== conversationId) {
        return;
      }

      setMessages((current) => {
        const currentIds = new Set(current.map((message) => message.id));
        const olderMessages = page.messages
          .map((message) => toChatMessage(conversationId, message))
          .filter((message) => !currentIds.has(message.id));
        return [...olderMessages, ...current];
      });
      setNextMessageCursor(page.nextCursor);
      setHasOlderMessages(page.nextCursor !== null);
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Older messages could not be loaded.",
      );
    } finally {
      setIsLoadingOlder(false);
    }
  }, [isLoadingOlder, nextMessageCursor]);

  const reloadMessages = useCallback((): void => {
    setLoadError(null);
    setIsLoadingMessages(true);
    setHistoryReloadVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container && shouldAutoScrollRef.current) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "auto",
      });
    }
  }, [messages]);

  const handleMessagesScroll = useCallback((): void => {
    const container = scrollContainerRef.current;
    if (!container) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom =
      distanceFromBottom <= CHAT_SCROLL_BOTTOM_THRESHOLD_PX;
    shouldAutoScrollRef.current = nearBottom;
    setIsNearBottom(nearBottom);
  }, []);

  const jumpToLatest = useCallback((): void => {
    const container = scrollContainerRef.current;
    if (!container) {
      return;
    }

    shouldAutoScrollRef.current = true;
    setIsNearBottom(true);
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, []);

  const conversationTitle =
    (
      activeConversationId
        ? conversations.find(
            (conversation) => conversation.id === activeConversationId,
          )?.title
        : null
    ) ??
    conversationTitleFromHistory ??
    (activeConversationId ? "Conversation" : "New chat");

  return {
    activeConversationId,
    conversationTitle,
    chatbotName: settings?.chatbotName ?? "Crimson",
    messages,
    draft,
    setDraft,
    isLoadingMessages,
    isLoadingOlder,
    hasOlderMessages,
    loadError,
    reloadMessages,
    isStreaming,
    isStopping,
    isConnected,
    connectionState,
    showJumpToLatest: !isNearBottom && messages.length > 0,
    scrollContainerRef,
    handleMessagesScroll,
    jumpToLatest,
    loadOlderMessages,
    updateMessageFeedback,
    sendMessage,
    stopGeneration,
    retryMessage,
    startNewChat,
    selectConversation,
  };
}
