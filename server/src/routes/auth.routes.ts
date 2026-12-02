import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/auth.controller.js";
import { authLimiter } from "../middleware/rate-limiters.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validate } from "../middleware/validate.js";
import {
  loginSchema,
  registerSchema,
} from "../validators/user.validators.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  authLimiter,
  validate({ body: registerSchema }),
  register,
);
authRouter.post(
  "/login",
  authLimiter,
  validate({ body: loginSchema }),
  login,
);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);
