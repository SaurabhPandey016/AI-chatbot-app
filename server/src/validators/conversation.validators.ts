import { z } from "zod";
import {
  CONVERSATION_TITLE_MAX_LENGTH,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
} from "../config/constants.js";

const pageLimitSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(MAX_PAGE_SIZE);

export const conversationIdParamsSchema = z.object({
  id: z.string().cuid(),
});

export const listConversationsQuerySchema = z.object({
  q: z.string().trim().optional(),
  cursor: z.string().cuid().optional(),
  limit: pageLimitSchema.default(DEFAULT_PAGE_SIZE),
});

export const createConversationSchema = z
  .object({
    title: z.string().trim().min(1).max(CONVERSATION_TITLE_MAX_LENGTH).optional(),
  })
  .optional()
  .default({});

export const renameConversationSchema = z.object({
  title: z.string().trim().min(1).max(CONVERSATION_TITLE_MAX_LENGTH),
});

export type ListConversationsQuery = z.infer<
  typeof listConversationsQuerySchema
>;
export type CreateConversationInput = z.infer<
  typeof createConversationSchema
>;
export type RenameConversationInput = z.infer<
  typeof renameConversationSchema
>;
