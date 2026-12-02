"use client";

import { createContext, useContext, type ReactNode } from "react";

interface ChatLayoutContextValue {
  openMobileSidebar: () => void;
}

const ChatLayoutContext = createContext<ChatLayoutContextValue | undefined>(
  undefined,
);

export function ChatLayoutProvider({
  value,
  children,
}: {
  value: ChatLayoutContextValue;
  children: ReactNode;
}) {
  return (
    <ChatLayoutContext.Provider value={value}>
      {children}
    </ChatLayoutContext.Provider>
  );
}

export function useChatLayout(): ChatLayoutContextValue {
  const context = useContext(ChatLayoutContext);

  if (!context) {
    throw new Error("useChatLayout must be used within a ChatLayoutProvider.");
  }

  return context;
}
