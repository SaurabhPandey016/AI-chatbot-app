import { z } from "zod";

const settingsFieldsSchema = z.object({
  chatbotName: z.string().trim().min(1).max(30).optional(),
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]).optional(),
});

export const updateSettingsSchema = settingsFieldsSchema.refine(
  (settings) => Object.keys(settings).length > 0,
  { message: "Provide at least one setting to update." },
);

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
