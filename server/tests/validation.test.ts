import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { Error as MongooseError } from "mongoose";

import { registerValidatorSchema } from "@validators/auth/register.validator";
import { loginValidatorSchema } from "@validators/auth/login.validator";

import { readEnvironment } from "@constants/environment";

import validator, { validatedInput } from "@middlewares/validator.middleware";
import onError from "@middlewares/onError.middleware";

import User from "@models/user.model";
import Session from "@models/session.model";

import { sessionDates } from "@utils/date";

import { VALIDATION_MESSAGES } from "@constants/validation";

const registration = {
  name: "  李 Élodie  ",
  email: " A@Example.COM ",
  password: "  long Unicode 密碼 😀  ",
};
describe("strict input contracts", () => {
  it("normalizes names/email and preserves exact password", () => {
    expect(registerValidatorSchema.parse(registration)).toEqual({
      ...registration,
      name: "李 Élodie",
      email: "a@example.com",
    });
  });
  it.each([
    null,
    [],
    "string",
    {},
    { ...registration, owner: "injected" },
    { ...registration, email: { $ne: null } },
    { ...registration, name: " " },
    { ...registration, name: "😀".repeat(101) },
    { ...registration, email: "invalid" },
    { ...registration, password: "😀".repeat(14) },
    { ...registration, password: "😀".repeat(129) },
    { ...registration, password: 123 },
  ])("rejects invalid registration %j", (input) => {
    expect(registerValidatorSchema.safeParse(input).success).toBe(false);
  });
  it("counts passwords as Unicode code points without composition rules", () => {
    for (const password of [
      " ".repeat(15),
      "😀".repeat(15),
      "😀".repeat(128),
    ]) {
      expect(
        registerValidatorSchema.parse({ ...registration, password }).password,
      ).toBe(password);
    }
  });
  it("login permits shorter existing passwords without trimming", () => {
    expect(
      loginValidatorSchema.parse({ email: "A@B.CO ", password: " " }),
    ).toEqual({ email: "a@b.co", password: " " });
    expect(
      loginValidatorSchema.safeParse({ email: "a@b.co", password: "" }).success,
    ).toBe(false);
  });
  it("adapts body, params and query without overwriting Express getters", async () => {
    const app = express();
    const body = z.strictObject({ value: z.string().trim() });
    const params = z.strictObject({ id: z.string().toLowerCase() });
    const query = z.strictObject({ count: z.coerce.number().int() });
    app.use(express.json());
    app.post(
      "/:id",
      validator("body", body),
      validator("params", params),
      validator("query", query),
      (req, res) => {
        res.json({
          body: validatedInput(res, body),
          params: validatedInput(res, params, "params"),
          query: validatedInput(res, query, "query"),
          originalQuery: req.query,
          originalBody: req.body,
        });
      },
    );
    app.use(onError);
    const response = await request(app)
      .post("/ABC?count=2")
      .send({ value: " trimmed " });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      body: { value: "trimmed" },
      params: { id: "abc" },
      query: { count: 2 },
      originalQuery: { count: "2" },
      originalBody: { value: " trimmed " },
    });
    expect(
      (await request(app).post("/ABC?count[$ne]=2").send({ value: "x" }))
        .status,
    ).toBe(422);
  });
});
describe("environment and model contracts without stores", () => {
  it.each(["development", "test"])(
    "allows wildcard origins only for %s",
    (environment) => {
      expect(
        readEnvironment({
          ...process.env,
          NODE_ENV: environment,
          CLIENT_ORIGIN: "*",
        }).GLOBAL.PRODUCTION,
      ).toBe(false);
    },
  );

  it("rejects production wildcard while accepting exact origins", () => {
    expect(() =>
      readEnvironment({
        ...process.env,
        NODE_ENV: "production",
        CLIENT_ORIGIN: "*",
      }),
    ).toThrow("Invalid server configuration");
    expect(
      readEnvironment({
        ...process.env,
        NODE_ENV: "production",
        CLIENT_ORIGIN: "https://scope.example",
      }).GLOBAL.PRODUCTION,
    ).toBe(true);
  });

  it("measures the access key as UTF-8 without changing hexadecimal refresh keys", () => {
    expect(
      readEnvironment({ ...process.env, ACCESS_TOKEN_SECRET: "ab".repeat(33) })
        .SECRET.ACCESS_TOKEN_SECRET,
    ).toBe("ab".repeat(33));
    expect(() =>
      readEnvironment({ ...process.env, ACCESS_TOKEN_SECRET: "a".repeat(63) }),
    ).toThrow("Invalid server configuration");
    expect(() =>
      readEnvironment({ ...process.env, REFRESH_TOKEN_SECRET: "g".repeat(64) }),
    ).toThrow("Invalid server configuration");
  });
  it("parses defaults, seconds and explicit false", () => {
    const config = readEnvironment({
      ...process.env,
      PORT: undefined,
      ACCESS_TOKEN_EXPIRY: undefined,
    });
    expect(config.GLOBAL.PORT).toBe(8080);
    expect(config.SECRET.ACCESS_TOKEN_EXPIRY).toBe(900);
    expect(config.SECRET.COOKIE_SECURE).toBe(false);
    expect(
      readEnvironment({ ...process.env, COOKIE_SECURE: "true" }).SECRET
        .COOKIE_SECURE,
    ).toBe(true);
  });
  it.each([
    { COOKIE_SECURE: "yes" },
    { PORT: "not-a-port" },
    { PORT: "8080.5" },
    { HOST: "bad host" },
    { ACCESS_TOKEN_EXPIRY: "-1" },
    { REFRESH_TOKEN_EXPIRY: "1.5" },
    { ACCESS_TOKEN_SECRET: "short" },
    { REFRESH_TOKEN_SECRET: "03".repeat(32) },
    { CLIENT_ORIGIN: "http://localhost:3000/path" },
    { CLIENT_ORIGIN: "*", NODE_ENV: "production" },
    { MONGODB_URI: "mongodb://localhost:27017/" },
    { MONGODB_URI: "https://example.com/scope" },
    { QDRANT_URL: "file:///private" },
    { ACCESS_TOKEN_AUDIENCE: "" },
  ])("rejects malformed environment safely %j", (changes) => {
    expect(() => readEnvironment({ ...process.env, ...changes })).toThrow(
      "Invalid server configuration",
    );
  });
  it("keeps validation failures free of supplied credentials", () => {
    expect(() =>
      readEnvironment({ ...process.env, MONGODB_URI: "secret-fixture" }),
    ).toThrow(/^Invalid server configuration$/);
  });
  it("preserves timestamp/index conventions and private projections", () => {
    expect(User.schema.path("password").options.select).toBe(false);
    expect(Session.schema.path("token").options.select).toBe(false);
    expect(Session.schema.path("user").instance).toBe("ObjectId");
    expect(User.schema.path("verified")).toBeUndefined();
    expect(User.schema.indexes()).toContainEqual([
      { email: 1 },
      { unique: true },
    ]);
    expect(Session.schema.indexes()).toContainEqual([
      { deletesAt: 1 },
      { expireAfterSeconds: 0 },
    ]);
  });
  it("validates required paired dates on actual model documents", async () => {
    const dates = sessionDates(604800, new Date("2026-01-01T00:00:00Z"));
    expect(dates.deletesAt.getTime() - dates.expiresAt.getTime()).toBe(1800000);
    const session = new Session({
      user: new User()._id,
      token: "ab".repeat(32),
      ...dates,
    });
    await expect(session.validate()).resolves.toBeUndefined();
    session.deletesAt = new Date(0);
    await expect(session.validate()).rejects.toThrow();
    const missing = new Session({
      user: new User()._id,
      token: "ab".repeat(32),
      expiresAt: new Date(),
    });
    await expect(missing.validate()).rejects.toThrow();
  });
});

describe("explicit validation messages and aligned model constraints", () => {
  it("preserves Unicode name boundaries and normalized email length boundaries", async () => {
    const email =
      "a".repeat(64) +
      "@" +
      "b".repeat(63) +
      "." +
      "c".repeat(63) +
      "." +
      "d".repeat(61);
    const input = {
      ...registration,
      name: "😀".repeat(100),
      email: "  " + email.toUpperCase() + "  ",
    };
    const parsed = registerValidatorSchema.parse(input);
    const dbUser = new User({ ...parsed, password: "synthetic-stored-hash" });

    expect(email).toHaveLength(254);
    expect(parsed.email).toBe(email);
    await expect(dbUser.validate()).resolves.toBeUndefined();

    expect(
      registerValidatorSchema.safeParse({ ...input, email: email + "e" })
        .success,
    ).toBe(false);
    dbUser.email = email + "e";
    await expect(dbUser.validate()).rejects.toThrow(
      VALIDATION_MESSAGES.EMAIL_LENGTH,
    );

    dbUser.email = email;
    dbUser.name += "😀";
    await expect(dbUser.validate()).rejects.toThrow(
      VALIDATION_MESSAGES.NAME_LENGTH,
    );
  });

  it.each([
    ["name", " ", VALIDATION_MESSAGES.NAME_REQUIRED],
    ["name", "😀".repeat(101), VALIDATION_MESSAGES.NAME_LENGTH],
    ["email", "invalid-private-email", VALIDATION_MESSAGES.EMAIL_INVALID],
    ["password", "short", VALIDATION_MESSAGES.PASSWORD_REGISTER_MIN],
    ["password", "😀".repeat(129), VALIDATION_MESSAGES.PASSWORD_MAX],
  ])(
    "returns only approved static messages for invalid %s",
    async (field, value, message) => {
      const app = express();
      app.use(express.json());
      app.post("/", validator("body", registerValidatorSchema), (_req, res) => {
        res.end();
      });
      app.use(onError);

      const response = await request(app)
        .post("/")
        .send({ ...registration, [field]: value });

      expect(response.status).toBe(422);
      expect(response.body).toEqual({
        error: message,
        code: "VALIDATION_ERROR",
      });
      expect(JSON.stringify(response.body)).not.toContain(
        "invalid-private-email",
      );
    },
  );

  it("does not expose unknown keys or arbitrary schema issue messages", async () => {
    const app = express();
    const untrustedMessage = z
      .strictObject({})
      .refine(() => false, { error: "private fixture diagnostic" });
    app.use(express.json());
    app.post(
      "/register",
      validator("body", registerValidatorSchema),
      (_req, res) => {
        res.end();
      },
    );
    app.post("/custom", validator("body", untrustedMessage), (_req, res) => {
      res.end();
    });
    app.use(onError);

    const unknown = await request(app)
      .post("/register")
      .send({ ...registration, "private-key-name": "private-value" });
    const arbitrary = await request(app).post("/custom").send({});

    expect(unknown.body).toEqual({
      error: "Invalid request data",
      code: "VALIDATION_ERROR",
    });
    expect(arbitrary.body).toEqual({
      error: "Invalid request data",
      code: "VALIDATION_ERROR",
    });
  });

  it("requires model fields with descriptive messages and validates session hashes/dates", async () => {
    const dbUser = new User({ name: " ", email: " ", password: undefined });
    const userError: unknown = await dbUser
      .validate()
      .catch((error: unknown) => error);

    if (!(userError instanceof MongooseError.ValidationError)) {
      throw new Error("Expected model validation failure");
    }

    expect(userError?.errors.name?.message).toBe(
      VALIDATION_MESSAGES.NAME_REQUIRED,
    );
    expect(userError?.errors.email?.message).toBe(
      VALIDATION_MESSAGES.EMAIL_REQUIRED,
    );
    expect(userError?.errors.password?.message).toBe(
      "Password Hash Must Be Provided",
    );

    const dbSession = new Session({
      user: new User()._id,
      token: "raw-private-token",
      ...sessionDates(3600),
    });
    await expect(dbSession.validate()).rejects.toThrow(
      "Token Must Be A Valid HMAC-SHA256 Hash",
    );

    dbSession.token = "ab".repeat(32);
    dbSession.deletesAt = new Date(0);
    await expect(dbSession.validate()).rejects.toThrow(
      "Session Cleanup Must Be On Or After Its Expiry",
    );
  });
});
