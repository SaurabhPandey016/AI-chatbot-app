import type { Server } from "socket.io";
import { logger } from "../utils/logger.js";

export const registerSocketHandlers = (io: Server): void => {
  io.on("connection", (socket) => {
    logger.info("Socket connected", { socketId: socket.id });
  });
};
