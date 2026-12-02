"use client";

import { memo, useRef, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, LoaderCircle, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useChatComposer } from "@/context/ChatContext";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/lib/constants";

const SHOW_CHARACTER_COUNT_AT = CHAT_MESSAGE_MAX_LENGTH - 200;

function ChatComposerComponent() {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const {
    chatbotName,
    draft,
    setDraft,
    sendMessage,
    stopGeneration,
    isStreaming,
    isStopping,
    isConnected,
    connectionState,
  } = useChatComposer();

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>,
  ): void => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      sendMessage();
    }
  };

  const connectionNotice =
    connectionState === "waking-up"
      ? "Waking up the server..."
      : "Reconnecting to the chat...";

  return (
    <div className="border-t border-border bg-background px-3 py-3 sm:px-5 sm:py-4">
      {!isConnected && (
        <p
          role="status"
          className="mx-auto mb-2 flex max-w-4xl items-center gap-2 text-xs text-amber-700 dark:text-amber-300"
        >
          <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
          {connectionNotice}
        </p>
      )}
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl rounded-2xl border border-border bg-surface p-2 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring/40"
      >
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            aria-label="Message"
            placeholder={
              isConnected
                ? `Message ${chatbotName}...`
                : "Waiting for the chat server to reconnect..."
            }
            rows={1}
            maxLength={CHAT_MESSAGE_MAX_LENGTH}
            disabled={!isConnected}
            value={draft}
            className="max-h-48 min-h-12 flex-1 border-0 bg-transparent px-3 py-3 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0 disabled:bg-transparent"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          {isStreaming ? (
            <Button
              type="button"
              size="icon"
              variant="destructive"
              aria-label={isStopping ? "Stopping response" : "Stop response"}
              title={isStopping ? "Stopping response" : "Stop response"}
              disabled={!isConnected || isStopping}
              className="mb-1 size-10 shrink-0 rounded-xl"
              onClick={stopGeneration}
            >
              {isStopping ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Square aria-hidden="true" className="size-4 fill-current" />
              )}
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              title="Send message"
              disabled={!isConnected || !draft.trim()}
              className="mb-1 size-10 shrink-0 rounded-xl bg-primary-gradient"
            >
              <ArrowUp aria-hidden="true" className="size-5" />
            </Button>
          )}
        </div>
        <div className="flex min-h-5 items-center justify-between gap-3 px-3 pb-1 text-[11px] text-muted-foreground">
          <span>
            Enter to send <span aria-hidden="true">|</span> Shift+Enter for a new
            line
          </span>
          {draft.length >= SHOW_CHARACTER_COUNT_AT && (
            <span
              aria-live="polite"
              className={
                draft.length >= CHAT_MESSAGE_MAX_LENGTH
                  ? "font-medium text-destructive"
                  : undefined
              }
            >
              {draft.length.toLocaleString()} /{" "}
              {CHAT_MESSAGE_MAX_LENGTH.toLocaleString()}
            </span>
          )}
        </div>
      </form>
      <p className="mx-auto mt-2 max-w-4xl text-center text-[10px] leading-4 text-muted-foreground">
        CrimsonChat can make mistakes. Review important information.
      </p>
    </div>
  );
}

export const ChatComposer = memo(ChatComposerComponent);
