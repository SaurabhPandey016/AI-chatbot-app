import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { getUserById } from "../services/auth.service.js";
import { AppError } from "../utils/app-error.js";
import { asyncHandler } from "./async-handler.js";
import { verifyToken } from "../utils/auth-token.js";

export const requireAuth: RequestHandler = asyncHandler(
  async (request, _response, next): Promise<void> => {
    const token: unknown = request.cookies?.[env.COOKIE_NAME];

    if (typeof token !== "string" || token.length === 0) {
      throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
    }

    const userId = verifyToken(token);
    const user = await getUserById(userId);

    if (!user) {
      throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
    }

    request.user = user;
    next();
  },
);
