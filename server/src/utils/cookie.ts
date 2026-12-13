import type { Request, Response, CookieOptions } from "express";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

/**
 * Defines matching host-only signed refresh-cookie set/clear attributes.
 */
export const cookieOptions: CookieOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "strict",
  secure: env.SECRET.COOKIE_SECURE,
  signed: true,
};

/**
 * Sets a signed refresh cookie using explicit HTTPS configuration.
 *
 * @param res - The Express response with cookie-parser signing configured.
 * @param name - The configured refresh-cookie name.
 * @param value - The opaque refresh token.
 * @param expiry - The lifetime in seconds.
 * @returns The response with the cookie attached.
 */
export const setCookie = (
  res: Response,
  name: string,
  value: string,
  expiry = env.SECRET.REFRESH_TOKEN_EXPIRY,
) => res.cookie(name, value, { ...cookieOptions, maxAge: expiry * 1000 });

/**
 * Reads a correctly signed cookie and checks opaque-token encoding.
 *
 * @param req - The request parsed by cookie-parser.
 * @param name - The configured cookie name.
 * @returns The token, or undefined for missing, malformed or invalid signatures.
 */
export const readCookie = (req: Request, name: string): string | undefined => {
  const value: unknown = req.signedCookies?.[name];

  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value)
    ? value
    : undefined;
};

/**
 * Requires a correctly signed opaque refresh cookie.
 *
 * @param req - The parsed request.
 * @param name - The configured cookie name.
 * @returns The opaque refresh token.
 * @throws An ApiError when no valid signed cookie is present.
 */
export const getCookie = (req: Request, name: string): string => {
  const value = readCookie(req, name);

  if (!value) {
    throw new ApiError("Invalid session", "REFRESH_TOKEN_INVALID");
  }

  return value;
};

/**
 * Clears the refresh cookie using the same attributes used when setting it.
 *
 * @param res - The Express response.
 * @param name - The configured cookie name.
 * @returns The response with the cookie cleared.
 */
export const removeCookie = (res: Response, name: string) =>
  res.clearCookie(name, cookieOptions);
