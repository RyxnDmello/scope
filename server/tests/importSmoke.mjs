import net from "node:net";
import http from "node:http";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import mongoose from "mongoose";

// Uses only synthetic configuration and rejects network/listener activity.

Object.assign(process.env, {
  NODE_ENV: "test",
  GEMINI_API_KEY: "synthetic-not-a-real-provider-key",
  HOST: "127.0.0.1",
  PORT: "8080",
  ACCESS_TOKEN_EXPIRY: "900",
  REFRESH_TOKEN_EXPIRY: "604800",
  COOKIE_SECURE: "false",
  CLIENT_ORIGIN: "http://localhost:3000",
  MONGODB_URI:
    "mongodb://127.0.0.1:1/scope_stage01_unused?directConnection=true",
  QDRANT_URL: "http://127.0.0.1:1",
  ACCESS_TOKEN_SECRET: "01".repeat(64),
  ACCESS_TOKEN_ISSUER: "scope-api",
  ACCESS_TOKEN_AUDIENCE: "scope-client",
  REFRESH_TOKEN_SECRET: "02".repeat(32),
  REFRESH_TOKEN_COOKIE: "scope_refresh",
  REFRESH_TOKEN_COOKIE_SECRET: "03".repeat(32),
});
const forbidden = () => {
  throw new Error("Import attempted external initialization");
};
net.Socket.prototype.connect = forbidden;
http.Server.prototype.listen = forbidden;
mongoose.connect = forbidden;
mongoose.connection.openUri = forbidden;
// Verify all emitted relative module specifiers, including entry-point-only modules.
const walk = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = resolve(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });

let checkedImports = 0;
for (const file of walk(fileURLToPath(new URL("../dist", import.meta.url)))) {
  if (!file.endsWith(".js")) continue;

  const source = readFileSync(file, "utf8");
  if (
    /(?:from\s+|import\s*\(\s*)["'](?:@(?:controllers|middlewares|validators|constants|services|routes|models|errors|config|utils|type)\/|@\/)/.test(
      source,
    )
  ) {
    throw new Error("Unresolved project alias in emitted JavaScript");
  }

  const specifiers = source.matchAll(
    /(?:from\s+|import\s*\(\s*)["'](\.{1,2}\/[^"']+)["']/g,
  );

  for (const [, specifier] of specifiers) {
    if (
      !specifier.endsWith(".js") ||
      !existsSync(resolve(dirname(file), specifier))
    ) {
      throw new Error("Unresolved emitted relative import");
    }
    checkedImports++;
  }
}

const sourceMode = process.argv.includes("--source");
const entryPoint = sourceMode ? "../src/app.ts" : "../dist/app.js";

const { default: app } = await import(entryPoint);
if (typeof app !== "function" || mongoose.connection.readyState !== 0)
  throw new Error("Unexpected import state");
console.log(
  `${sourceMode ? "Source app with tsx" : "Compiled app"} imported under Node without connection or listener activity; ${checkedImports} emitted relative imports resolved`,
);
