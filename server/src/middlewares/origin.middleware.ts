import type { RequestHandler } from "express";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

/**
 * Requires the exact configured browser origin for cookie-affecting mutations.
 *
 * @param req - The incoming mutation request.
 * @param res - The unused response.
 * @param next - Continues or forwards a safe forbidden error.
 */
const origin: RequestHandler = (req, _, next) => {
  if (!env.GLOBAL.PRODUCTION && env.GLOBAL.CLIENT_ORIGIN === "*") {
    return next();
  }

  if (req.get("Origin") !== env.GLOBAL.CLIENT_ORIGIN) {
    return next(new ApiError("Origin not allowed", "FORBIDDEN"));
  }

  return next();
};

export default origin;
