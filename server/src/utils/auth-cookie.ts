import type { Response } from "express";
import { COOKIE_MAX_AGE_MS } from "../config/constants.js";
import { env } from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
  path: "/",
};

export const setAuthCookie = (response: Response, token: string): void => {
  response.cookie(env.COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: COOKIE_MAX_AGE_MS,
  });
};

export const clearAuthCookie = (response: Response): void => {
  response.clearCookie(env.COOKIE_NAME, cookieOptions);
};
