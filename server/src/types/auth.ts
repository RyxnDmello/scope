import type { Types } from "mongoose";
import type { Response } from "express";

import ApiError from "@errors/ApiError";

declare global {
  namespace Express {
    interface Locals {
      auth?: AuthIdentity;
      validated?: Partial<Record<"body" | "params" | "query", unknown>>;
    }
  }
}

/**
 * Represents the user and active session established by authorization.
 */
export interface AuthIdentity {
  uid: string;
  sid: string;
}

/**
 * Defines the public account DTO with a serialized ObjectId.
 */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Represents internal authentication data; refreshToken is sent only as a cookie.
 */
export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

/**
 * Serializes approved account fields without BSON or credential data.
 *
 * @param user - The canonical user fields returned by persistence.
 * @returns The public account DTO.
 */
export const toPublicUser = (user: {
  _id: Types.ObjectId;
  name: string;
  email: string;
}): PublicUser => ({
  id: user._id.toHexString(),
  name: user.name,
  email: user.email,
});

/**
 * Reads the identity established by authorization middleware.
 *
 * @param res - The response containing typed request-local identity.
 * @returns The authenticated user and session identifiers.
 * @throws An ApiError when authorization has not established an identity.
 */
export const authenticatedIdentity = (res: Response): AuthIdentity => {
  if (!res.locals.auth) {
    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }

  return res.locals.auth;
};
