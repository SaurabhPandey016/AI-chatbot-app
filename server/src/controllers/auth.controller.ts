import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.js";
import type { ApiSuccess } from "../types/api.js";
import type { AuthenticatedUser } from "../types/auth.js";
import type { LoginInput, RegisterInput } from "../validators/user.validators.js";
import { loginUser, registerUser } from "../services/auth.service.js";
import { clearAuthCookie, setAuthCookie } from "../utils/auth-cookie.js";
import { signToken } from "../utils/auth-token.js";
import { successResponse } from "../utils/api-response.js";
import { AppError } from "../utils/app-error.js";
import { getValidatedRequestPart } from "../utils/validated-request.js";

// Separate Vercel and Render domains require cross-site cookies in production.
// SameSite=None must be paired with Secure so browsers accept the auth cookie.
export const register = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const input = getValidatedRequestPart<RegisterInput>(response, "body");
    const user = await registerUser(input);

    setAuthCookie(response, signToken(user.id));
    const payload: ApiSuccess<AuthenticatedUser> = successResponse(user);
    response.status(201).json(payload);
  },
);

export const login = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const input = getValidatedRequestPart<LoginInput>(response, "body");
    const user = await loginUser(input);

    setAuthCookie(response, signToken(user.id));
    const payload: ApiSuccess<AuthenticatedUser> = successResponse(user);
    response.status(200).json(payload);
  },
);

export const logout = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    clearAuthCookie(response);
    const payload: ApiSuccess<{ message: string }> = successResponse({
      message: "Logged out successfully.",
    });
    response.status(200).json(payload);
  },
);

export const getCurrentUser = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    if (!request.user) {
      throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
    }

    const payload: ApiSuccess<AuthenticatedUser> = successResponse(request.user);
    response.status(200).json(payload);
  },
);
