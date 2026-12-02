import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import type { ApiSuccess } from "../types/api.js";
import type {
  CreateConversationInput,
  ListConversationsQuery,
  RenameConversationInput,
} from "../validators/conversation.validators.js";
import {
  createConversation,
  deleteConversation,
  listConversations,
  renameConversation,
} from "../services/conversation.service.js";
import { AppError } from "../utils/app-error.js";
import { successResponse } from "../utils/api-response.js";
import { getValidatedRequestPart } from "../utils/validated-request.js";

const getAuthenticatedUserId = (request: Request): string => {
  if (!request.user) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  return request.user.id;
};

export const getConversations = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const userId = getAuthenticatedUserId(request);
    const query = getValidatedRequestPart<ListConversationsQuery>(
      response,
      "query",
    );
    const data = await listConversations(userId, query);
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);

export const postConversation = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const input = getValidatedRequestPart<CreateConversationInput>(
      response,
      "body",
    );
    const data = await createConversation(
      getAuthenticatedUserId(request),
      input,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(201).json(payload);
  },
);

export const patchConversation = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { id } = getValidatedRequestPart<{ id: string }>(
      response,
      "params",
    );
    const input = getValidatedRequestPart<RenameConversationInput>(
      response,
      "body",
    );
    const data = await renameConversation(
      getAuthenticatedUserId(request),
      id,
      input,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);

export const removeConversation = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { id } = getValidatedRequestPart<{ id: string }>(
      response,
      "params",
    );
    const data = await deleteConversation(
      getAuthenticatedUserId(request),
      id,
    );
    const payload: ApiSuccess<typeof data> = successResponse(data);

    response.status(200).json(payload);
  },
);
