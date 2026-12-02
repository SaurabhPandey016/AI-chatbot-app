"use client";

import type { RefObject } from "react";
import { MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConversationItem } from "@/components/chat/ConversationItem";
import {
  MILLISECONDS_PER_DAY,
} from "@/lib/constants";
import type { ConversationListItem } from "@/types/api";

type ConversationGroup = "Today" | "Yesterday" | "Previous 7 days" | "Older";

const GROUP_ORDER: ConversationGroup[] = [
  "Today",
  "Yesterday",
  "Previous 7 days",
  "Older",
];
const DAYS_IN_WEEK = 7;

export function ConversationHistoryList({
  conversations,
  activeConversationId,
  searchQuery,
  isLoading,
  isLoadingMore,
  error,
  onSelect,
  onDeleted,
  onRetry,
  sentinelRef,
}: {
  conversations: ConversationListItem[];
  activeConversationId: string | null;
  searchQuery: string;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  onSelect: (conversationId: string) => void;
  onDeleted: (conversationId: string) => void;
  onRetry: () => void;
  sentinelRef: RefObject<HTMLDivElement | null>;
}) {
  const groupedConversations = groupConversations(conversations);
  const hasConversations = conversations.length > 0;

  return (
    <>
      {isLoading ? (
        <ConversationSkeleton />
      ) : error && !hasConversations ? (
        <div role="alert" className="rounded-xl border border-border p-3">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={onRetry}
          >
            Try again
          </Button>
        </div>
      ) : !hasConversations ? (
        <EmptyHistory searchQuery={searchQuery} />
      ) : (
        <>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/5 p-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}
          {GROUP_ORDER.map((group) => {
            const groupItems = groupedConversations.get(group) ?? [];
            if (groupItems.length === 0) {
              return null;
            }

            return (
              <section key={group} aria-labelledby={`group-${group}`}>
                <h3
                  id={`group-${group}`}
                  className="mb-2 px-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {group}
                </h3>
                <div className="space-y-1">
                  {groupItems.map((conversation) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      isActive={conversation.id === activeConversationId}
                      onSelect={onSelect}
                      onDeleted={onDeleted}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
      {isLoadingMore && (
        <div className="space-y-2 p-2" aria-label="Loading more conversations">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      )}
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
    </>
  );
}

function ConversationSkeleton() {
  return (
    <div className="space-y-3 p-1" aria-label="Loading conversations">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="space-y-2 rounded-xl p-2">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

function EmptyHistory({ searchQuery }: { searchQuery: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
        <MessageSquareText aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 text-sm font-medium">
        {searchQuery ? "No matching conversations" : "No conversations yet"}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {searchQuery
          ? "Try a different search term."
          : "Start a new chat to see it here."}
      </p>
    </div>
  );
}

function getConversationGroup(updatedAt: string): ConversationGroup {
  const updatedDate = new Date(updatedAt);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const conversationDay = new Date(
    updatedDate.getFullYear(),
    updatedDate.getMonth(),
    updatedDate.getDate(),
  ).getTime();
  const daysAgo = Math.floor(
    (startOfToday - conversationDay) / MILLISECONDS_PER_DAY,
  );

  if (daysAgo <= 0) {
    return "Today";
  }
  if (daysAgo === 1) {
    return "Yesterday";
  }
  return daysAgo <= DAYS_IN_WEEK ? "Previous 7 days" : "Older";
}

function groupConversations(
  conversations: ConversationListItem[],
): Map<ConversationGroup, ConversationListItem[]> {
  const groups = new Map<ConversationGroup, ConversationListItem[]>(
    GROUP_ORDER.map((group) => [group, []]),
  );

  for (const conversation of conversations) {
    groups.get(getConversationGroup(conversation.updatedAt))?.push(conversation);
  }

  return groups;
}
