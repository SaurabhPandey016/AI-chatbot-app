"use client";

import {
  Suspense,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ChatProvider, useChatNavigation } from "@/context/ChatContext";
import { ChatLayoutProvider } from "@/context/ChatLayoutContext";
import { ConversationsProvider } from "@/context/ConversationsContext";
import { ConversationSidebar } from "@/components/chat/ConversationSidebar";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

function ChatLoadingFallback() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <aside className="hidden w-72 border-r border-border p-4 md:block">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="mt-4 h-10 w-full" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </aside>
      <div className="flex-1 p-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="mx-auto mt-24 h-28 w-2/3 max-w-lg" />
      </div>
    </div>
  );
}

function ChatWorkspaceContent({ children }: { children: ReactNode }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const {
    activeConversationId,
    startNewChat,
    selectConversation,
  } = useChatNavigation();

  const handleDeleted = useCallback(
    (conversationId: string): void => {
      if (conversationId === activeConversationId) {
        startNewChat();
      }
    },
    [activeConversationId, startNewChat],
  );

  const handleMobileNewChat = useCallback((): void => {
    setIsMobileSidebarOpen(false);
    startNewChat();
  }, [startNewChat]);

  const handleMobileSelect = useCallback(
    (conversationId: string): void => {
      setIsMobileSidebarOpen(false);
      selectConversation(conversationId);
    },
    [selectConversation],
  );
  const handleMobileDeleted = useCallback(
    (conversationId: string): void => {
      setIsMobileSidebarOpen(false);
      handleDeleted(conversationId);
    },
    [handleDeleted],
  );
  const openMobileSidebar = useCallback(
    () => setIsMobileSidebarOpen(true),
    [],
  );
  const layoutContextValue = useMemo(
    () => ({ openMobileSidebar }),
    [openMobileSidebar],
  );

  return (
    <ChatLayoutProvider value={layoutContextValue}>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
        <aside className="hidden w-72 shrink-0 border-r border-border md:block">
          <ConversationSidebar
            activeConversationId={activeConversationId}
            onNewChat={startNewChat}
            onSelect={selectConversation}
            onDeleted={handleDeleted}
          />
        </aside>
        <main className="min-h-[calc(100vh-4rem)] min-w-0 flex-1">
          {children}
        </main>
        <Sheet
          open={isMobileSidebarOpen}
          onOpenChange={setIsMobileSidebarOpen}
        >
          <SheetContent
            side="left"
            className="w-[min(20rem,85vw)] gap-0 border-r border-border bg-surface p-0"
          >
            <SheetTitle className="sr-only">Conversation history</SheetTitle>
            <SheetDescription className="sr-only">
              Search and open your previous conversations.
            </SheetDescription>
            <ConversationSidebar
              activeConversationId={activeConversationId}
              onNewChat={handleMobileNewChat}
              onSelect={handleMobileSelect}
              onDeleted={handleMobileDeleted}
            />
          </SheetContent>
        </Sheet>
      </div>
    </ChatLayoutProvider>
  );
}

export function ChatWorkspace({ children }: { children: ReactNode }) {
  return (
    <ConversationsProvider>
      <Suspense fallback={<ChatLoadingFallback />}>
        <ChatProvider>
          <ChatWorkspaceContent>{children}</ChatWorkspaceContent>
        </ChatProvider>
      </Suspense>
    </ConversationsProvider>
  );
}
