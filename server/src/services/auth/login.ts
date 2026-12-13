import User from "@models/user.model";

import sessionService from "../session.service.ts";

import type { LoginValidatorSchema } from "@validators/auth/login.validator";

import { toPublicUser } from "@type/auth";

import { hashPassword, verifyPassword } from "@utils/encryption";

import ApiError from "@errors/ApiError";

let dummyHash: Promise<string> | undefined;

/**
 * Verifies exact password bytes and creates a persisted authentication session.
 *
 * Missing accounts perform dummy password verification with the same generic failure.
 *
 * @param data - Normalized, validated login credentials.
 * @returns The public user and access/refresh tokens.
 * @throws An ApiError for invalid credentials; persistence failures propagate.
 */
const login = async (data: LoginValidatorSchema) => {
  const dbUser = await User.findOne(
    {
      email: data.email,
    },
    {
      _id: 1,
      name: 1,
      email: 1,
      password: 1,
    },
  ).lean({
    versionKey: false,
  });

  const hash =
    dbUser?.password ??
    (await (dummyHash ??= hashPassword("Scope synthetic dummy password")));

  const valid = await verifyPassword(data.password, hash);

  if (!dbUser || !valid) {
    throw new ApiError("Invalid credentials", "INVALID_CREDENTIALS");
  }

  const tokens = await sessionService.create(dbUser._id.toHexString());

  return {
    user: toPublicUser(dbUser),
    ...tokens,
  };
};

export default login;
