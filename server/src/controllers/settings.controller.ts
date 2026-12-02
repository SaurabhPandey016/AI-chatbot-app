import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import { updateUserSettings, getUserSettings } from "../services/settings.service.js";
import type { ApiSuccess } from "../types/api.js";
import type { UpdateSettingsInput } from "../validators/settings.validators.js";
import { AppError } from "../utils/app-error.js";
import { successResponse } from "../utils/api-response.js";
import { getValidatedRequestPart } from "../utils/validated-request.js";

const getAuthenticatedUserId = (request: Request): string => {
  if (!request.user) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  return request.user.id;
};

export const getSettings = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const data = await getUserSettings(getAuthenticatedUserId(request));
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);

export const patchSettings = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const input = getValidatedRequestPart<UpdateSettingsInput>(
      response,
      "body",
    );
    const data = await updateUserSettings(
      getAuthenticatedUserId(request),
      input,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);
