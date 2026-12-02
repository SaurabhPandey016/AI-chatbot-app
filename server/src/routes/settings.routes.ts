import { Router } from "express";
import {
  getSettings,
  patchSettings,
} from "../controllers/settings.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validate } from "../middleware/validate.js";
import { updateSettingsSchema } from "../validators/settings.validators.js";

export const settingsRouter = Router();

settingsRouter.use(requireAuth);
settingsRouter.get("/", getSettings);
settingsRouter.patch(
  "/",
  validate({ body: updateSettingsSchema }),
  patchSettings,
);
