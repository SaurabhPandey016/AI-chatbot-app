import type { Response } from "express";
import { AppError } from "./app-error.js";

type RequestPart = "body" | "query" | "params";

// Expose the parser output to controllers because Express keeps request types broad.
export const getValidatedRequestPart = <TData>(
  response: Response,
  part: RequestPart,
): TData => {
  const data: unknown = response.locals.validatedRequest?.[part];

  if (typeof data !== "object" || data === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Request data is invalid.");
  }

  return data as TData;
};
