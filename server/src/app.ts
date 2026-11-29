import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import {
  API_PREFIX,
  RATE_LIMIT_WINDOW_MS,
  REQUEST_BODY_LIMIT,
} from "./config/constants.js";
import { corsOptions } from "./config/cors.js";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { verifyOrigin } from "./middleware/verify-origin.js";
import { apiRouter } from "./routes/index.js";
import type { ApiFailure } from "./types/api.js";
import { AppError } from "./utils/app-error.js";

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: REQUEST_BODY_LIMIT }));
app.use(cookieParser());
app.use(verifyOrigin);
app.use(
  API_PREFIX,
  rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    limit: env.CHAT_RATE_LIMIT_PER_MIN,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_request, response): void => {
      const payload: ApiFailure = {
        success: false,
        message: "Too many requests. Please try again later.",
        code: "RATE_LIMIT_EXCEEDED",
      };

      response.status(429).json(payload);
    },
  }),
);
app.use(API_PREFIX, apiRouter);
app.use((_request, _response, next): void => {
  next(new AppError(404, "ROUTE_NOT_FOUND", "The requested route was not found."));
});
app.use(errorHandler);

export { app };
