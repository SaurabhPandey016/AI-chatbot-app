import { prisma } from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import type { UpsertFeedbackInput } from "../validators/feedback.validators.js";
import { AppError } from "../utils/app-error.js";

const assertAssistantMessageOwner = async (
  userId: string,
  messageId: string,
): Promise<void> => {
  // Hide foreign message IDs and reject feedback on user-authored messages.
  const message = await prisma.message.findFirst({
    where: {
      id: messageId,
      role: "ASSISTANT",
      conversation: { is: { userId } },
    },
    select: { id: true },
  });

  if (!message) {
    throw new AppError(404, "MESSAGE_NOT_FOUND", "Assistant message not found.");
  }
};

export const upsertMessageFeedback = async (
  userId: string,
  messageId: string,
  input: UpsertFeedbackInput,
) => {
  await assertAssistantMessageOwner(userId, messageId);

  try {
    return await prisma.feedback.upsert({
      where: { messageId, userId },
      create: {
        messageId,
        userId,
        rating: input.rating,
        comment: input.comment ?? null,
      },
      update: {
        rating: input.rating,
        comment: input.comment ?? null,
      },
      select: {
        messageId: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(404, "MESSAGE_NOT_FOUND", "Assistant message not found.");
    }

    throw error;
  }
};

export const deleteMessageFeedback = async (
  userId: string,
  messageId: string,
): Promise<{ messageId: string; deleted: boolean }> => {
  await assertAssistantMessageOwner(userId, messageId);

  const result = await prisma.feedback.deleteMany({
    where: { messageId, userId },
  });

  return { messageId, deleted: result.count > 0 };
};
