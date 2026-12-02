import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./app-error.js";

const TOKEN_OPTIONS: SignOptions = {
  expiresIn: env.JWT_EXPIRES_IN,
};

export const signToken = (userId: string): string =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, TOKEN_OPTIONS);

export const verifyToken = (token: string): string => {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (typeof payload === "object" && typeof payload.sub === "string") {
      return payload.sub;
    }
  } catch {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
};
