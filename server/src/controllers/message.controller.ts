import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import type { ApiSuccess } from "../types/api.js";
import type { ListMessagesQuery } from "../validators/message.validators.js";
import { listConversationMessages } from "../services/message.service.js";
import { AppError } from "../utils/app-error.js";
import { successResponse } from "../utils/api-response.js";
import { getValidatedRequestPart } from "../utils/validated-request.js";

export const getConversationMessages = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    if (!request.user) {
      throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
    }

    const { id } = getValidatedRequestPart<{ id: string }>(
      response,
      "params",
    );
    const query = getValidatedRequestPart<ListMessagesQuery>(
      response,
      "query",
    );
    const data = await listConversationMessages(request.user.id, id, query);
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);
