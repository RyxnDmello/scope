import { config } from "dotenv";

import envValidator from "@validators/constants/env.validator";

// Resolve from the module so source and compiled execution use server/.env.
if (process.env.NODE_ENV !== "test") {
  const result = config({
    path: new URL("../../.env", import.meta.url),
    override: false,
    quiet: true,
  });

  if (
    result.error &&
    (result.error as NodeJS.ErrnoException).code !== "ENOENT"
  ) {
    throw new Error("Unable to load server configuration");
  }
}

const variables = process.env;

/**
 * Validates grouped settings without exposing private values in errors.
 *
 * @param values - Injected settings, with optional dotenv defaults already loaded.
 * @returns The validated application configuration.
 * @throws An error with a safe message when configuration is invalid.
 */
export const readEnvironment = (values: NodeJS.ProcessEnv) => {
  const result = {
    GLOBAL: {
      PORT: values.PORT,
      HOST: values.HOST,
      ENVIRONMENT: values.NODE_ENV,
      CLIENT_ORIGIN: values.CLIENT_ORIGIN,
    },
    SECRET: {
      ACCESS_TOKEN_SECRET: values.ACCESS_TOKEN_SECRET,
      ACCESS_TOKEN_EXPIRY: values.ACCESS_TOKEN_EXPIRY,
      ACCESS_TOKEN_ISSUER: values.ACCESS_TOKEN_ISSUER,
      ACCESS_TOKEN_AUDIENCE: values.ACCESS_TOKEN_AUDIENCE,
      REFRESH_TOKEN_SECRET: values.REFRESH_TOKEN_SECRET,
      REFRESH_TOKEN_EXPIRY: values.REFRESH_TOKEN_EXPIRY,
      REFRESH_TOKEN_COOKIE: values.REFRESH_TOKEN_COOKIE,
      REFRESH_TOKEN_COOKIE_SECRET: values.REFRESH_TOKEN_COOKIE_SECRET,
      COOKIE_SECURE: values.COOKIE_SECURE,
    },
    MONGODB: {
      MONGODB_URI: values.MONGODB_URI,
    },
    QDRANT: {
      QDRANT_URL: values.QDRANT_URL,
    },
  };

  try {
    return envValidator(result);
  } catch {
    throw new Error("Invalid server configuration");
  }
};

const env = readEnvironment(variables);

export default env;
