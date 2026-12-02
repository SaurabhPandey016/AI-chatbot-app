"use client";

import {
  createContext,
  useContext,
  useMemo,
  type Context,
  type ReactNode,
} from "react";
import { useChat, type ChatState } from "@/hooks/useChat";

export type ChatNavigationState = Pick<
  ChatState,
  "activeConversationId" | "startNewChat" | "selectConversation"
>;

export type ChatHeaderState = Pick<
  ChatState,
  | "conversationTitle"
  | "chatbotName"
  | "isConnected"
  | "connectionState"
>;

export type ChatTimelineState = Pick<
  ChatState,
  | "activeConversationId"
  | "messages"
  | "isLoadingMessages"
  | "isLoadingOlder"
  | "hasOlderMessages"
  | "loadError"
  | "isStreaming"
  | "showJumpToLatest"
  | "scrollContainerRef"
  | "handleMessagesScroll"
  | "jumpToLatest"
  | "loadOlderMessages"
  | "updateMessageFeedback"
  | "retryMessage"
  | "reloadMessages"
>;

export type ChatComposerState = Pick<
  ChatState,
  | "chatbotName"
  | "draft"
  | "setDraft"
  | "sendMessage"
  | "stopGeneration"
  | "isStreaming"
  | "isStopping"
  | "isConnected"
  | "connectionState"
>;

const ChatNavigationContext = createContext<ChatNavigationState | undefined>(
  undefined,
);
const ChatHeaderContext = createContext<ChatHeaderState | undefined>(
  undefined,
);
const ChatTimelineContext = createContext<ChatTimelineState | undefined>(
  undefined,
);
const ChatComposerContext = createContext<ChatComposerState | undefined>(
  undefined,
);

function useRequiredContext<T>(
  context: Context<T | undefined>,
  hookName: string,
): T {
  const value = useContext(context);

  if (!value) {
    throw new Error(`${hookName} must be used within a ChatProvider.`);
  }

  return value;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const chat = useChat();
  const navigation = useMemo<ChatNavigationState>(
    () => ({
      activeConversationId: chat.activeConversationId,
      startNewChat: chat.startNewChat,
      selectConversation: chat.selectConversation,
    }),
    [
      chat.activeConversationId,
      chat.selectConversation,
      chat.startNewChat,
    ],
  );
  const header = useMemo<ChatHeaderState>(
    () => ({
      conversationTitle: chat.conversationTitle,
      chatbotName: chat.chatbotName,
      isConnected: chat.isConnected,
      connectionState: chat.connectionState,
    }),
    [
      chat.chatbotName,
      chat.connectionState,
      chat.conversationTitle,
      chat.isConnected,
    ],
  );
  const timeline = useMemo<ChatTimelineState>(
    () => ({
      activeConversationId: chat.activeConversationId,
      messages: chat.messages,
      isLoadingMessages: chat.isLoadingMessages,
      isLoadingOlder: chat.isLoadingOlder,
      hasOlderMessages: chat.hasOlderMessages,
      loadError: chat.loadError,
      isStreaming: chat.isStreaming,
      showJumpToLatest: chat.showJumpToLatest,
      scrollContainerRef: chat.scrollContainerRef,
      handleMessagesScroll: chat.handleMessagesScroll,
      jumpToLatest: chat.jumpToLatest,
      loadOlderMessages: chat.loadOlderMessages,
      updateMessageFeedback: chat.updateMessageFeedback,
      retryMessage: chat.retryMessage,
      reloadMessages: chat.reloadMessages,
    }),
    [
      chat.activeConversationId,
      chat.handleMessagesScroll,
      chat.hasOlderMessages,
      chat.isLoadingMessages,
      chat.isLoadingOlder,
      chat.isStreaming,
      chat.jumpToLatest,
      chat.loadError,
      chat.loadOlderMessages,
      chat.messages,
      chat.reloadMessages,
      chat.retryMessage,
      chat.scrollContainerRef,
      chat.showJumpToLatest,
      chat.updateMessageFeedback,
    ],
  );
  const composer = useMemo<ChatComposerState>(
    () => ({
      chatbotName: chat.chatbotName,
      draft: chat.draft,
      setDraft: chat.setDraft,
      sendMessage: chat.sendMessage,
      stopGeneration: chat.stopGeneration,
      isStreaming: chat.isStreaming,
      isStopping: chat.isStopping,
      isConnected: chat.isConnected,
      connectionState: chat.connectionState,
    }),
    [
      chat.chatbotName,
      chat.connectionState,
      chat.draft,
      chat.isConnected,
      chat.isStopping,
      chat.isStreaming,
      chat.sendMessage,
      chat.setDraft,
      chat.stopGeneration,
    ],
  );

  return (
    <ChatNavigationContext.Provider value={navigation}>
      <ChatHeaderContext.Provider value={header}>
        <ChatTimelineContext.Provider value={timeline}>
          <ChatComposerContext.Provider value={composer}>
            {children}
          </ChatComposerContext.Provider>
        </ChatTimelineContext.Provider>
      </ChatHeaderContext.Provider>
    </ChatNavigationContext.Provider>
  );
}

export function useChatNavigation(): ChatNavigationState {
  return useRequiredContext(ChatNavigationContext, "useChatNavigation");
}

export function useChatHeader(): ChatHeaderState {
  return useRequiredContext(ChatHeaderContext, "useChatHeader");
}

export function useChatTimeline(): ChatTimelineState {
  return useRequiredContext(ChatTimelineContext, "useChatTimeline");
}

export function useChatComposer(): ChatComposerState {
  return useRequiredContext(ChatComposerContext, "useChatComposer");
}
