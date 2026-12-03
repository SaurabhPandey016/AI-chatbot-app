import type { RequestHandler } from "express";
import { successResponse } from "../utils/api-response.js";

export const getRoot: RequestHandler = (_request, response): void => {
  response.status(200).json(
    successResponse({
      service: "CrimsonChat API",
      message: "The API is running.",
      health: "/api/health",
    }),
  );
};

export const getFavicon: RequestHandler = (_request, response): void => {
  response.status(204).end();
};
