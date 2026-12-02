"use client";

import { memo } from "react";
import { Bot, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownMessage } from "@/components/chat/MarkdownMessage";
import { MessageActions } from "@/components/chat/MessageActions";
import type { ChatMessageItem } from "@/hooks/useChat";
import type { FeedbackRating } from "@/types/api";

interface MessageBubbleProps {
  message: ChatMessageItem;
  chatbotName: string;
  onRetry: (messageId: string) => void;
  onFeedback: (
    messageId: string,
    rating: FeedbackRating | null,
    comment?: string,
  ) => Promise<boolean>;
  retryDisabled: boolean;
}

function TypingIndicator() {
  return (
    <span
      aria-label="Generating a response"
      className="inline-flex items-center gap-1.5 py-1"
    >
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:150ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:300ms]" />
    </span>
  );
}

function MessageBubbleComponent({
  message,
  chatbotName,
  onRetry,
  onFeedback,
  retryDisabled,
}: MessageBubbleProps) {
  const isUser = message.role === "USER";

  const canShowActions =
    !isUser &&
    !message.streaming &&
    !message.pending &&
    !message.failed &&
    message.content.length > 0;

  return (
    <article
      aria-label={isUser ? "Your message" : "Assistant message"}
      className={`flex w-full gap-3 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <span
          role="img"
          aria-label={`${chatbotName} avatar`}
          title={chatbotName}
          className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
        >
          <Bot aria-hidden="true" className="size-4" />
        </span>
      )}
      <div
        className={`flex min-w-0 max-w-[88%] flex-col sm:max-w-[78%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
            isUser
              ? "rounded-br-md bg-primary-gradient text-white"
              : "rounded-bl-md border border-border bg-surface text-foreground"
          } ${message.pending ? "opacity-75" : ""}`}
        >
          {message.streaming && message.content.length === 0 ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <MarkdownMessage
              content={message.content}
              isStreaming={message.streaming}
            />
          )}
          {message.pending && (
            <span className="mt-1 flex items-center gap-1 text-xs text-white/75">
              <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
              Sending
            </span>
          )}
        </div>
        {message.failed && (
          <div
            role="alert"
            className="mt-2 flex flex-wrap items-center gap-2 text-xs text-destructive"
          >
            <span>{message.failureMessage}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 border-destructive/30 px-2 text-destructive hover:bg-destructive/5"
              disabled={retryDisabled}
              onClick={() => onRetry(message.id)}
            >
              <RotateCcw aria-hidden="true" className="size-3" />
              Retry
            </Button>
          </div>
        )}
        {canShowActions && (
          <MessageActions message={message} onFeedback={onFeedback} />
        )}
      </div>
    </article>
  );
}

export const MessageBubble = memo(MessageBubbleComponent);
