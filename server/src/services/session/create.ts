import Session from "@models/session.model";

import { sessionDates } from "@utils/date";
import { hashToken } from "@utils/encryption";
import { createAccessToken, createRefreshToken } from "./utils/token.ts";

import env from "@constants/environment";

/**
 * Persists a hashed refresh session and signs its associated access token.
 *
 * @param uid - The user ObjectId string established by the auth service.
 * @returns The access token and the unpersisted opaque refresh token.
 */
const create = async (uid: string) => {
  const refreshToken = createRefreshToken();

  const newSession = new Session({
    user: uid,
    token: hashToken(refreshToken, env.SECRET.REFRESH_TOKEN_SECRET),
    ...sessionDates(env.SECRET.REFRESH_TOKEN_EXPIRY),
  });

  await newSession.save();

  const accessToken = await createAccessToken(
    uid,
    newSession._id.toHexString(),
  );

  return { accessToken, refreshToken };
};

export default create;
