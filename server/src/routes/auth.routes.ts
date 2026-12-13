import { Router } from "express";
import { z } from "zod";

import {
  _auth,
  _login,
  _register,
  _refresh,
  _logout,
} from "@controllers/auth.controller";

import origin from "@middlewares/origin.middleware";
import authorize from "@middlewares/authorize.middleware";
import validator from "@middlewares/validator.middleware";
import { optionalJson, jsonCredentials } from "@middlewares/json.middleware";
import {
  sessionsLimiter,
  credentialsLimiter,
} from "@middlewares/rateLimit.middleware";

import loginValidator from "@validators/auth/login.validator";
import registerValidator from "@validators/auth/register.validator";

/**
 * Defines authentication routes with shared credential and session budgets.
 *
 * Mutations require the configured origin and validated request data.
 */
const router = Router();

const emptyQuery = validator("query", z.strictObject({}));
const emptyBody = validator("body", z.strictObject({}).optional());

router.get("/", authorize, _auth);

router.post(
  "/register",
  origin,
  credentialsLimiter,
  jsonCredentials,
  emptyQuery,
  registerValidator,
  _register,
);

router.post(
  "/login",
  origin,
  credentialsLimiter,
  jsonCredentials,
  emptyQuery,
  loginValidator,
  _login,
);

router.post(
  "/refresh",
  origin,
  sessionsLimiter,
  optionalJson,
  emptyQuery,
  emptyBody,
  _refresh,
);

router.post(
  "/logout",
  origin,
  sessionsLimiter,
  optionalJson,
  emptyQuery,
  emptyBody,
  _logout,
);

export default router;
