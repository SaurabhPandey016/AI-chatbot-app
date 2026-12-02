"use client";

import {
  createContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  connectChatSocket,
  disconnectChatSocket,
  getChatSocketSnapshot,
  getServerChatSocketSnapshot,
  subscribeToChatSocket,
  type ChatSocket,
} from "@/lib/socket";
import type { SocketConnectionState } from "@/types/socket";

export interface SocketContextValue {
  socket: ChatSocket | null;
  connectionState: SocketConnectionState;
  isConnected: boolean;
  isConnecting: boolean;
  isWakingUp: boolean;
}

export const SocketContext = createContext<SocketContextValue | undefined>(
  undefined,
);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { status: authStatus } = useAuth();
  const snapshot = useSyncExternalStore(
    subscribeToChatSocket,
    getChatSocketSnapshot,
    getServerChatSocketSnapshot,
  );

  useEffect(() => {
    if (authStatus === "checking") {
      return;
    }

    if (authStatus !== "authenticated") {
      disconnectChatSocket();
      return;
    }

    try {
      connectChatSocket();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Real-time chat could not be configured.",
      );
      return;
    }
  }, [authStatus]);

  const isSessionActive =
    authStatus === "authenticated" || authStatus === "checking";
  const activeSocket = isSessionActive ? snapshot.socket : null;
  const activeConnectionState: SocketConnectionState = activeSocket
    ? snapshot.connectionState
    : "disconnected";

  return (
    <SocketContext.Provider
      value={{
        socket: activeSocket,
        connectionState: activeConnectionState,
        isConnected: activeConnectionState === "connected",
        isConnecting: activeConnectionState === "connecting",
        isWakingUp: activeConnectionState === "waking-up",
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
