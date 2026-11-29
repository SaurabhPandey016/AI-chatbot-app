import { createServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { registerSocketHandlers } from "./sockets/register-socket-handlers.js";
import { logger } from "./utils/logger.js";

const httpServer = createServer(app);
const socketServer = new SocketServer(httpServer, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
});

registerSocketHandlers(socketServer);

httpServer.listen(env.PORT, () => {
  logger.info("CrimsonChat server listening", { port: env.PORT });
});
