import { randomBytes } from "node:crypto";
import { readFile, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const targets = [".env", "server/.env", "client/.env"];
for (const target of targets) {
  let exists = false;
  try {
    await access(new URL(target, root));
    exists = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (exists)
    throw new Error(
      "Environment files already exist; refusing to overwrite them",
    );
}
const password = randomBytes(24).toString("hex");
const secrets = {
  accessToken: randomBytes(64).toString("hex"),
  refreshToken: randomBytes(32).toString("hex"),
  refreshCookie: randomBytes(32).toString("hex"),
};

// Fresh-install defaults live here; examples remain value-free templates.
const serverValues = {
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  PORT: "8080",
  CLIENT_ORIGIN: "http://localhost:3000",
  ACCESS_TOKEN_EXPIRY: "900",
  ACCESS_TOKEN_SECRET: secrets.accessToken,
  ACCESS_TOKEN_ISSUER: "scope-api",
  ACCESS_TOKEN_AUDIENCE: "scope-client",
  REFRESH_TOKEN_EXPIRY: "604800",
  REFRESH_TOKEN_SECRET: secrets.refreshToken,
  COOKIE_SECURE: "false",
  REFRESH_TOKEN_COOKIE: "scope_refresh",
  REFRESH_TOKEN_COOKIE_SECRET: secrets.refreshCookie,
  MONGODB_URI:
    "mongodb://scope:" +
    password +
    "@127.0.0.1:27017/scope?authSource=admin&directConnection=true",
  QDRANT_URL: "http://127.0.0.1:6333",
  QDRANT_COLLECTION: "document_chunks",
  AI_TIMEOUT_MS: "30000",
  GEMINI_API_KEY: "",
  ASK_TIMEOUT_MS: "120000",
  GENERATION_MODEL: "gemini-3.8-flash",
  EMBEDDING_MODEL: "gemini-embedding-001",
  EMBEDDING_DIMENSIONS: "768",
  MAX_PDF_PAGES: "300",
  MAX_FILE_SIZE_MB: "20",
  MAX_DOCUMENT_CHUNKS: "1000",
  MAX_CONCURRENT_INGESTIONS: "1",
  CHUNK_SIZE: "512",
  CHUNK_OVERLAP: "64",
  INGESTION_TIMEOUT_MS: "300000",
};

const valuesByTarget = {
  ".env": {
    COMPOSE_PROJECT_NAME: "scope",
    SCOPE_MONGODB_PORT: "27017",
    SCOPE_MONGODB_USERNAME: "scope",
    SCOPE_MONGODB_PASSWORD: password,
    SCOPE_QDRANT_PORT: "6333",
    SCOPE_SERVER_PORT: "8080",
    SCOPE_CLIENT_PORT: "3000",
    NEXT_PUBLIC_API_URL: "http://localhost:8080/api",
  },
  "server/.env": serverValues,
  "client/.env": { NEXT_PUBLIC_API_URL: "http://localhost:8080/api" },
};

// Render and validate all templates before creating any destination files.
const rendered = [];
for (const target of targets) {
  const template = await readFile(new URL(target + ".example", root), "utf8");
  const values = valuesByTarget[target];
  const content = template.replace(
    /^([A-Z_][A-Z0-9_]*)=\r?$/gm,
    (_line, key) => {
      if (!Object.hasOwn(values, key)) {
        throw new Error("Unsupported environment template variable");
      }

      return key + "=" + values[key];
    },
  );
  rendered.push({ target, content });
}

for (const { target, content } of rendered) {
  await writeFile(fileURLToPath(new URL(target, root)), content, {
    flag: "wx",
    mode: 0o600,
  });
}
console.log(
  "Created three private environment files. No services were started.",
);
