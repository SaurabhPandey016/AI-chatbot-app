"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useConversationsState } from "@/context/ConversationsContext";
import {
  HOURS_PER_DAY,
  CHAT_HISTORY_ROOT_MARGIN,
  CONVERSATION_TITLE_MAX_LENGTH,
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_MINUTE,
  MINUTES_PER_HOUR,
} from "@/lib/constants";
import type { ConversationListItem } from "@/types/api";

type ConversationGroup = "Today" | "Yesterday" | "Previous 7 days" | "Older";

const groupOrder: ConversationGroup[] = [
  "Today",
  "Yesterday",
  "Previous 7 days",
  "Older",
];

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
  return daysAgo <= 7 ? "Previous 7 days" : "Older";
}

function formatRelativeTime(updatedAt: string): string {
  const elapsedMs = Date.now() - new Date(updatedAt).getTime();

  if (!Number.isFinite(elapsedMs)) {
    return "Recently";
  }

  const elapsedMinutes = Math.floor(elapsedMs / MILLISECONDS_PER_MINUTE);
  if (elapsedMinutes < 1) {
    return "Just now";
  }

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (elapsedMinutes < 60) {
    return formatter.format(-elapsedMinutes, "minute");
  }

  const elapsedHours = Math.floor(elapsedMinutes / MINUTES_PER_HOUR);
  if (elapsedHours < 24) {
    return formatter.format(-elapsedHours, "hour");
  }

  const elapsedDays = Math.floor(elapsedHours / HOURS_PER_DAY);
  return formatter.format(-elapsedDays, "day");
}

function groupConversations(
  conversations: ConversationListItem[],
): Map<ConversationGroup, ConversationListItem[]> {
  const groups = new Map<ConversationGroup, ConversationListItem[]>(
    groupOrder.map((group) => [group, []]),
  );

  for (const conversation of conversations) {
    groups.get(getConversationGroup(conversation.updatedAt))?.push(conversation);
  }

  return groups;
}

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDeleted,
}: {
  conversation: ConversationListItem;
  isActive: boolean;
  onSelect: (conversationId: string) => void;
  onDeleted: (conversationId: string) => void;
}) {
  const {
    deleteConversation,
    renameConversation,
  } = useConversationsState();
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(conversation.title);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const cancelRename = (): void => {
    setTitleDraft(conversation.title);
    setIsEditing(false);
  };

  const saveRename = async (): Promise<void> => {
    const title = titleDraft.trim();

    if (!title) {
      toast.error("Conversation titles cannot be empty.");
      return;
    }

    try {
      await renameConversation(conversation.id, title);
      setIsEditing(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The conversation could not be renamed.",
      );
    }
  };

  const handleRenameKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveRename();
    } else if (event.key === "Escape") {
      cancelRename();
    }
  };

  const confirmDelete = async (): Promise<void> => {
    try {
      await deleteConversation(conversation.id);
      setIsDeleteOpen(false);
      onDeleted(conversation.id);
      toast.success("Conversation deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The conversation could not be deleted.",
      );
    }
  };

  return (
    <>
      <div
        className={`group relative rounded-xl border p-2 transition-colors ${
          isActive
            ? "border-primary/25 bg-primary-soft/70"
            : "border-transparent hover:border-border hover:bg-surface-2"
        }`}
      >
        {isEditing ? (
          <div className="flex items-center gap-1">
            <Input
              aria-label={`Rename ${conversation.title}`}
              autoFocus
              maxLength={CONVERSATION_TITLE_MAX_LENGTH}
              value={titleDraft}
              className="h-8 min-w-0 bg-background text-sm"
              onChange={(event) => setTitleDraft(event.target.value)}
              onKeyDown={handleRenameKeyDown}
              onBlur={() => {
                if (!titleDraft.trim()) {
                  cancelRename();
                }
              }}
            />
            <button
              type="button"
              aria-label="Save conversation title"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => void saveRename()}
            >
              <Check aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Cancel renaming"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              onMouseDown={(event) => event.preventDefault()}
              onClick={cancelRename}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-start gap-1">
            <Link
              href={`/chat/${encodeURIComponent(conversation.id)}`}
              aria-current={isActive ? "page" : undefined}
              className="min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={() => onSelect(conversation.id)}
            >
              <span className="block truncate text-sm font-medium">
                {conversation.title}
              </span>
              <time
                dateTime={conversation.updatedAt}
                className="mt-1 block text-xs text-muted-foreground"
              >
                {formatRelativeTime(conversation.updatedAt)}
              </time>
            </Link>
            <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button
                type="button"
                aria-label={`Rename ${conversation.title}`}
                title="Rename conversation"
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => {
                  setTitleDraft(conversation.title);
                  setIsEditing(true);
                }}
              >
                <Pencil aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${conversation.title}`}
                title="Delete conversation"
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this conversation?</DialogTitle>
            <DialogDescription>
              {conversation.title} and its messages will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmDelete()}
            >
              Delete conversation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ConversationSidebarComponent({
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

  const groupedConversations = groupConversations(conversations);
  const hasConversations = conversations.length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="space-y-4 border-b border-border p-4">
        <div>
          <p className="text-sm font-semibold">Your conversations</p>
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
        className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3"
        aria-label="Conversation history"
      >
        {isLoading ? (
          <div className="space-y-3 p-1" aria-label="Loading conversations">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="space-y-2 rounded-xl p-2">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            ))}
          </div>
        ) : error && !hasConversations ? (
          <div role="alert" className="rounded-xl border border-border p-3">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={refresh}
            >
              Try again
            </Button>
          </div>
        ) : !hasConversations ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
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
        ) : (
          <>
            {error && (
              <p role="alert" className="rounded-lg bg-destructive/5 p-2 text-xs text-destructive">
                {error}
              </p>
            )}
            {groupOrder.map((group) => {
              const groupItems = groupedConversations.get(group) ?? [];
              if (groupItems.length === 0) {
                return null;
              }

              return (
                <section key={group} aria-labelledby={`group-${group}`}>
                  <h2
                    id={`group-${group}`}
                    className="mb-2 px-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                  >
                    {group}
                  </h2>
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
      </div>
    </div>
  );
}

export const ConversationSidebar = memo(ConversationSidebarComponent);
