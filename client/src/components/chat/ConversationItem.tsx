"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { ConversationDeleteDialog } from "@/components/chat/ConversationDeleteDialog";
import { ConversationTitleEditor } from "@/components/chat/ConversationTitleEditor";
import { useConversationsState } from "@/context/ConversationsContext";
import type { ConversationListItem } from "@/types/api";

export function ConversationItem({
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
  const { deleteConversation, renameConversation } = useConversationsState();
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(conversation.title);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSavingRename, setIsSavingRename] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const cancelRename = (): void => {
    setTitleDraft(conversation.title);
    setIsEditing(false);
  };

  const saveRename = async (): Promise<void> => {
    const title = titleDraft.trim();
    if (!title || isSavingRename) {
      if (!title) {
        toast.error("Conversation titles cannot be empty.");
      }
      return;
    }

    setIsSavingRename(true);
    try {
      await renameConversation(conversation.id, title);
      setIsEditing(false);
      toast.success("Conversation renamed.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The conversation could not be renamed.",
      );
    } finally {
      setIsSavingRename(false);
    }
  };

  const handleRenameKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveRename();
    } else if (event.key === "Escape" && !isSavingRename) {
      cancelRename();
    }
  };

  const confirmDelete = async (): Promise<void> => {
    if (isDeleting) {
      return;
    }

    setIsDeleting(true);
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
    } finally {
      setIsDeleting(false);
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
          <ConversationTitleEditor
            title={conversation.title}
            value={titleDraft}
            isSaving={isSavingRename}
            onChange={setTitleDraft}
            onSave={() => void saveRename()}
            onCancel={cancelRename}
            onKeyDown={handleRenameKeyDown}
          />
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

      <ConversationDeleteDialog
        title={conversation.title}
        isOpen={isDeleteOpen}
        isDeleting={isDeleting}
        onOpenChange={(open) => {
          if (!isDeleting) {
            setIsDeleteOpen(open);
          }
        }}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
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
  if (elapsedMinutes < MINUTES_PER_HOUR) {
    return formatter.format(-elapsedMinutes, "minute");
  }

  const elapsedHours = Math.floor(elapsedMinutes / MINUTES_PER_HOUR);
  if (elapsedHours < HOURS_PER_DAY) {
    return formatter.format(-elapsedHours, "hour");
  }

  const elapsedDays = Math.floor(elapsedHours / HOURS_PER_DAY);
  return formatter.format(-elapsedDays, "day");
}

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MILLISECONDS_PER_MINUTE = 60_000;
