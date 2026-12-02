import { z } from "zod";

export const messageFeedbackParamsSchema = z.object({
  id: z.string().cuid(),
});

export const upsertFeedbackSchema = z.object({
  rating: z.enum(["UP", "DOWN"]),
  comment: z.string().trim().max(500).optional(),
});

export type UpsertFeedbackInput = z.infer<typeof upsertFeedbackSchema>;
