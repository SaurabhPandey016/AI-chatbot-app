"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeedbackDialog } from "@/components/chat/FeedbackDialog";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import type { ChatMessageItem } from "@/hooks/useChat";
import type { FeedbackRating } from "@/types/api";

export function MessageActions({
  message,
  onFeedback,
}: {
  message: ChatMessageItem;
  onFeedback: (
    messageId: string,
    rating: FeedbackRating | null,
    comment?: string,
  ) => Promise<boolean>;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  const saveFeedback = async (
    rating: FeedbackRating | null,
    feedbackComment?: string,
  ): Promise<boolean> => {
    setIsSaving(true);
    try {
      return await onFeedback(message.id, rating, feedbackComment);
    } finally {
      setIsSaving(false);
    }
  };

  const submitFeedback = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const saved = await saveFeedback(
      "DOWN",
      comment.trim() || undefined,
    );

    if (saved) {
      setIsDialogOpen(false);
      setComment("");
    }
  };

  return (
    <>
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
            <Check aria-hidden="true" className="size-4 text-primary-text" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={`size-8 ${
            message.feedbackRating === "UP" ? "text-primary-text" : ""
          }`}
          aria-label={
            message.feedbackRating === "UP"
              ? "Remove positive feedback"
              : "Mark response as helpful"
          }
          aria-pressed={message.feedbackRating === "UP"}
          disabled={isSaving}
          onClick={() =>
            void saveFeedback(message.feedbackRating === "UP" ? null : "UP")
          }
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
            message.feedbackRating === "DOWN" ? "text-primary-text" : ""
          }`}
          aria-label="Give feedback on this response"
          aria-pressed={message.feedbackRating === "DOWN"}
          disabled={isSaving}
          onClick={() => setIsDialogOpen(true)}
        >
          <ThumbsDown
            aria-hidden="true"
            className={`size-4 ${
              message.feedbackRating === "DOWN" ? "fill-primary/15" : ""
            }`}
          />
        </Button>
      </div>
      <FeedbackDialog
        isOpen={isDialogOpen}
        comment={comment}
        isSaving={isSaving}
        onOpenChange={(open) => {
          if (!isSaving) {
            setIsDialogOpen(open);
          }
        }}
        onCommentChange={setComment}
        onSubmit={(event) => void submitFeedback(event)}
      />
    </>
  );
}
