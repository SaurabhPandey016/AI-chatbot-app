import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// Reject cross-site cookie-authenticated writes when a browser supplies Origin.
export const originCheck: RequestHandler = (request, _response, next): void => {
  const origin = request.get("origin");

  if (
    !STATE_CHANGING_METHODS.has(request.method) ||
    !origin ||
    origin === env.CLIENT_URL
  ) {
    next();
    return;
  }

  next(new AppError(403, "ORIGIN_NOT_ALLOWED", "Request origin is not allowed."));
};
