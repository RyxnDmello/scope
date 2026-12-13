import { Error as MongoError, mongo } from "mongoose";

import ApiError from "./ApiError.ts";

/**
 * Recognizes only duplicate failures for the canonical single-field email index.
 */
export const isEmailDuplicate = (error: unknown): boolean =>
  error instanceof mongo.MongoServerError &&
  error.code === 11000 &&
  error.keyPattern?.email === 1 &&
  Object.keys(error.keyPattern).length === 1;

/**
 * Recognizes connectivity failures without exposing database diagnostics.
 */
export const isUnavailable = (error: unknown): boolean =>
  error instanceof Error &&
  [
    "MongoNetworkError",
    "MongoNetworkTimeoutError",
    "MongoServerSelectionError",
    "MongooseServerSelectionError",
  ].includes(error.name);

/**
 * Narrows database and connectivity failures for centralized safe error mapping.
 */
export const isMongooseError = (error: unknown): error is Error =>
  error instanceof MongoError ||
  error instanceof mongo.MongoServerError ||
  isUnavailable(error);

/**
 * Maps persistence failures to approved public error messages and status codes.
 */
class MongooseError extends ApiError {
  constructor(error: Error) {
    if (isEmailDuplicate(error)) {
      super("Email already exists", "EMAIL_ALREADY_EXISTS");

      return;
    }

    if (error instanceof MongoError.ValidationError) {
      super("Invalid request data", "VALIDATION_ERROR");

      return;
    }

    if (error instanceof MongoError.CastError) {
      super("Invalid request data", "BAD_REQUEST");

      return;
    }

    if (isUnavailable(error)) {
      super("Service unavailable", "SERVICE_UNAVAILABLE");

      return;
    }

    super("An unexpected error occurred", "INTERNAL_SERVER_ERROR");
  }
}

export default MongooseError;
