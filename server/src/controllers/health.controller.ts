import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import type { ApiSuccess } from "../types/api.js";
import {
  getHealthStatus,
  type HealthStatus,
} from "../services/health.service.js";

export const getHealth = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const payload: ApiSuccess<HealthStatus> = {
      success: true,
      data: await getHealthStatus(),
    };

    response.status(200).json(payload);
  },
);
