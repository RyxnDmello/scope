Object.assign(process.env, {
  NODE_ENV: "test",
  GEMINI_API_KEY: "synthetic-not-a-real-provider-key",
  HOST: "127.0.0.1",
  PORT: "8080",
  CLIENT_ORIGIN: "http://localhost:3000",
  MONGODB_URI:
    "mongodb://127.0.0.1:1/scope_stage01_unused?directConnection=true",
  QDRANT_URL: "http://127.0.0.1:1",
  ACCESS_TOKEN_SECRET: "01".repeat(64),
  ACCESS_TOKEN_EXPIRY: "900",
  ACCESS_TOKEN_ISSUER: "scope-api",
  ACCESS_TOKEN_AUDIENCE: "scope-client",
  REFRESH_TOKEN_SECRET: "02".repeat(32),
  REFRESH_TOKEN_EXPIRY: "604800",
  REFRESH_TOKEN_COOKIE: "scope_refresh",
  REFRESH_TOKEN_COOKIE_SECRET: "03".repeat(32),
  COOKIE_SECURE: "false",
});
