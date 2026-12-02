import { SOCKET_EVENTS } from "../config/constants.js";
import type { ChatSocketServer } from "../types/chat-socket.js";
import { logger } from "../utils/logger.js";

export const registerSocketHandlers = (io: ChatSocketServer): void => {
  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    logger.info("Socket connected", { socketId: socket.id });
  });
};
