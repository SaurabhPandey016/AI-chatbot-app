import { rateLimit } from "express-rate-limit";
import {
  API_RATE_LIMIT_MAX,
  API_RATE_LIMIT_WINDOW_MS,
  AUTH_RATE_LIMIT_MAX,
  AUTH_RATE_LIMIT_WINDOW_MS,
} from "../config/constants.js";
import { failureResponse } from "../utils/api-response.js";

// Keep rate-limit responses consistent with the server's standard API envelope.
const createRateLimiter = (
  windowMs: number,
  limit: number,
  code: string,
  message: string,
) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_request, response): void => {
      response.status(429).json(failureResponse(message, code));
    },
  });

export const authLimiter = createRateLimiter(
  AUTH_RATE_LIMIT_WINDOW_MS,
  AUTH_RATE_LIMIT_MAX,
  "AUTH_RATE_LIMIT_EXCEEDED",
  "Too many authentication attempts. Please try again later.",
);

export const apiLimiter = createRateLimiter(
  API_RATE_LIMIT_WINDOW_MS,
  API_RATE_LIMIT_MAX,
  "RATE_LIMIT_EXCEEDED",
  "Too many requests. Please try again later.",
);
