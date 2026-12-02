"use client";

import { useEffect, useRef } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConversationHistoryList } from "@/components/chat/ConversationHistoryList";
import { useConversationsState } from "@/context/ConversationsContext";
import { CHAT_HISTORY_ROOT_MARGIN } from "@/lib/constants";

export function ConversationSidebar({
  activeConversationId,
  onNewChat,
  onSelect,
  onDeleted,
}: {
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelect: (conversationId: string) => void;
  onDeleted: (conversationId: string) => void;
}) {
  const {
    conversations,
    searchQuery,
    setSearchQuery,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    refresh,
  } = useConversationsState();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef(loadMore);

  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const scrollContainer = scrollContainerRef.current;
    if (!sentinel || !scrollContainer) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void loadMoreRef.current();
        }
      },
      {
        root: scrollContainer,
        rootMargin: CHAT_HISTORY_ROOT_MARGIN,
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="space-y-4 border-b border-border p-4">
        <div>
          <h2
            id="conversation-history-heading"
            className="text-sm font-semibold"
          >
            Your conversations
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Search, organize, and revisit your chats.
          </p>
        </div>
        <Button
          type="button"
          size="lg"
          className="h-10 w-full rounded-xl bg-primary-gradient"
          onClick={onNewChat}
        >
          <Plus aria-hidden="true" />
          New chat
        </Button>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search conversations"
            placeholder="Search conversations"
            value={searchQuery}
            className="h-10 bg-background pl-9"
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </div>
      <div
        ref={scrollContainerRef}
        role="region"
        aria-labelledby="conversation-history-heading"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3"
      >
        <ConversationHistoryList
          conversations={conversations}
          activeConversationId={activeConversationId}
          searchQuery={searchQuery}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          error={error}
          onSelect={onSelect}
          onDeleted={onDeleted}
          onRetry={refresh}
          sentinelRef={sentinelRef}
        />
      </div>
    </div>
  );
}
