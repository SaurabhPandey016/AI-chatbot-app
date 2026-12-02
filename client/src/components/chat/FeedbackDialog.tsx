"use client";

import type { FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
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
import { FEEDBACK_COMMENT_MAX_LENGTH } from "@/lib/constants";

export function FeedbackDialog({
  isOpen,
  comment,
  isSaving,
  onOpenChange,
  onCommentChange,
  onSubmit,
}: {
  isOpen: boolean;
  comment: string;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onCommentChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>What could be better?</DialogTitle>
            <DialogDescription>
              Your feedback helps improve future responses. A comment is
              optional.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={comment}
            maxLength={FEEDBACK_COMMENT_MAX_LENGTH}
            aria-label="Optional feedback comment"
            placeholder="Share a little more (optional)"
            className="mt-4"
            autoFocus
            disabled={isSaving}
            onChange={(event) => onCommentChange(event.target.value)}
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {comment.length}/{FEEDBACK_COMMENT_MAX_LENGTH}
          </p>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              )}
              {isSaving ? "Submitting..." : "Submit feedback"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
