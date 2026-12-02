import { Router } from "express";
import {
  postMessageFeedback,
  removeMessageFeedback,
} from "../controllers/feedback.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validate } from "../middleware/validate.js";
import {
  messageFeedbackParamsSchema,
  upsertFeedbackSchema,
} from "../validators/feedback.validators.js";

export const feedbackRouter = Router();

feedbackRouter.use(requireAuth);
feedbackRouter.post(
  "/:id/feedback",
  validate({
    params: messageFeedbackParamsSchema,
    body: upsertFeedbackSchema,
  }),
  postMessageFeedback,
);
feedbackRouter.delete(
  "/:id/feedback",
  validate({ params: messageFeedbackParamsSchema }),
  removeMessageFeedback,
);
