import { z } from "zod";

export const createFeedbackSchema = z.object({
  messageId: z.string().cuid(),
  rating: z.enum(["UP", "DOWN"]),
  comment: z.string().trim().max(500).optional(),
});
