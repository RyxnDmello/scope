import { readFileSync } from "node:fs";

import { parse } from "dotenv";
import { describe, expect, it } from "vitest";

import { readEnvironment } from "@constants/environment";

const settings = (): NodeJS.ProcessEnv => ({
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  PORT: "8080",
  CLIENT_ORIGIN: "http://localhost:3000",
  ACCESS_TOKEN_EXPIRY: "900",
  ACCESS_TOKEN_ISSUER: "scope-api",
  ACCESS_TOKEN_AUDIENCE: "scope-client",
  REFRESH_TOKEN_EXPIRY: "604800",
  REFRESH_TOKEN_COOKIE: "scope_refresh",
  COOKIE_SECURE: "false",
  MONGODB_URI: "mongodb://127.0.0.1:27017/scope?directConnection=true",
  QDRANT_URL: "http://127.0.0.1:6333",
  QDRANT_COLLECTION: "document_chunks",
  ACCESS_TOKEN_SECRET: "01".repeat(64),
  REFRESH_TOKEN_SECRET: "02".repeat(32),
  REFRESH_TOKEN_COOKIE_SECRET: "03".repeat(32),
  GEMINI_API_KEY: "synthetic-not-a-provider-key",
});

describe("documented environment contract", () => {
  it("keeps every server example value blank and all configuration keys present", () => {
    const example = parse(
      readFileSync(new URL("../.env.example", import.meta.url)),
    );
    expect(Object.keys(example)).toHaveLength(29);
    expect(Object.values(example).every((value) => value === "")).toBe(true);
    expect(
      Object.keys(settings()).every((key) => Object.hasOwn(example, key)),
    ).toBe(true);
  });

  it("accepts explicit synthetic native configuration", () => {
    const env = readEnvironment(settings());

    expect(env.GLOBAL.HOST).toBe("127.0.0.1");
    expect(env.AI.EMBEDDING_DIMENSIONS).toBe(768);
    expect(env.QDRANT.QDRANT_COLLECTION).toBe("document_chunks");
  });

  it("accepts production internal DNS and exact local HTTP cookie settings", () => {
    const values = settings();
    const mongo = new URL(values.MONGODB_URI!);
    mongo.hostname = "mongodb";
    const env = readEnvironment({
      ...values,
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      MONGODB_URI: mongo.href,
      QDRANT_URL: "http://qdrant:6333",
    });

    expect(env.GLOBAL.PRODUCTION).toBe(true);
    expect(env.SECRET.COOKIE_SECURE).toBe(false);
    expect(env.GLOBAL.CLIENT_ORIGIN).toBe("http://localhost:3000");
    expect(new URL(env.MONGODB.MONGODB_URI).pathname).toBe("/scope");
  });

  it("accepts HTTPS secure cookies but still rejects wildcard production CORS", () => {
    const values = {
      ...settings(),
      NODE_ENV: "production",
      COOKIE_SECURE: "true",
      CLIENT_ORIGIN: "https://scope.example.com",
    };

    expect(readEnvironment(values).SECRET.COOKIE_SECURE).toBe(true);
    expect(() => readEnvironment({ ...values, CLIENT_ORIGIN: "*" })).toThrow(
      "Invalid server configuration",
    );
  });
});
