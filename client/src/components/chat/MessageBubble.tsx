"use client";

import { memo, useState, type FormEvent } from "react";
import {
  Bot,
  Check,
  Copy,
  LoaderCircle,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownMessage } from "@/components/chat/MarkdownMessage";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { FEEDBACK_COMMENT_MAX_LENGTH } from "@/lib/constants";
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
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [isSavingFeedback, setIsSavingFeedback] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  const saveFeedback = async (
    rating: FeedbackRating | null,
    comment?: string,
  ): Promise<boolean> => {
    setIsSavingFeedback(true);
    try {
      return await onFeedback(message.id, rating, comment);
    } finally {
      setIsSavingFeedback(false);
    }
  };

  const handleFeedbackSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const saved = await saveFeedback(
      "DOWN",
      feedbackComment.trim() || undefined,
    );

    if (saved) {
      setIsFeedbackDialogOpen(false);
      setFeedbackComment("");
    }
  };

  const handleUpvote = (): void => {
    void saveFeedback(message.feedbackRating === "UP" ? null : "UP");
  };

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
          className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"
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
            <MarkdownMessage content={message.content} />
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
          <div className="mt-1 flex items-center gap-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8"
              aria-label={copied ? "Message copied" : "Copy assistant message"}
              title={copied ? "Copied" : "Copy message"}
              onClick={() => void copy(message.content)}
            >
              {copied ? (
                <Check aria-hidden="true" className="size-4 text-primary" />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={`size-8 ${
                message.feedbackRating === "UP" ? "text-primary" : ""
              }`}
              aria-label={
                message.feedbackRating === "UP"
                  ? "Remove positive feedback"
                  : "Mark response as helpful"
              }
              aria-pressed={message.feedbackRating === "UP"}
              disabled={isSavingFeedback}
              onClick={handleUpvote}
            >
              <ThumbsUp
                aria-hidden="true"
                className={`size-4 ${
                  message.feedbackRating === "UP" ? "fill-primary/15" : ""
                }`}
              />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={`size-8 ${
                message.feedbackRating === "DOWN" ? "text-primary" : ""
              }`}
              aria-label="Give feedback on this response"
              aria-pressed={message.feedbackRating === "DOWN"}
              disabled={isSavingFeedback}
              onClick={() => setIsFeedbackDialogOpen(true)}
            >
              <ThumbsDown
                aria-hidden="true"
                className={`size-4 ${
                  message.feedbackRating === "DOWN" ? "fill-primary/15" : ""
                }`}
              />
            </Button>
          </div>
        )}
      </div>
      <Dialog
        open={isFeedbackDialogOpen}
        onOpenChange={setIsFeedbackDialogOpen}
      >
        <DialogContent>
          <form onSubmit={(event) => void handleFeedbackSubmit(event)}>
            <DialogHeader>
              <DialogTitle>What could be better?</DialogTitle>
              <DialogDescription>
                Your feedback helps improve future responses. A comment is
                optional.
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={feedbackComment}
              maxLength={FEEDBACK_COMMENT_MAX_LENGTH}
              aria-label="Optional feedback comment"
              placeholder="Share a little more (optional)"
              className="mt-4"
              onChange={(event) => setFeedbackComment(event.target.value)}
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">
              {feedbackComment.length}/{FEEDBACK_COMMENT_MAX_LENGTH}
            </p>
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isSavingFeedback}
                onClick={() => setIsFeedbackDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSavingFeedback}>
                {isSavingFeedback && (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                )}
                Submit feedback
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export const MessageBubble = memo(MessageBubbleComponent);
