import { prisma } from "../config/prisma.js";
import type { UpdateSettingsInput } from "../validators/settings.validators.js";

const settingsSelect = {
  chatbotName: true,
  theme: true,
} as const;

export const getUserSettings = async (userId: string) => {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: settingsSelect,
  });

  if (settings) {
    return settings;
  }

  return prisma.userSettings.upsert({
    where: { userId },
    create: { userId },
    update: {},
    select: settingsSelect,
  });
};

export const updateUserSettings = async (
  userId: string,
  input: UpdateSettingsInput,
) =>
  prisma.userSettings.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
    select: settingsSelect,
  });
