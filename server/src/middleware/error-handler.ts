import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";
import { failureResponse } from "../utils/api-response.js";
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
    message = error.issues
      .map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join(".") : "request";
        return `${field}: ${issue.message}`;
      })
      .join("; ");
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    code = "DATABASE_ERROR";

    if (error.code === "P2002") {
      statusCode = 409;
      code = "RESOURCE_CONFLICT";
      message = "A record with the provided value already exists.";
    } else if (error.code === "P2025") {
      statusCode = 404;
      code = "RESOURCE_NOT_FOUND";
      message = "The requested record was not found.";
    } else if (error.code === "P2003") {
      statusCode = 409;
      code = "RELATED_RECORD_CONFLICT";
      message = "The operation conflicts with a related record.";
    }
  } else if (error instanceof Error && env.NODE_ENV !== "production") {
    message = error.message;
  }

  logger.error("Request failed", {
    method: request.method,
    path: request.originalUrl,
    code,
    error: error instanceof Error ? error.message : "Unknown error",
  });

  response.status(statusCode).json(failureResponse(message, code));
};
