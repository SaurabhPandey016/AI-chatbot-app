import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { conversationRouter } from "./conversation.routes.js";
import { healthRouter } from "./health.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/conversations", conversationRouter);
apiRouter.use("/health", healthRouter);
