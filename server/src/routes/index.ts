import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { conversationRouter } from "./conversation.routes.js";
import { feedbackRouter } from "./feedback.routes.js";
import { healthRouter } from "./health.routes.js";
import { settingsRouter } from "./settings.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/conversations", conversationRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/messages", feedbackRouter);
apiRouter.use("/health", healthRouter);
