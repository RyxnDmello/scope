import { errors } from "jose";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

import { generateBytes } from "@utils/generator";
import { createToken, verifyToken } from "@utils/token";

const settings = env.SECRET;

/**
 * Signs an access token bound to the persisted user and session.
 *
 * @param uid - The canonical user ObjectId string.
 * @param sid - The canonical session ObjectId string.
 * @returns The signed access JWT.
 */
export const createAccessToken = async (uid: string, sid: string) => {
  const { token } = await createToken(
    {
      sub: uid,
      sid,
      exp: settings.ACCESS_TOKEN_EXPIRY,
      iss: settings.ACCESS_TOKEN_ISSUER,
      aud: settings.ACCESS_TOKEN_AUDIENCE,
    },
    settings.ACCESS_TOKEN_SECRET,
  );

  return token;
};

/**
 * Generates a 32-byte opaque refresh token; only its HMAC digest is persisted.
 */
export const createRefreshToken = () => generateBytes();

/**
 * Verifies access claims and maps token failures to safe authentication errors.
 *
 * @param token - The Bearer access JWT.
 * @returns The verified user/session claims.
 * @throws An ApiError distinguishing expiry from other invalid credentials.
 */
export const verifyAccessToken = async (token: string) => {
  try {
    return await verifyToken(
      token,
      settings.ACCESS_TOKEN_SECRET,
      settings.ACCESS_TOKEN_ISSUER,
      settings.ACCESS_TOKEN_AUDIENCE,
    );
  } catch (error) {
    if (error instanceof errors.JWTExpired) {
      throw new ApiError("Access token expired", "ACCESS_TOKEN_EXPIRED");
    }

    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }
};
