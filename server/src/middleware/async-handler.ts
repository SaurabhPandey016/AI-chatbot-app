import type { NextFunction, Request, RequestHandler, Response } from "express";

type AsyncController = (
  request: Request,
  response: Response,
  next: NextFunction,
) => Promise<void>;

// Forward rejected controller promises to Express's single error handler.
export const asyncHandler =
  (controller: AsyncController): RequestHandler =>
  (request, response, next): void => {
    void controller(request, response, next).catch(next);
  };
