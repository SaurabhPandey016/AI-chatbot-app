"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { COPY_FEEDBACK_DURATION_MS } from "@/lib/constants";

// Clipboard permissions vary by browser context, so failures need visible feedback.
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = useCallback(async (text: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);

      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }

      resetTimerRef.current = setTimeout(
        () => setCopied(false),
        COPY_FEEDBACK_DURATION_MS,
      );
    } catch {
      toast.error("Clipboard access is unavailable. Please copy the text manually.");
    }
  }, []);

  useEffect(
    () => () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    },
    [],
  );

  return { copied, copy };
}
