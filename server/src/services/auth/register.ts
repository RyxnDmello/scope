import mongoose from "mongoose";

import User from "@models/user.model";

import sessionService from "../session.service.ts";

import type { RegisterValidatorSchema } from "@validators/auth/register.validator";

import { toPublicUser } from "@type/auth";

import { hashPassword } from "@utils/encryption";

import ApiError from "@errors/ApiError";
import { isEmailDuplicate } from "@errors/MongooseError";

/**
 * Creates the account and initial session in one MongoDB transaction.
 *
 * Session writes inherit the transaction through Mongoose AsyncLocalStorage.
 *
 * @param data - Validated registration data with the original password preserved.
 * @returns The public user and initial tokens after commit.
 * @throws An ApiError for duplicate email; other transaction failures propagate.
 * @example
 * const result = await register({
 *   name: "Example User",
 *   email: "user@example.com",
 *   password: "an exact example passphrase",
 * });
 */
const register = async (data: RegisterValidatorSchema) => {
  const password = await hashPassword(data.password);

  try {
    return await mongoose.connection.transaction(async () => {
      const newUser = new User({
        name: data.name,
        email: data.email,
        password,
      });

      await newUser.save();

      const tokens = await sessionService.create(newUser._id.toHexString());

      return { user: toPublicUser(newUser), ...tokens };
    });
  } catch (error) {
    if (isEmailDuplicate(error)) {
      throw new ApiError("Email already exists", "EMAIL_ALREADY_EXISTS");
    }

    throw error;
  }
};

export default register;
