import { io, type Socket } from "socket.io-client";
import type {
  ChatSocketClientEvents,
  ChatSocketServerEvents,
  SocketConnectionState,
} from "@/types/socket";

const SOCKET_RECONNECTION_DELAY_MS = 1_000;
const SOCKET_MAX_RECONNECTION_DELAY_MS = 5_000;
const SOCKET_RECONNECTION_ATTEMPTS = Number.POSITIVE_INFINITY;

export type ChatSocket = Socket<
  ChatSocketServerEvents,
  ChatSocketClientEvents
>;

let chatSocket: ChatSocket | null = null;
let socketHandlersRegistered = false;
let snapshot: SocketSnapshot = {
  socket: null,
  connectionState: "disconnected",
};
const subscribers = new Set<() => void>();

export interface SocketSnapshot {
  socket: ChatSocket | null;
  connectionState: SocketConnectionState;
}

const serverSnapshot: SocketSnapshot = {
  socket: null,
  connectionState: "disconnected",
};

const publishSnapshot = (
  socket: ChatSocket | null,
  connectionState: SocketConnectionState,
): void => {
  if (
    snapshot.socket === socket &&
    snapshot.connectionState === connectionState
  ) {
    return;
  }

  snapshot = { socket, connectionState };
  subscribers.forEach((subscriber) => subscriber());
};

// Create the client only after authentication so server rendering never opens a socket.
export function getChatSocket(): ChatSocket {
  if (chatSocket) {
    return chatSocket;
  }

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;

  if (!socketUrl) {
    throw new Error(
      "The socket URL is not configured. Set NEXT_PUBLIC_SOCKET_URL and restart the client.",
    );
  }

  chatSocket = io(socketUrl, {
    autoConnect: false,
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: SOCKET_RECONNECTION_ATTEMPTS,
    reconnectionDelay: SOCKET_RECONNECTION_DELAY_MS,
    reconnectionDelayMax: SOCKET_MAX_RECONNECTION_DELAY_MS,
  }) as ChatSocket;

  return chatSocket;
}

export function subscribeToChatSocket(subscriber: () => void): () => void {
  subscribers.add(subscriber);
  return () => subscribers.delete(subscriber);
}

export function getChatSocketSnapshot(): SocketSnapshot {
  return snapshot;
}

export function getServerChatSocketSnapshot(): SocketSnapshot {
  return serverSnapshot;
}

// Keep connection state in one external store so React can subscribe without effect-driven updates.
export function connectChatSocket(): ChatSocket {
  const client = getChatSocket();

  if (!socketHandlersRegistered) {
    client.on("connect", () => publishSnapshot(client, "connected"));
    client.on("disconnect", () => {
      publishSnapshot(
        client,
        client.active ? "waking-up" : "disconnected",
      );
    });
    client.on("connect_error", () => publishSnapshot(client, "waking-up"));
    client.io.on("reconnect_attempt", () =>
      publishSnapshot(client, "waking-up"),
    );
    socketHandlersRegistered = true;
  }

  publishSnapshot(
    client,
    client.connected
      ? "connected"
      : client.active
        ? "waking-up"
        : "connecting",
  );
  client.connect();
  return client;
}

export function disconnectChatSocket(): void {
  if (chatSocket) {
    chatSocket.disconnect();
    publishSnapshot(chatSocket, "disconnected");
    return;
  }

  publishSnapshot(null, "disconnected");
}
