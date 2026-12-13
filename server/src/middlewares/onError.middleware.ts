import type { ErrorRequestHandler } from "express";

import ApiError from "@errors/ApiError";
import MongooseError, { isMongooseError } from "@errors/MongooseError";

const isBodyError = (error: unknown) =>
  error instanceof Error &&
  "type" in error &&
  [
    "request.aborted",
    "entity.too.large",
    "entity.parse.failed",
    "charset.unsupported",
    "encoding.unsupported",
    "request.size.invalid",
  ].includes(String(error.type));

/**
 * Maps application, parser and persistence failures to safe JSON responses.
 *
 * Delegates errors after headers have been sent to Express cleanup.
 *
 * @param error - The unknown failure forwarded by Express.
 * @param req - The unused request.
 * @param res - The response receiving only public error fields.
 * @param next - Delegates failures after response headers were sent.
 */
const onError: ErrorRequestHandler = (error: unknown, _, res, next) => {
  if (res.headersSent) {
    next(error);

    return;
  }

  let safe: ApiError;

  if (error instanceof ApiError) {
    safe = error;
  } else if (isBodyError(error)) {
    safe = new ApiError("Invalid request body", "BAD_REQUEST");
  } else if (isMongooseError(error)) {
    safe = new MongooseError(error);
  } else {
    safe = new ApiError(
      "An unexpected error occurred",
      "INTERNAL_SERVER_ERROR",
    );
  }

  res.status(safe.status).json(safe.toJSON());
};

export default onError;
