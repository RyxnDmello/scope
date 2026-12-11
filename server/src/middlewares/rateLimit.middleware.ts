import { rateLimit } from "express-rate-limit";

import ApiError from "@errors/ApiError";

export const SESSION_ATTEMPTS = 60;
export const CREDENTIAL_ATTEMPTS = 10;
export const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;

/**
 * Creates an independent in-memory authentication attempt budget.
 *
 * @param limit - The maximum requests per IP during the shared window.
 * @returns Express middleware that forwards a safe rate-limit error.
 */
export const authLimiter = (limit: number) =>
  rateLimit({
    windowMs: AUTH_RATE_WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(new ApiError("Too many requests", "RATE_LIMIT_EXCEEDED")),
  });

export const sessionsLimiter = authLimiter(SESSION_ATTEMPTS);
export const credentialsLimiter = authLimiter(CREDENTIAL_ATTEMPTS);
