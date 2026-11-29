import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import type { ApiFailure } from "../types/api.js";
import { AppError } from "../utils/app-error.js";
import { logger } from "../utils/logger.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  request,
  response,
  _next,
): void => {
  let statusCode = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "An unexpected error occurred.";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "The request contains invalid data.";
  } else if (error instanceof Error && env.NODE_ENV !== "production") {
    message = error.message;
  }

  logger.error("Request failed", {
    method: request.method,
    path: request.originalUrl,
    code,
    error: error instanceof Error ? error.message : "Unknown error",
  });

  const payload: ApiFailure = { success: false, message, code };
  response.status(statusCode).json(payload);
};
