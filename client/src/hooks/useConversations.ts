"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { api, ApiError } from "@/lib/api";
import {
  CONVERSATION_PAGE_SIZE,
  CONVERSATION_SEARCH_DEBOUNCE_MS,
} from "@/lib/constants";
import type { ConversationListItem } from "@/types/api";

export interface ConversationsState {
  conversations: ConversationListItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  isLoadingMore: boolean;
  nextCursor: string | null;
  error: string | null;
  loadMore: () => Promise<void>;
  refresh: () => void;
  renameConversation: (id: string, title: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  updateConversationTitle: (id: string, title: string) => void;
}

export function useConversations(): ConversationsState {
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [searchQuery, setSearchQueryState] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const searchVersion = useRef(0);
  const latestSearchQuery = useRef("");

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedQuery(searchQuery.trim()),
      CONVERSATION_SEARCH_DEBOUNCE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let isCurrent = true;
    const version = ++searchVersion.current;

    const loadPage = async (): Promise<void> => {
      try {
        const page = await api.conversations.list({
          q: debouncedQuery,
          limit: CONVERSATION_PAGE_SIZE,
        });

        if (
          isCurrent &&
          version === searchVersion.current &&
          debouncedQuery === latestSearchQuery.current.trim()
        ) {
          setConversations(page.conversations);
          setNextCursor(page.nextCursor);
          setError(null);
        }
      } catch (requestError) {
        if (
          isCurrent &&
          version === searchVersion.current &&
          debouncedQuery === latestSearchQuery.current.trim()
        ) {
          setError(
            requestError instanceof ApiError
              ? requestError.message
              : "Your conversations could not be loaded.",
          );
        }
      } finally {
        if (
          isCurrent &&
          version === searchVersion.current &&
          debouncedQuery === latestSearchQuery.current.trim()
        ) {
          setIsLoading(false);
        }
      }
    };

    void loadPage();

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery, refreshVersion]);

  const setSearchQuery = useCallback(
    (query: string): void => {
      latestSearchQuery.current = query;
      setSearchQueryState(query);

      if (query.trim() !== debouncedQuery) {
        setConversations([]);
        setNextCursor(null);
        setError(null);
        setIsLoading(true);
      }
    },
    [debouncedQuery],
  );

  const loadMore = useCallback(async (): Promise<void> => {
    if (!nextCursor || isLoadingMore) {
      return;
    }

    const cursor = nextCursor;
    const query = debouncedQuery;
    const version = searchVersion.current;
    setIsLoadingMore(true);

    try {
      const page = await api.conversations.list({
        q: query,
        cursor,
        limit: CONVERSATION_PAGE_SIZE,
      });

      if (
        version === searchVersion.current &&
        query === latestSearchQuery.current.trim()
      ) {
        setConversations((current) => {
          const knownIds = new Set(current.map((conversation) => conversation.id));
          return [
            ...current,
            ...page.conversations.filter(
              (conversation) => !knownIds.has(conversation.id),
            ),
          ];
        });
        setNextCursor(page.nextCursor);
      }
    } catch (requestError) {
      if (query === latestSearchQuery.current.trim()) {
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : "More conversations could not be loaded.",
        );
      }
    } finally {
      setIsLoadingMore(false);
    }
  }, [debouncedQuery, isLoadingMore, nextCursor]);

  const refresh = useCallback((): void => {
    setIsLoading(true);
    setRefreshVersion((version) => version + 1);
  }, []);

  const renameConversation = useCallback(
    async (id: string, title: string): Promise<void> => {
      const updated = await api.conversations.rename(id, title);
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === id
            ? { ...conversation, title: updated.title, updatedAt: updated.updatedAt }
            : conversation,
        ),
      );
    },
    [],
  );

  const deleteConversation = useCallback(
    async (id: string): Promise<void> => {
      await api.conversations.remove(id);
      setConversations((current) =>
        current.filter((conversation) => conversation.id !== id),
      );
    },
    [],
  );

  const updateConversationTitle = useCallback(
    (id: string, title: string): void => {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === id ? { ...conversation, title } : conversation,
        ),
      );
    },
    [],
  );

  return {
    conversations,
    searchQuery,
    setSearchQuery,
    isLoading,
    isLoadingMore,
    nextCursor,
    error,
    loadMore,
    refresh,
    renameConversation,
    deleteConversation,
    updateConversationTitle,
  };
}
