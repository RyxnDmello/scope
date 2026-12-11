import Session from "@models/session.model";

import { hashToken } from "@utils/encryption";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

/**
 * Deletes a refresh session by its keyed token digest.
 *
 * @param token - The opaque token to revoke.
 * @returns A promise that resolves for both deleted and already absent sessions.
 * @throws An ApiError if the database does not acknowledge the write.
 */
const remove = async (token: string) => {
  const result = await Session.deleteOne({
    token: hashToken(token, env.SECRET.REFRESH_TOKEN_SECRET),
  });

  if (!result.acknowledged) {
    throw new ApiError("Service unavailable", "SERVICE_UNAVAILABLE");
  }
};

export default remove;
