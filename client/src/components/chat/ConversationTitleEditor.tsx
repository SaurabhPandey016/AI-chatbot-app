"use client";

import type { KeyboardEvent } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CONVERSATION_TITLE_MAX_LENGTH } from "@/lib/constants";

export function ConversationTitleEditor({
  title,
  value,
  isSaving,
  onChange,
  onSave,
  onCancel,
  onKeyDown,
}: {
  title: string;
  value: string;
  isSaving: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Input
        aria-label={`Rename ${title}`}
        autoFocus
        disabled={isSaving}
        maxLength={CONVERSATION_TITLE_MAX_LENGTH}
        value={value}
        className="h-8 min-w-0 bg-background text-sm"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (!value.trim() && !isSaving) {
            onCancel();
          }
        }}
      />
      <button
        type="button"
        aria-label="Save conversation title"
        disabled={isSaving}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-primary-text hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onSave}
      >
        {isSaving ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Check aria-hidden="true" className="size-4" />
        )}
      </button>
      <button
        type="button"
        aria-label="Cancel renaming"
        disabled={isSaving}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onCancel}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
