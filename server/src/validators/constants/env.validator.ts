import { isIP } from "node:net";

import { z } from "zod";

/**
 * Defines the validation schema for global application configuration.
 *
 * Coerces the server port to a number, restricts its supported range,
 * and defaults to port 8080 when no value is provided.
 */
const globalValidatorSchema = z
  .strictObject(
    {
      PORT: z.coerce
        .number("Port Must Be A Valid Number")
        .int("Port Must Be An Integer")
        .min(3000, "Port Must Be Between 3000 And 9999")
        .max(9999, "Port Must Be Between 3000 And 9999")
        .default(8080),
      HOST: z
        .string("Host Must Be A Valid String")
        .trim()
        .refine(
          (value) => isIP(value) !== 0 || value === "localhost",
          "Host Must Be An IP Address Or Localhost",
        ),
      ENVIRONMENT: z
        .enum(["development", "test", "production"], {
          error: "Environment Must Be Development, Test Or Production",
        })
        .default("development"),
      CLIENT_ORIGIN: z.string(),
    },
    "Global Environment Variables Are Missing",
  )
  .superRefine((values, ctx) => {
    if (values.CLIENT_ORIGIN === "*" && values.ENVIRONMENT !== "production") {
      return;
    }

    try {
      const origin = new URL(values.CLIENT_ORIGIN);
      if (
        !["http:", "https:"].includes(origin.protocol) ||
        origin.origin !== values.CLIENT_ORIGIN
      ) {
        throw new Error();
      }
    } catch {
      ctx.addIssue({
        code: "custom",
        path: ["CLIENT_ORIGIN"],
        message: "Client Origin Must Be An Exact HTTP(S) Origin",
      });
    }
  })
  .transform((values) => ({
    ...values,
    PRODUCTION: values.ENVIRONMENT === "production",
  }));

/**
 * Defines the validation schema for authentication configuration.
 *
 * Validates session settings, JWT signing and refresh-token secrets,
 * token issuer and audience, and expiration durations in seconds.
 * Also requires the configured secret and identifier values to be distinct.
 */
const secretValidatorSchema = z
  .strictObject(
    {
      ACCESS_TOKEN_SECRET: z
        .string("Access Token Secret Must Be A Valid Secret")
        .min(32, "Access Token Secret Must Be At Least 32 Characters")
        .max(128, "Access Token Secret Must Be At Most 128 Characters")
        .refine(
          (value) => Buffer.byteLength(value, "utf8") >= 64,
          "Access Token Secret Must Contain At Least 64 UTF-8 Bytes",
        ),
      ACCESS_TOKEN_EXPIRY: z.coerce
        .number("Access Token Expiry Must Be Set In Seconds")
        .int("Access Token Expiry Must Be An Integer")
        .min(900, "Access Token Expiry Must Be At Least 15 Minutes")
        .max(1800, "Access Token Expiry Must Be At Most 30 Minutes")
        .default(900),
      ACCESS_TOKEN_ISSUER: z
        .string("Access Token Issuer Must Be A Valid String")
        .trim()
        .min(1, "Access Token Issuer Is Required")
        .max(128, "Access Token Issuer Must Be At Most 128 Characters"),
      ACCESS_TOKEN_AUDIENCE: z
        .string("Access Token Audience Must Be A Valid String")
        .trim()
        .min(1, "Access Token Audience Is Required")
        .max(128, "Access Token Audience Must Be At Most 128 Characters"),
      REFRESH_TOKEN_SECRET: z
        .string("Refresh Token Secret Must Be A Valid Secret")
        .min(32, "Refresh Token Secret Must Be At Least 32 Characters")
        .max(128, "Refresh Token Secret Must Be At Most 128 Characters")
        .regex(
          /^[a-f0-9]{64}$/,
          "Refresh Token Secret Must Be 64 Lowercase Hex Characters",
        ),
      REFRESH_TOKEN_EXPIRY: z.coerce
        .number("Refresh Token Expiry Must Be Set In Seconds")
        .int("Refresh Token Expiry Must Be An Integer")
        .min(604800, "Refresh Token Expiry Must Be At Least 7 Days")
        .max(1209600, "Refresh Token Expiry Must Be At Most 14 Days"),
      REFRESH_TOKEN_COOKIE: z
        .string("Refresh Token Cookie Must Be A Valid String")
        .trim()
        .min(1, "Refresh Token Cookie Is Required")
        .max(128, "Refresh Token Cookie Must Be At Most 128 Characters")
        .regex(
          /^[A-Za-z0-9_.-]+$/,
          "Refresh Token Cookie Contains Invalid Characters",
        ),
      REFRESH_TOKEN_COOKIE_SECRET: z
        .string("Refresh Token Cookie Secret Must Be A Valid Secret")
        .min(32, "Refresh Token Cookie Secret Must Be At Least 32 Characters")
        .max(128, "Refresh Token Cookie Secret Must Be At Most 128 Characters"),
      COOKIE_SECURE: z
        .enum(["true", "false"])
        .transform((value) => value === "true"),
    },
    "Secret Environment Variables Are Missing",
  )
  .superRefine((values, ctx) => {
    const secrets: string[] = [
      values.ACCESS_TOKEN_SECRET,
      values.ACCESS_TOKEN_ISSUER,
      values.ACCESS_TOKEN_AUDIENCE,
      values.REFRESH_TOKEN_SECRET,
      values.REFRESH_TOKEN_COOKIE,
      values.REFRESH_TOKEN_COOKIE_SECRET,
    ];

    if (secrets.length !== new Set(secrets).size) {
      return ctx.addIssue({
        code: "custom",
        message: "Every Secret Must Be Unique",
      });
    }
  });

/**
 * Creates a bounded positive integer setting with an explicit default.
 *
 * @param fallback - The default when the setting is absent.
 * @param maximum - The largest approved value.
 * @returns A coercing integer schema with the configured bounds.
 */
const positiveSetting = (fallback: number, maximum: number) =>
  z.coerce.number().int().positive().max(maximum).default(fallback);

/**
 * Bounds upload, chunking, admission and processing settings.
 *
 * Overlap must remain smaller than the chunk target.
 */
const ingestionValidatorSchema = z
  .strictObject({
    MAX_FILE_SIZE_MB: positiveSetting(20, 20),
    MAX_PDF_PAGES: positiveSetting(300, 300),
    MAX_DOCUMENT_CHUNKS: positiveSetting(1000, 1000),
    CHUNK_SIZE: z.coerce.number().int().min(32).max(512).default(512),
    CHUNK_OVERLAP: z.coerce.number().int().nonnegative().max(64).default(64),
    MAX_CONCURRENT_INGESTIONS: z.coerce.number().int().min(1).max(1).default(1),
    INGESTION_TIMEOUT_MS: positiveSetting(300000, 300000),
    AI_TIMEOUT_MS: positiveSetting(30000, 30000),
  })
  .refine((value) => value.CHUNK_OVERLAP < value.CHUNK_SIZE);

/**
 * Pins the approved embedding space and requires server-side credentials.
 */
const aiValidatorSchema = z.strictObject({
  GEMINI_API_KEY: z
    .string()
    .trim()
    .min(1)
    .refine((value) => !value.startsWith("replace_")),
  EMBEDDING_MODEL: z
    .literal("gemini-embedding-001")
    .default("gemini-embedding-001"),
  EMBEDDING_DIMENSIONS: z.coerce.number().pipe(z.literal(768)).default(768),
  GENERATION_MODEL: z.literal("gemini-3.8-flash").default("gemini-3.8-flash"),
});

/**
 * Defines a bounded collection name and credential-free Qdrant service URL.
 */
const qdrantValidatorSchema = z.strictObject(
  {
    QDRANT_COLLECTION: z
      .string()
      .regex(/^[A-Za-z0-9_-]{1,128}$/)
      .default("document_chunks"),
    QDRANT_URL: z.url({ protocol: /^https?$/ }).refine((value) => {
      const url = new URL(value);
      return (
        !url.username &&
        !url.password &&
        !url.search &&
        !url.hash &&
        url.pathname === "/"
      );
    }, "Qdrant URL Must Be An HTTP(S) Service URL"),
  },
  "Qdrant Environment Variables Are Missing",
);

/**
 * Defines the validation schema for MongoDB configuration.
 *
 * Requires the MongoDB connection URI to be provided as a string.
 */
const mongodbValidatorSchema = z.strictObject(
  {
    MONGODB_URI: z.string("MongoDB URI Must Be A Valid URI").refine((value) => {
      try {
        const uri = new URL(value);
        return (
          ["mongodb:", "mongodb+srv:"].includes(uri.protocol) &&
          Boolean(uri.hostname) &&
          /^\/[A-Za-z0-9_-]+$/.test(uri.pathname) &&
          !uri.hash
        );
      } catch {
        return false;
      }
    }, "MongoDB URI Must Include A Database"),
  },
  "MongoDB Environment Variables Are Missing",
);

/**
 * Defines grouped runtime settings with bounded durations and independent secrets.
 */
export const envValidatorSchema = z.strictObject({
  ASK: z
    .strictObject({
      ASK_TIMEOUT_MS: positiveSetting(120000, 120000),
    })
    .default({ ASK_TIMEOUT_MS: 120000 }),
  AI: aiValidatorSchema,
  GLOBAL: globalValidatorSchema,
  SECRET: secretValidatorSchema,
  QDRANT: qdrantValidatorSchema,
  MONGODB: mongodbValidatorSchema,
  INGESTION: ingestionValidatorSchema,
});

/**
 * Represents configuration after coercion, defaults and validation.
 */
export type EnvValidatorSchema = z.infer<typeof envValidatorSchema>;

/**
 * Parses grouped environment configuration before any runtime dependency is used.
 *
 * @param variables - Untrusted grouped environment values.
 * @returns Validated server settings.
 * @throws A ZodError for invalid configuration; callers suppress private details.
 */
const envValidator = (variables: Record<string, unknown>) =>
  envValidatorSchema.parse(variables);

export default envValidator;
