import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { API_PREFIX, REQUEST_BODY_LIMIT } from "./config/constants.js";
import { getCorsOptions } from "./config/cors.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { originCheck } from "./middleware/origin-check.js";
import { apiLimiter } from "./middleware/rate-limiters.js";
import { apiRouter } from "./routes/index.js";
import { rootRouter } from "./routes/root.routes.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors(getCorsOptions()));
app.use(express.json({ limit: REQUEST_BODY_LIMIT }));
app.use(cookieParser());
app.use(originCheck);
app.use(rootRouter);
app.use(API_PREFIX, apiLimiter);
app.use(API_PREFIX, apiRouter);
app.use(notFound);
app.use(errorHandler);

export { app };
