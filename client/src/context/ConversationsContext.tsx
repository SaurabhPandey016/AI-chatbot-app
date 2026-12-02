"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  useConversations,
  type ConversationsState,
} from "@/hooks/useConversations";

const ConversationsContext = createContext<ConversationsState | undefined>(
  undefined,
);

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const conversations = useConversations();

  return (
    <ConversationsContext.Provider value={conversations}>
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversationsState(): ConversationsState {
  const context = useContext(ConversationsContext);

  if (!context) {
    throw new Error(
      "useConversationsState must be used within a ConversationsProvider.",
    );
  }

  return context;
}
