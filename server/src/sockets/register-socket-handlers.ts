import type { Server } from "socket.io";
import { SOCKET_EVENTS } from "../config/constants.js";
import { logger } from "../utils/logger.js";

export const registerSocketHandlers = (io: Server): void => {
  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    logger.info("Socket connected", { socketId: socket.id });
  });
};
