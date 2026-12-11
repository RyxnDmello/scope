import type { RequestHandler } from "express";

import authService from "@services/auth.service";

import { authenticatedIdentity } from "@type/auth";

import { validatedInput } from "@middlewares/validator.middleware";

import { loginValidatorSchema } from "@validators/auth/login.validator";
import { registerValidatorSchema } from "@validators/auth/register.validator";

import { getCookie, setCookie, readCookie, removeCookie } from "@utils/cookie";

import env from "@constants/environment";

const { REFRESH_TOKEN_COOKIE } = env.SECRET;

/**
 * Retrieves the public account associated with the authenticated identity.
 *
 * @param _ - The request authorized by the session middleware.
 * @param res - The response containing the authenticated identity in locals.
 * @returns A promise that resolves after sending the public user response.
 */
export const _auth: RequestHandler = async (_, res) => {
  const { uid: userId } = authenticatedIdentity(res);

  const result = await authService.auth(userId);

  res.json(result);
};

/**
 * Authenticates validated credentials and stores the refresh token in a cookie.
 *
 * @param _ - The request processed by the login validator.
 * @param res - The response containing parsed credentials in locals.
 * @returns A promise that resolves after sending the public user and access token.
 */
export const _login: RequestHandler = async (_, res) => {
  const data = validatedInput(res, loginValidatorSchema);

  const result = await authService.login(data);

  setCookie(res, REFRESH_TOKEN_COOKIE, result.refreshToken);

  res.json({
    user: result.user,
    accessToken: result.accessToken,
  });
};

/**
 * Creates an account and session, then sets the signed refresh cookie.
 *
 * @param _ - The request processed by the registration validator.
 * @param res - The response containing parsed registration data in locals.
 * @returns A promise that resolves after sending a 201 public authentication response.
 */
export const _register: RequestHandler = async (_, res) => {
  const data = validatedInput(res, registerValidatorSchema);

  const result = await authService.register(data);

  setCookie(res, REFRESH_TOKEN_COOKIE, result.refreshToken);

  res.status(201).json({
    user: result.user,
    accessToken: result.accessToken,
  });
};

/**
 * Rotates a signed refresh cookie after the service wins atomic rotation.
 *
 * @param req - The request containing a signed refresh cookie.
 * @param res - The response receiving the replacement cookie.
 * @returns A promise that resolves after sending replacement authentication data.
 * @throws An ApiError when the session is missing, expired or already rotated.
 */
export const _refresh: RequestHandler = async (req, res) => {
  const token = getCookie(req, REFRESH_TOKEN_COOKIE);

  const result = await authService.refresh(token);

  setCookie(res, REFRESH_TOKEN_COOKIE, result.refreshToken);

  res.json({
    user: result.user,
    accessToken: result.accessToken,
  });
};

/**
 * Revokes a presented session before clearing its cookie.
 *
 * @param req - The request, optionally containing a valid signed cookie.
 * @param res - The response receiving matching cookie-clear options.
 * @returns A promise that resolves after sending an empty 204 response.
 */
export const _logout: RequestHandler = async (req, res) => {
  const token = readCookie(req, REFRESH_TOKEN_COOKIE);

  await authService.logout(token);

  removeCookie(res, REFRESH_TOKEN_COOKIE);

  res.status(204).end();
};
