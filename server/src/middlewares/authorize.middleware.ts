import type { RequestHandler } from "express";

import Session from "@models/session.model";
import User from "@models/user.model";

import { verifyAccessToken } from "@services/session/utils/token";

import ApiError from "@errors/ApiError";

/**
 * Verifies the access JWT and requires an active persisted session and user.
 *
 * Stores only server-established identity in typed response locals.
 *
 * @param req - The request carrying a Bearer access token.
 * @param res - The response receiving the authenticated identity.
 * @param next - Continues after successful authorization.
 * @throws An ApiError for missing, expired or revoked authentication.
 */
const authorize: RequestHandler = async (req, res, next) => {
  const match = req.get("Authorization")?.match(/^Bearer ([^\s,]+)$/i);

  if (!match?.[1]) {
    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }

  const payload = await verifyAccessToken(match[1]);

  const dbSession = await Session.exists({
    _id: payload.sid,
    user: payload.sub,
    expiresAt: {
      $gt: new Date(),
    },
  });

  if (!dbSession) {
    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }

  const dbUser = await User.exists({
    _id: payload.sub,
  });

  if (!dbUser) {
    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }

  res.locals.auth = {
    uid: payload.sub,
    sid: payload.sid,
  };

  return next();
};

export default authorize;
