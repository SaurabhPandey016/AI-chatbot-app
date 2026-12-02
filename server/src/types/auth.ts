import type { ThemeMode } from "../generated/prisma/enums.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  settings: {
    chatbotName: string;
    theme: ThemeMode;
  } | null;
}
