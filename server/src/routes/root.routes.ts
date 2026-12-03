import { Router } from "express";
import { getFavicon, getRoot } from "../controllers/root.controller.js";

export const rootRouter = Router();

rootRouter.get("/", getRoot);
rootRouter.get("/favicon.ico", getFavicon);
