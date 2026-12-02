import { z } from "zod";
import {
  DEFAULT_MESSAGE_PAGE_SIZE,
  MAX_PAGE_SIZE,
} from "../config/constants.js";
import { conversationIdParamsSchema } from "./conversation.validators.js";

export const messageParamsSchema = conversationIdParamsSchema;

export const listMessagesQuerySchema = z.object({
  cursor: z.string().cuid().optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .default(DEFAULT_MESSAGE_PAGE_SIZE),
});

export type ListMessagesQuery = z.infer<typeof listMessagesQuerySchema>;
