import { env } from "./env.js";

export const getCorsOptions = () => ({
  origin: env.CLIENT_URL,
  credentials: true,
});
