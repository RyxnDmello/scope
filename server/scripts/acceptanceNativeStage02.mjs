import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";

import mongoose from "mongoose";
import { parse } from "dotenv";
import { QdrantClient } from "@qdrant/js-client-rest";

/** Checks source/compiled entry points and restart persistence after combined acceptance. */
const settings = parse(await readFile(new URL("../.env", import.meta.url)));
const uri = new URL(settings.MONGODB_URI);
assert.equal(uri.hostname, "127.0.0.1");
uri.pathname = "/scope_a02_a03_acceptance";
const runId = Date.now().toString(36);
const collection = "scope_a02_a03_acceptance_chunks";
const directory = new URL("../../.stage01/", import.meta.url);
await mkdir(directory, { recursive: true });
const path = new URL(`a02-a03-native-${runId}.json`, directory);
const ledger = {
  runId,
  email: `a02-a03-${runId}-restart@example.com`,
  requests: [],
  checks: [],
  native: [],
};
const save = () => writeFile(path, JSON.stringify(ledger, null, 2) + "\n");
const runtime = {
  ...process.env,
  ...settings,
  MONGODB_URI: uri.href,
  QDRANT_COLLECTION: collection,
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  PORT: "8180",
  CLIENT_ORIGIN: "*",
  COOKIE_SECURE: "false",
};
const client = new mongoose.mongo.MongoClient(uri.href);
const qdrant = new QdrantClient({
  url: "http://127.0.0.1:6333",
  checkCompatibility: false,
});
let child;
let user;
let file;
let token;

// Child IPC carries only operation names, usage and transport observations.
// It never sends provider headers, auth tokens or private configuration.
const tracing = `
import { ServerResponse } from "node:http";

const original = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? input.href);
  if (url.hostname !== "generativelanguage.googleapis.com") {
    return original(input, options);
  }

  const operation = url.pathname;
  if (operation.includes(":streamGenerateContent")) {
    process.send?.({ type: "controlledGeneration", operation });
    return new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: ' + JSON.stringify({
          candidates: [{ index: 0, content: { role: "model", parts: [{ text: "The office code is JP-42 [S1]. " }] } }],
        }) + '\\n\\n'));
        const abort = () => {
          process.send?.({ type: "controlledAbortObserved" });
          try { controller.error(new Error("Controlled disconnect")); } catch {}
          setTimeout(() => {
            try { controller.enqueue(new TextEncoder().encode("late")); } catch {}
            process.send?.({ type: "lateProducerRetired" });
          }, 25);
        };
        options?.signal?.addEventListener("abort", abort, { once: true });
        if (options?.signal?.aborted) abort();
      },
    }), { headers: { "Content-Type": "text/event-stream" } });
  }
  process.send?.({ type: "provider", operation });
  const response = await original(input, options);
  const text = await response.clone().text();
  const value = JSON.parse(text);
  process.send?.({
    type: "usage", operation,
    status: response.status, totalTokens: value.totalTokens,
  });

  return response;
};

for (const method of ["write", "end"]) {
  const original = ServerResponse.prototype[method];
  ServerResponse.prototype[method] = function (...args) {
    if (this.destroyed || this.writableEnded) {
      process.send?.({ type: "writeAfterClosure", method });
    }

    return original.apply(this, args);
  };
}

process.on("message", (message) => {
  if (message === "stop") {
    process.disconnect();
    process.emit("SIGTERM");
  }
});
`;
/** Launches only this run's source/compiled entry point and bounds readiness. */
const launch = async (mode) => {
  const args = [
    "--import",
    `data:text/javascript,${encodeURIComponent(tracing)}`,
  ];
  if (mode === "source") {
    args.push("--import", "tsx");
  }
  args.push(mode === "source" ? "src/server.ts" : "dist/server.js");
  child = spawn(process.execPath, args, {
    cwd: new URL("../", import.meta.url),
    env: runtime,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  ledger.native.push({ mode, pid: child.pid });
  await save();
  child.on("message", (message) => ledger.requests.push({ mode, ...message }));
  // Drain bounded output without logging configuration or raw errors.
  let output = "";
  const capture = (chunk) => {
    output = (output + chunk.toString()).slice(-3000);
  };
  child.stdout.on("data", capture);
  child.stderr.on("data", capture);
  for (let attempt = 0; attempt < 200; attempt++) {
    if (child.exitCode !== null) {
      throw new Error(`${mode} exited before readiness: ${output}`);
    }
    try {
      const response = await fetch("http://127.0.0.1:8180/api/health", {
        signal: AbortSignal.timeout(1000),
      });
      if (response.status === 200) {
        ledger.checks.push({
          name: `${mode} native entry point`,
          status: "PASS",
        });
        await save();
        return;
      }
    } catch {
      /* Bounded readiness polling. */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`${mode} readiness timeout: ${output}`);
};
/** Requests graceful shutdown through the owned child's private IPC channel. */
const stop = async () => {
  if (!child || child.exitCode !== null) {
    return;
  }
  const owned = child;
  const exited = new Promise((resolve) => owned.once("exit", resolve));
  owned.send("stop");
  const deadline = new Promise((_, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Owned process shutdown timeout")),
      12000,
    );
    timer.unref();
  });
  await Promise.race([exited, deadline]);
  ledger.native.at(-1).exitCode = owned.exitCode;
  child = undefined;
};
const request = async (route, method = "GET", body) => {
  const response = await fetch(`http://127.0.0.1:8180/api${route}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body === undefined || body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
    },
    body:
      body instanceof FormData
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
};

try {
  await client.connect();
  const db = client.db();
  for (const name of ["users", "sessions", "files"]) {
    assert.equal(await db.collection(name).countDocuments(), 0);
  }
  assert.equal((await qdrant.count(collection, { exact: true })).count, 0);
  await save();
  await launch("source");
  const registered = await request("/auth/register", "POST", {
    name: "Restart Acceptance",
    email: ledger.email,
    password: "Scope synthetic exact passphrase 2026!",
  });
  assert.equal(registered.status, 201);
  user = registered.body.user.id;
  token = registered.body.accessToken;
  ledger.user = user;
  await save();
  const form = new FormData();
  form.append(
    "file",
    new Blob(["東京 office code is JP-42. Café opens at 08:30."], {
      type: "text/plain",
    }),
    "restart.txt",
  );
  const uploaded = await request("/files", "POST", form);
  assert.equal(uploaded.status, 201);
  file = uploaded.body;
  ledger.file = file;
  const filter = {
    must: [
      { key: "user_id", match: { value: user } },
      { key: "file_id", match: { value: file.id } },
    ],
  };
  const before = await qdrant.scroll(collection, {
    filter,
    with_payload: true,
    with_vector: true,
    limit: 10,
  });
  assert.equal(before.points.length, 1);
  ledger.pointIds = before.points.map((point) => point.id);
  await save();

  const controller = new AbortController();
  const streamed = await fetch(
    `http://127.0.0.1:8180/api/files/${file.id}/ask`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question: "What is the office code?" }),
      signal: controller.signal,
    },
  );
  assert.equal(streamed.status, 200);
  const reader = streamed.body.getReader();
  const first = await reader.read();
  assert.match(new TextDecoder().decode(first.value), /event: delta/);
  controller.abort();
  await reader.cancel().catch(() => {});
  const deadline = Date.now() + 5000;
  while (
    !ledger.requests.some((entry) => entry.type === "lateProducerRetired") &&
    Date.now() < deadline
  ) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  assert.ok(
    ledger.requests.some((entry) => entry.type === "controlledAbortObserved"),
  );
  assert.ok(
    ledger.requests.some((entry) => entry.type === "lateProducerRetired"),
  );
  assert.equal(
    ledger.requests.filter((entry) => entry.type === "writeAfterClosure")
      .length,
    0,
  );
  ledger.checks.push({
    name: "Actual native client disconnect aborts provider, retires late output and makes zero writes after closure",
    status: "PASS",
  });
  await save();
  await stop();
  await launch("compiled");
  const inspected = await request(`/files/${file.id}`);
  assert.equal(inspected.status, 200);
  assert.deepEqual(inspected.body, file);
  const after = await qdrant.scroll(collection, {
    filter,
    with_payload: true,
    with_vector: true,
    limit: 10,
  });
  assert.deepEqual(after.points, before.points);
  ledger.checks.push({
    name: "Ready metadata and identical vectors survive actual process restart",
    status: "PASS",
  });
  assert.equal((await request(`/files/${file.id}`, "DELETE")).status, 204);
  assert.equal(
    (await qdrant.count(collection, { filter, exact: true })).count,
    0,
  );
  assert.equal(await db.collection("files").countDocuments(), 0);
  const dispatchesBeforeRejectedAsk = ledger.requests.filter(
    (entry) => entry.type === "provider",
  ).length;
  const deletedAsk = await request(`/files/${file.id}/ask`, "POST", {
    question: "What is the office code?",
  });
  assert.equal(deletedAsk.status, 404);
  assert.equal(deletedAsk.body.code, "FILE_NOT_FOUND");
  assert.equal(
    ledger.requests.filter((entry) => entry.type === "provider").length,
    dispatchesBeforeRejectedAsk,
  );
  ledger.checks.push({
    name: "New native Ask after actual deletion rejects before provider work",
    status: "PASS",
  });
  await stop();
  assert.equal(
    ledger.requests.filter((entry) => entry.type === "provider").length,
    5,
  );
  assert.equal(
    ledger.requests.filter((entry) => entry.type === "writeAfterClosure")
      .length,
    0,
  );
  ledger.checks.push({
    name: "Five live count/embedding calls; controlled generation only; no provider work on compiled inspection/delete; graceful shutdown",
    status: "PASS",
  });
} catch (error) {
  ledger.error = String(error.message).replaceAll(
    settings.GEMINI_API_KEY,
    "[REDACTED]",
  );
} finally {
  await stop().catch((error) => {
    ledger.shutdownError = error.message;
  });
  const db = client.db();
  if (user) {
    const remaining = await db
      .collection("files")
      .find({ user: new mongoose.Types.ObjectId(user) })
      .toArray();
    ledger.retained = [];
    for (const current of remaining) {
      if (current.recoveryRequired || String(current._id) !== file?.id) {
        ledger.retained.push(String(current._id));
        continue;
      }
      const filter = {
        must: [
          { key: "user_id", match: { value: user } },
          { key: "file_id", match: { value: file.id } },
        ],
      };
      assert.equal(
        (
          await qdrant.delete(collection, {
            filter,
            wait: true,
            ordering: "strong",
          })
        ).status,
        "completed",
      );
      assert.equal(
        (await qdrant.count(collection, { filter, exact: true })).count,
        0,
      );
      await db.collection("files").deleteOne({
        _id: current._id,
        user: current.user,
        revisionId: current.revisionId,
        recoveryRequired: false,
      });
    }
    if (!ledger.retained.length) {
      await db
        .collection("sessions")
        .deleteMany({ user: new mongoose.Types.ObjectId(user) });
      await db.collection("users").deleteOne({
        _id: new mongoose.Types.ObjectId(user),
        email: ledger.email,
      });
    }
  }
  ledger.cleanup = {
    users: await db.collection("users").countDocuments(),
    sessions: await db.collection("sessions").countDocuments(),
    files: await db.collection("files").countDocuments(),
    points: (await qdrant.count(collection, { exact: true })).count,
  };
  await client.close();
  await save();
  console.info(JSON.stringify(ledger, null, 2));
}
