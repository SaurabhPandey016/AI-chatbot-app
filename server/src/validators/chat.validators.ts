import { z } from "zod";
import { MESSAGE_MAX_LENGTH } from "../config/constants.js";

export const chatSendSchema = z.object({
  conversationId: z.string().cuid().optional(),
  content: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH).optional(),
  retryMessageId: z.string().cuid().optional(),
}).superRefine((input, context) => {
  if (!input.content && !input.retryMessageId) {
    context.addIssue({
      code: "custom",
      path: ["content"],
      message: "A message is required.",
    });
  }

  if (input.retryMessageId && !input.conversationId) {
    context.addIssue({
      code: "custom",
      path: ["conversationId"],
      message: "A conversation is required to retry a message.",
    });
  }
});

export const chatStopSchema = z.object({
  conversationId: z.string().cuid(),
});

export type ChatSendInput = z.infer<typeof chatSendSchema>;
export type ChatStopInput = z.infer<typeof chatStopSchema>;
