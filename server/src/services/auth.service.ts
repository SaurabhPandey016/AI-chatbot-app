import bcrypt from "bcryptjs";
import { BCRYPT_ROUNDS } from "../config/constants.js";
import { prisma } from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import type { AuthenticatedUser } from "../types/auth.js";
import type { LoginInput, RegisterInput } from "../validators/user.validators.js";
import { AppError } from "../utils/app-error.js";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
  settings: {
    select: {
      chatbotName: true,
      theme: true,
    },
  },
} satisfies Prisma.UserSelect;

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

// Keep the account and its default settings atomic so partial registrations cannot persist.
export const registerUser = async (
  input: RegisterInput,
): Promise<AuthenticatedUser> => {
  const email = input.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "An account with this email already exists.",
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    return await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          name: input.name,
          email,
          passwordHash,
        },
        select: { id: true },
      });

      await transaction.userSettings.create({
        data: { userId: createdUser.id },
      });

      const user = await transaction.user.findUniqueOrThrow({
        where: { id: createdUser.id },
        select: publicUserSelect,
      });

      return user;
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this email already exists.",
      );
    }

    throw error;
  }
};

// Return the same credential error for unknown emails and incorrect passwords.
export const loginUser = async (input: LoginInput): Promise<AuthenticatedUser> => {
  const userWithPassword = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    select: {
      ...publicUserSelect,
      passwordHash: true,
    },
  });

  const passwordIsValid =
    userWithPassword !== null &&
    (await bcrypt.compare(input.password, userWithPassword.passwordHash));

  if (!passwordIsValid || !userWithPassword) {
    throw new AppError(401, "INVALID_CREDENTIALS", INVALID_CREDENTIALS_MESSAGE);
  }

  const { passwordHash: _passwordHash, ...user } = userWithPassword;
  return user;
};

export const getUserById = async (
  userId: string,
): Promise<AuthenticatedUser | null> =>
  prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
