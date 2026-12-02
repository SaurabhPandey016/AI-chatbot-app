import { z } from "zod";
import { MESSAGE_MAX_LENGTH } from "../config/constants.js";

export const chatSendSchema = z.object({
  conversationId: z.string().cuid().optional(),
  content: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
});

export const chatStopSchema = z.object({
  conversationId: z.string().cuid(),
});

export type ChatSendInput = z.infer<typeof chatSendSchema>;
export type ChatStopInput = z.infer<typeof chatStopSchema>;
