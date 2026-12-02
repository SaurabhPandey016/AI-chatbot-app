import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import {
  deleteMessageFeedback,
  upsertMessageFeedback,
} from "../services/feedback.service.js";
import type { ApiSuccess } from "../types/api.js";
import type { UpsertFeedbackInput } from "../validators/feedback.validators.js";
import { AppError } from "../utils/app-error.js";
import { successResponse } from "../utils/api-response.js";
import { getValidatedRequestPart } from "../utils/validated-request.js";

const getAuthenticatedUserId = (request: Request): string => {
  if (!request.user) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  return request.user.id;
};

export const postMessageFeedback = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { id } = getValidatedRequestPart<{ id: string }>(
      response,
      "params",
    );
    const input = getValidatedRequestPart<UpsertFeedbackInput>(
      response,
      "body",
    );
    const data = await upsertMessageFeedback(
      getAuthenticatedUserId(request),
      id,
      input,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);

export const removeMessageFeedback = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { id } = getValidatedRequestPart<{ id: string }>(
      response,
      "params",
    );
    const data = await deleteMessageFeedback(
      getAuthenticatedUserId(request),
      id,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);
