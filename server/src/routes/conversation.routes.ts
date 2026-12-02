import { Router } from "express";
import {
  getConversations,
  patchConversation,
  postConversation,
  removeConversation,
} from "../controllers/conversation.controller.js";
import { getConversationMessages } from "../controllers/message.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validate } from "../middleware/validate.js";
import {
  conversationIdParamsSchema,
  createConversationSchema,
  listConversationsQuerySchema,
  renameConversationSchema,
} from "../validators/conversation.validators.js";
import { listMessagesQuerySchema } from "../validators/message.validators.js";

export const conversationRouter = Router();

conversationRouter.use(requireAuth);
conversationRouter.get(
  "/",
  validate({ query: listConversationsQuerySchema }),
  getConversations,
);
conversationRouter.post(
  "/",
  validate({ body: createConversationSchema }),
  postConversation,
);
conversationRouter.get(
  "/:id/messages",
  validate({
    params: conversationIdParamsSchema,
    query: listMessagesQuerySchema,
  }),
  getConversationMessages,
);
conversationRouter.patch(
  "/:id",
  validate({
    params: conversationIdParamsSchema,
    body: renameConversationSchema,
  }),
  patchConversation,
);
conversationRouter.delete(
  "/:id",
  validate({ params: conversationIdParamsSchema }),
  removeConversation,
);
