"use client";

import { memo } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageList } from "@/components/chat/MessageList";
import { useChatLayout } from "@/context/ChatLayoutContext";
import { useChatHeader, useChatTimeline } from "@/context/ChatContext";

function ChatPanelHeaderComponent() {
  const { openMobileSidebar } = useChatLayout();
  const { conversationTitle, chatbotName } = useChatHeader();

  return (
    <header className="flex min-h-16 shrink-0 items-center gap-3 border-b border-border bg-surface/80 px-3 py-2 backdrop-blur sm:px-5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open conversation history"
          className="shrink-0 md:hidden"
          onClick={openMobileSidebar}
        >
          <Menu aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold sm:text-base">
            {conversationTitle}
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            Chatting with {chatbotName}
          </p>
        </div>
    </header>
  );
}

const ChatPanelHeader = memo(ChatPanelHeaderComponent);

export function ChatPanel() {
  const {
    activeConversationId,
    messages,
    isLoadingMessages,
    isLoadingOlder,
    hasOlderMessages,
    loadError,
    isStreaming,
    showJumpToLatest,
    scrollContainerRef,
    handleMessagesScroll,
    jumpToLatest,
    loadOlderMessages,
    retryMessage,
    reloadMessages,
    updateMessageFeedback,
  } = useChatTimeline();
  const { chatbotName } = useChatHeader();

  return (
    <section className="flex h-[calc(100vh-4rem)] min-h-[34rem] flex-col bg-background">
      <ChatPanelHeader />
      <MessageList
        activeConversationId={activeConversationId}
        chatbotName={chatbotName}
        messages={messages}
        isLoadingMessages={isLoadingMessages}
        isLoadingOlder={isLoadingOlder}
        hasOlderMessages={hasOlderMessages}
        loadError={loadError}
        showJumpToLatest={showJumpToLatest}
        scrollContainerRef={scrollContainerRef}
        onScroll={handleMessagesScroll}
        onLoadOlder={() => void loadOlderMessages()}
        onJumpToLatest={jumpToLatest}
        onRetry={retryMessage}
        onFeedback={updateMessageFeedback}
        onReload={reloadMessages}
        isStreaming={isStreaming}
      />
      <ChatComposer />
    </section>
  );
}
