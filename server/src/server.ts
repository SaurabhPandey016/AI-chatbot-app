import { createServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import { app } from "./app.js";
import { getCorsOptions } from "./config/cors.js";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import type {
  ChatClientEvents,
  ChatInterServerEvents,
  ChatServerEvents,
  ChatSocketData,
} from "./types/chat-socket.js";
import { registerChatSocket } from "./sockets/chat.socket.js";
import { registerSocketHandlers } from "./sockets/register-socket-handlers.js";
import { logger } from "./utils/logger.js";

const httpServer = createServer(app);
const socketServer = new SocketServer<
  ChatClientEvents,
  ChatServerEvents,
  ChatInterServerEvents,
  ChatSocketData
>(httpServer, { cors: getCorsOptions() });

registerChatSocket(socketServer);
registerSocketHandlers(socketServer);

httpServer.listen(env.PORT, () => {
  logger.info("CrimsonChat server listening", { port: env.PORT });
});

let isShuttingDown = false;

// Close active sockets before disconnecting Prisma so in-flight requests can finish.
const shutdown = async (signal: string): Promise<void> => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  logger.info("Graceful shutdown started", { signal });

  try {
    await new Promise<void>((resolve) => {
      socketServer.close(() => resolve());
    });
    await prisma.$disconnect();
    logger.info("Graceful shutdown completed");
  } catch (error) {
    logger.error("Graceful shutdown failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    process.exitCode = 1;
  }
};

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});
