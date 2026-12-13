import Session from "@models/session.model";
import User from "@models/user.model";

import { toPublicUser } from "@type/auth";

import { sessionDates } from "@utils/date";
import { hashToken } from "@utils/encryption";
import { createAccessToken, createRefreshToken } from "./utils/token.ts";

import ApiError from "@errors/ApiError";

import env from "@constants/environment";

/**
 * Rotates an unexpired session with an atomic compare-and-set update.
 *
 * Signs before mutation; only one concurrent request can replace the stored digest.
 *
 * @param token - The current opaque refresh token.
 * @returns The public user and replacement tokens.
 * @throws An ApiError for expired, missing or already consumed sessions.
 */
const refresh = async (token: string) => {
  const tokenHash = hashToken(token, env.SECRET.REFRESH_TOKEN_SECRET);

  const dbSession = await Session.findOne(
    {
      token: tokenHash,
      expiresAt: { $gt: new Date() },
    },
    {
      _id: 1,
      user: 1,
    },
  ).lean({
    versionKey: false,
  });

  if (!dbSession) {
    throw new ApiError("Invalid session", "REFRESH_TOKEN_INVALID");
  }

  const dbUser = await User.findById(dbSession.user, {
    _id: 1,
    name: 1,
    email: 1,
  }).lean({
    versionKey: false,
  });

  if (!dbUser) {
    throw new ApiError("Invalid session", "REFRESH_TOKEN_INVALID");
  }

  const refreshToken = createRefreshToken();

  // Sign before mutation so signing failure cannot consume the stored token.
  const accessToken = await createAccessToken(
    dbUser._id.toHexString(),
    dbSession._id.toHexString(),
  );

  const result = await Session.updateOne(
    {
      _id: dbSession._id,
      user: dbSession.user,
      token: tokenHash,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        token: hashToken(refreshToken, env.SECRET.REFRESH_TOKEN_SECRET),
        ...sessionDates(env.SECRET.REFRESH_TOKEN_EXPIRY),
      },
    },
    { runValidators: true },
  );

  if (!result.acknowledged) {
    throw new ApiError("Service unavailable", "SERVICE_UNAVAILABLE");
  }

  if (result.matchedCount !== 1) {
    throw new ApiError("Invalid session", "REFRESH_TOKEN_INVALID");
  }

  if (result.modifiedCount !== 1) {
    throw new ApiError("Service unavailable", "SERVICE_UNAVAILABLE");
  }

  return {
    user: toPublicUser(dbUser),
    accessToken,
    refreshToken,
  };
};

export default refresh;
