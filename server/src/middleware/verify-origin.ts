import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Reject cross-site writes because authentication will use cookies.
export const verifyOrigin: RequestHandler = (request, _response, next): void => {
  if (SAFE_METHODS.has(request.method)) {
    next();
    return;
  }

  if (request.get("origin") !== env.CLIENT_URL) {
    next(new AppError(403, "ORIGIN_NOT_ALLOWED", "Request origin is not allowed."));
    return;
  }

  next();
};
