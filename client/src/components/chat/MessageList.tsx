"use client";

import type { RefObject } from "react";
import { Bot, LoaderCircle, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageBubble } from "@/components/chat/MessageBubble";
import type { ChatMessageItem } from "@/hooks/useChat";
import type { FeedbackRating } from "@/types/api";

export function MessageList({
  activeConversationId,
  chatbotName,
  messages,
  isLoadingMessages,
  isLoadingOlder,
  hasOlderMessages,
  loadError,
  showJumpToLatest,
  scrollContainerRef,
  onScroll,
  onLoadOlder,
  onJumpToLatest,
  onRetry,
  onFeedback,
  onReload,
  isStreaming,
}: {
  activeConversationId: string | null;
  chatbotName: string;
  messages: ChatMessageItem[];
  isLoadingMessages: boolean;
  isLoadingOlder: boolean;
  hasOlderMessages: boolean;
  loadError: string | null;
  showJumpToLatest: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  onLoadOlder: () => void;
  onJumpToLatest: () => void;
  onRetry: (messageId: string) => void;
  onFeedback: (
    messageId: string,
    rating: FeedbackRating | null,
    comment?: string,
  ) => Promise<boolean>;
  onReload: () => void;
  isStreaming: boolean;
}) {
  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollContainerRef}
        className="h-full overflow-y-auto overscroll-contain px-3 py-5 sm:px-6 sm:py-7"
        onScroll={onScroll}
      >
        <div className="mx-auto flex min-h-full max-w-4xl flex-col gap-5">
          {hasOlderMessages && (
            <div className="sticky top-0 z-10 flex justify-center">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isLoadingOlder}
                className="rounded-full bg-surface/95 shadow-sm backdrop-blur"
                onClick={onLoadOlder}
              >
                {isLoadingOlder && (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-3.5 animate-spin"
                  />
                )}
                Load older messages
              </Button>
            </div>
          )}

          {isLoadingMessages ? (
            <div
              className="mt-8 space-y-6"
              aria-label="Loading messages"
              aria-busy="true"
            >
              <div className="ml-auto space-y-2">
                <Skeleton className="ml-auto h-12 w-2/3 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-16 w-4/5 rounded-2xl" />
                <Skeleton className="h-10 w-2/3 rounded-2xl" />
              </div>
            </div>
          ) : loadError && messages.length === 0 ? (
            <div
              role="alert"
              className="m-auto flex max-w-md flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-sm"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <Bot aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-3 text-base font-semibold">
                Conversation unavailable
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {loadError}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={onReload}
              >
                Try again
              </Button>
            </div>
          ) : messages.length === 0 ? (
            <div className="m-auto flex max-w-md flex-col items-center px-4 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-text shadow-sm">
                <MessageSquareText aria-hidden="true" className="size-6" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">
                {activeConversationId
                  ? "Start this conversation"
                  : "What would you like to explore?"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Ask a question, brainstorm an idea, or get help with a task.
                Your conversation history stays in the sidebar.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                chatbotName={chatbotName}
                onRetry={onRetry}
                onFeedback={onFeedback}
                retryDisabled={isStreaming}
              />
            ))
          )}
          {showJumpToLatest && messages.length > 0 && (
            <div className="sticky bottom-2 z-10 flex justify-center">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full bg-surface shadow-md"
                onClick={onJumpToLatest}
              >
                Jump to latest
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
