import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";
import { parse } from "dotenv";
import { QdrantClient } from "@qdrant/js-client-rest";

/**
 * Approved A04 native-browser campaign only. Uses the compiled app and its actual
 * initialization against existing isolated stores. No Docker, schema reset or
 * private configuration writes. Control endpoints expose synthetic fixture state
 * on loopback only; an ephemeral capability is required for mutations.
 */
const root = new URL("../../", import.meta.url);
const directory = new URL(".stage01/a04-stage02/", root);
await mkdir(directory, { recursive: true });
const settings = parse(await readFile(new URL("../.env", import.meta.url)));
const uri = new URL(settings.MONGODB_URI);
assert.equal(uri.hostname, "127.0.0.1");
assert.equal(uri.port, "27017");
assert.equal(uri.pathname, "/scope");
assert.equal(settings.QDRANT_URL, "http://127.0.0.1:6333");
assert.equal(settings.EMBEDDING_MODEL, "gemini-embedding-001");
assert.equal(settings.GENERATION_MODEL, "gemini-3.8-flash");
assert.ok(settings.GEMINI_API_KEY);
uri.pathname = "/scope_a02_a03_acceptance";
const collection = "scope_a02_a03_acceptance_chunks";
Object.assign(process.env, settings, {
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  PORT: "8080",
  CLIENT_ORIGIN: "http://localhost:3000",
  COOKIE_SECURE: "false",
  MONGODB_URI: uri.href,
  QDRANT_COLLECTION: collection,
  ACCESS_TOKEN_EXPIRY: "900",
});
const runId = Date.now().toString(36);
const emails = ["a", "b"].map(
  (owner) => "a04-" + runId + "-" + owner + "@example.com",
);
const capability = randomBytes(24).toString("hex");
const password = randomBytes(32).toString("base64url");
const ledgerPath = new URL("ledger-" + runId + ".json", directory);
const currentPath = new URL("current.json", directory);
const ledger = {
  runId,
  started: new Date().toISOString(),
  database: "scope_a02_a03_acceptance",
  collection,
  baseline: "8ef6b81d9d2b8f0a4e59f23e0c0d54a8aa373cbd",
  emails,
  users: [],
  files: [],
  requests: [],
  checks: [],
  ceilings: {
    usd: 1,
    dispatches: 80,
    generations: 12,
    chunks: 12,
    countedInput: 100000,
    outputThinking: 25000,
  },
  pricing: {
    date: "2026-12-12",
    source: "https://aistudio.google.com/docs/pricing",
    embeddingPerMillion: 0.15,
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    conservativeCountPerMillion: 0.9,
  },
};
let saveTail = Promise.resolve();
const save = () => {
  const serialized = JSON.stringify(ledger, null, 2) + "\n";
  saveTail = saveTail.then(() => writeFile(ledgerPath, serialized));
  return saveTail;
};
const digest = (value) =>
  createHash("sha256")
    .update(typeof value === "string" ? value : JSON.stringify(value))
    .digest("hex");
const native = new mongoose.mongo.MongoClient(uri.href);
const vector = new QdrantClient({
  url: settings.QDRANT_URL,
  checkCompatibility: false,
});
await native.connect();
const database = native.db();

/** Hash stable content/indexes without disclosing any private document or key. */
const snapshot = async () => {
  const normal = native.db("scope");
  const mongo = {};
  for (const { name } of await normal.listCollections().toArray()) {
    const target = normal.collection(name);
    assert.ok((await target.countDocuments()) <= 100);
    mongo[name] = {
      digest: digest(await target.find().sort({ _id: 1 }).toArray()),
      indexes: await target.indexes(),
    };
  }
  const privateFiles = {};
  for (const name of [".env", "server/.env", "client/.env"]) {
    privateFiles[name] = digest(await readFile(new URL(name, root)));
  }
  const otherVectors = {};
  for (const { name } of (await vector.getCollections()).collections) {
    const info = await vector.getCollection(name);
    const count = (await vector.count(name, { exact: true })).count;
    if (name !== collection) {
      assert.ok(count <= 1000);
      const points = (
        await vector.scroll(name, {
          limit: 1000,
          with_payload: true,
          with_vector: true,
        })
      ).points;
      points.sort((left, right) =>
        String(left.id).localeCompare(String(right.id)),
      );
      otherVectors[name] = {
        count,
        digest: digest(points),
        config: info.config,
        payloadSchema: info.payload_schema,
      };
    }
  }
  return { mongo, privateFiles, otherVectors };
};
for (const name of ["users", "sessions", "files"]) {
  assert.equal(
    await database.collection(name).countDocuments(),
    0,
    "Acceptance namespace is not empty",
  );
}
assert.equal((await vector.count(collection, { exact: true })).count, 0);
ledger.preservationBefore = await snapshot();
ledger.indexesBefore = {};
for (const name of ["users", "sessions", "files"]) {
  ledger.indexesBefore[name] = await database.collection(name).indexes();
}
ledger.vectorBefore = await vector.getCollection(collection);
await save();

const realFetch = globalThis.fetch;
const readers = [];
const totals = () => {
  const countedInput = ledger.requests.reduce(
    (sum, entry) => sum + (entry.countedTokens ?? entry.countReservation ?? 0),
    0,
  );
  const outputThinking = ledger.requests.reduce(
    (sum, entry) => sum + (entry.outputTokens ?? entry.outputReservation ?? 0),
    0,
  );
  return {
    dispatches: ledger.requests.length,
    generations: ledger.requests.filter((entry) => entry.generation).length,
    chunks: ledger.requests.reduce(
      (sum, entry) => sum + (entry.documentChunks ?? 0),
      0,
    ),
    countedInput,
    outputThinking,
    conservativeUsd:
      (countedInput * 0.9) / 1000000 + (outputThinking * 3.75) / 1000000,
  };
};
/** Reserve worst-case tokens before every paid dispatch; unknown usage stays reserved. */
globalThis.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" ? input : (input.url ?? input.href),
  );
  if (url.hostname !== "generativelanguage.googleapis.com") {
    return realFetch(input, options);
  }
  await Promise.allSettled(readers);
  const body = JSON.parse(options?.body ?? "{}");
  const generation = url.pathname.includes(":streamGenerateContent");
  const count = url.pathname.includes(":countTokens");
  const embedding =
    url.pathname.includes("EmbedContents") ||
    url.pathname.includes(":embedContent");
  assert.ok(generation || count || embedding, "Unapproved provider operation");
  assert.ok(
    url.pathname.includes(
      generation || (count && !url.pathname.includes("embedding"))
        ? "gemini-3.8-flash"
        : "gemini-embedding-001",
    ),
  );
  const documentChunks = embedding
    ? (body.requests ?? [body]).filter(
        (request) => request.taskType === "RETRIEVAL_DOCUMENT",
      ).length
    : 0;
  const entry = {
    operation: url.pathname,
    generation,
    documentChunks,
    countReservation: count ? 16384 : 0,
    outputReservation: generation ? 8192 : 0,
    dispatched: new Date().toISOString(),
  };
  const before = totals();
  assert.ok(
    before.dispatches + 1 <= 80 &&
      before.generations + Number(generation) <= 12 &&
      before.chunks + documentChunks <= 12,
    "Provider count ceiling",
  );
  assert.ok(
    before.countedInput + entry.countReservation <= 100000 &&
      before.outputThinking + entry.outputReservation <= 25000,
    "Provider token ceiling",
  );
  assert.ok(
    before.conservativeUsd +
      (entry.countReservation * 0.9) / 1000000 +
      (entry.outputReservation * 3.75) / 1000000 <=
      1,
    "Provider USD ceiling",
  );
  ledger.requests.push(entry);
  await save();
  const response = await realFetch(input, options);
  entry.status = response.status;
  const reader = response
    .clone()
    .text()
    .then((text) => {
      const values = generation
        ? text
            .split("\n")
            .filter((line) => line.startsWith("data: "))
            .map((line) => JSON.parse(line.slice(6)))
        : [JSON.parse(text)];
      for (const value of values) {
        if (Number.isSafeInteger(value.totalTokens)) {
          entry.countedTokens = value.totalTokens;
        }
        if (value.usageMetadata) {
          entry.usage = value.usageMetadata;
          entry.outputTokens =
            (value.usageMetadata.candidatesTokenCount ?? 0) +
            (value.usageMetadata.thoughtsTokenCount ?? 0);
        }
      }
    })
    .catch(() => {
      entry.usageUnavailable = true;
    })
    .finally(() => save());
  readers.push(reader);
  return response;
};

const { default: app } = await import("../dist/app.js");
const { default: initialize } = await import("../dist/config/init.config.js");
await initialize();
let api;
let control;
let cleaning = false;
const checkpoint = async () => {
  const users = await database
    .collection("users")
    .find({ email: { $in: emails } })
    .toArray();
  ledger.users = users.map((user) => String(user._id));
  const files = await database
    .collection("files")
    .find({ user: { $in: users.map((user) => user._id) } })
    .toArray();
  for (const file of files) {
    if (!ledger.files.some((entry) => entry.id === String(file._id))) {
      ledger.files.push({
        id: String(file._id),
        user: String(file.user),
        revision: String(file.revisionId),
      });
    }
  }
  ledger.usage = totals();
  await save();
  return {
    runId,
    users: ledger.users,
    files: files.map((file) => ({
      id: String(file._id),
      revisionId: String(file.revisionId),
      name: file.name,
      status: file.status,
      user: String(file.user),
    })),
    usage: ledger.usage,
  };
};
const cleanup = async () => {
  assert.equal(cleaning, false);
  cleaning = true;
  await checkpoint();
  const { default: fileService } =
    await import("../dist/services/file.service.js");
  for (const file of ledger.files) {
    const existing = await database.collection("files").findOne({
      _id: new mongoose.Types.ObjectId(file.id),
      user: new mongoose.Types.ObjectId(file.user),
    });
    if (existing) {
      await fileService.remove(file.user, file.id);
    }
    assert.equal(
      (
        await vector.count(collection, {
          exact: true,
          filter: {
            must: [
              { key: "user_id", match: { value: file.user } },
              { key: "file_id", match: { value: file.id } },
            ],
          },
        })
      ).count,
      0,
    );
  }
  const ids = ledger.users.map((id) => new mongoose.Types.ObjectId(id));
  assert.equal(
    await database.collection("files").countDocuments({ user: { $in: ids } }),
    0,
  );
  await database.collection("sessions").deleteMany({ user: { $in: ids } });
  await database
    .collection("users")
    .deleteMany({ _id: { $in: ids }, email: { $in: emails } });
  ledger.cleanupCounts = {};
  for (const name of ["users", "sessions", "files"]) {
    ledger.cleanupCounts[name] = await database
      .collection(name)
      .countDocuments();
    assert.equal(ledger.cleanupCounts[name], 0);
  }
  ledger.cleanupCounts.points = (
    await vector.count(collection, { exact: true })
  ).count;
  assert.equal(ledger.cleanupCounts.points, 0);
  ledger.preservationAfter = await snapshot();
  assert.deepEqual(ledger.preservationAfter, ledger.preservationBefore);
  for (const name of ["users", "sessions", "files"]) {
    assert.deepEqual(
      await database.collection(name).indexes(),
      ledger.indexesBefore[name],
    );
  }
  const finalVector = await vector.getCollection(collection);
  assert.deepEqual(finalVector.config, ledger.vectorBefore.config);
  assert.deepEqual(
    finalVector.payload_schema,
    ledger.vectorBefore.payload_schema,
  );
  await Promise.allSettled(readers);
  ledger.usage = totals();
  ledger.completed = new Date().toISOString();
  await save();
};
control = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://127.0.0.1");
    if (request.headers.authorization !== "Bearer " + capability) {
      response.writeHead(403).end();
      return;
    }
    if (url.pathname === "/status") {
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify(await checkpoint()));
      return;
    }
    if (url.pathname === "/cleanup" && request.method === "POST") {
      await cleanup();
      response.end("clean");
      return;
    }
    if (url.pathname === "/stop" && request.method === "POST") {
      assert.ok(ledger.completed, "Cleanup must complete first");
      response.end("stopping");
      api.closeAllConnections();
      api.close();
      control.close();
      await mongoose.disconnect();
      await native.close();
      globalThis.fetch = realFetch;
      return;
    }
    response.writeHead(404).end();
  } catch {
    ledger.controlFailure = true;
    await save();
    response.writeHead(500).end("Acceptance control failed; inspect ledger");
  }
});
await new Promise((resolve, reject) => {
  control.once("error", reject);
  control.listen(0, "127.0.0.1", resolve);
});
api = createServer(app);
await new Promise((resolve, reject) => {
  api.once("error", reject);
  api.listen(8080, "127.0.0.1", resolve);
});
const controlPort = control.address().port;
await writeFile(
  currentPath,
  JSON.stringify(
    {
      runId,
      ledger: fileURLToPath(ledgerPath),
      emails,
      password,
      controlUrl: "http://127.0.0.1:" + controlPort,
      capability,
    },
    null,
    2,
  ),
);
console.info(
  "Stage 02 native API ready; ledger " + runId + "; PID " + process.pid,
);
