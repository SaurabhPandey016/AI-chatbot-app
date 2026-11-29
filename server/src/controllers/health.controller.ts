import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import type { ApiSuccess } from "../types/api.js";
import { successResponse } from "../utils/api-response.js";
import {
  getHealthStatus,
  type HealthStatus,
} from "../services/health.service.js";

export const getHealth = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const data = await getHealthStatus();
    const payload: ApiSuccess<HealthStatus> = successResponse(data);

    response.status(200).json(payload);
  },
);
