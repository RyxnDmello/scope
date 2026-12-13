import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { execFileSync, fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { parse } from "dotenv";
import { QdrantClient } from "@qdrant/js-client-rest";

/** Explicitly approved native acceptance only; importing this file does no work. */
export const checkpoint = "55d2a36200914a80ea1660cb794201fdc00afb54";
const root = new URL("../../", import.meta.url);
const serverRoot = fileURLToPath(new URL("../", import.meta.url));
const digest = (value) => createHash("sha256").update(value).digest("hex");
const privatePaths = [
  ".env",
  "server/.env",
  "server/.env.packaged",
  "client/.env",
];
export const limits = {
  documentCount: 64,
  documentEmbedding: 48,
  queryCount: 32,
  queryEmbedding: 96,
  contextCount: 96,
  generation: 24,
};

/** Stable BSON serialization preserves types while emitting only digests. */
const bson = (value) =>
  mongoose.mongo.BSON.EJSON.stringify(value, { relaxed: false });

export const settings = async () => {
  const values = parse(await readFile(new URL("../.env", import.meta.url)));
  const uri = new URL(values.MONGODB_URI);
  assert.equal(uri.hostname, "127.0.0.1");
  assert.equal(uri.port, "27017");
  assert.equal(uri.pathname, "/scope");
  assert.equal(values.QDRANT_URL, "http://127.0.0.1:6333");
  assert.equal(values.QDRANT_COLLECTION, "scope");
  assert.equal(values.EMBEDDING_MODEL, "gemini-embedding-001");
  assert.equal(values.GENERATION_MODEL, "gemini-3.8-flash");
  return {
    ...process.env,
    ...values,
    HOST: "127.0.0.1",
    PORT: "8080",
    CLIENT_ORIGIN: "http://localhost:3000",
    NODE_ENV: "development",
  };
};

/** Never prints private configuration, raw unrelated records or vectors. */
export const snapshot = async (db, qdrant, ledger) => {
  const collections = {};
  for (const { name } of await db.listCollections().toArray()) {
    const rows = await db.collection(name).find().sort({ _id: 1 }).toArray();
    assert.ok(
      rows.length <= 10000,
      "Larger preservation inventory requires review",
    );
    const owned = new Set((ledger?.[name] ?? []).map(String));
    const unrelated = rows.filter((row) => !owned.has(String(row._id)));
    collections[name] = {
      records: unrelated.map((row) => ({
        id: String(row._id),
        digest: digest(bson(row)),
        ...(name === "sessions"
          ? { expiresAt: row.expiresAt?.toISOString() }
          : {}),
      })),
      indexes: (await db.collection(name).indexes()).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    };
  }
  const vectors = {};
  for (const { name } of (await qdrant.getCollections()).collections) {
    const points = [];
    let offset;
    do {
      const page = await qdrant.scroll(name, {
        limit: 128,
        offset,
        with_payload: true,
        with_vector: true,
      });
      for (const point of page.points) {
        if (name !== "scope" || !ledger?.points.includes(String(point.id)))
          points.push({ id: String(point.id), digest: digest(bson(point)) });
      }
      offset = page.next_page_offset;
      assert.ok(
        points.length <= 10000,
        "Larger vector inventory requires review",
      );
    } while (offset !== null && offset !== undefined);
    const info = await qdrant.getCollection(name);
    vectors[name] = {
      points: points.sort((a, b) => a.id.localeCompare(b.id)),
      config: info.config,
      indexes: Object.fromEntries(
        Object.entries(info.payload_schema ?? {}).map(([key, value]) => [
          key,
          Object.fromEntries(
            Object.entries(value).filter(([field]) => field !== "points"),
          ),
        ]),
      ),
    };
  }
  const privateFiles = {};
  for (const path of privatePaths)
    privateFiles[path] = digest(await readFile(new URL(path, root)));
  return { collections, vectors, privateFiles };
};

export const comparePreservation = (before, after) => {
  assert.deepEqual(after.privateFiles, before.privateFiles);
  assert.deepEqual(after.vectors, before.vectors);
  for (const [name, original] of Object.entries(before.collections)) {
    assert.deepEqual(
      after.collections[name],
      original,
      `Unrelated collection changed: ${name}`,
    );
  }
  for (const name of Object.keys(after.collections)) {
    if (!before.collections[name]) {
      assert.equal(name, "projects");
      assert.deepEqual(after.collections[name].records, []);
    }
  }
};

/** Every mutation/paid dispatch is journaled before it is attempted. */
export const campaign = async (args = process.argv.slice(2)) => {
  assert.ok(args.includes("--live"), "Explicit --live is required");
  const phase =
    args.find((arg) => arg.startsWith("--phase="))?.slice(8) ?? "run";
  assert.ok(
    ["run", "controls", "focused", "dataset", "cleanup", "preflight"].includes(
      phase,
    ),
  );
  assert.equal(
    execFileSync("git", ["branch", "--show-current"], {
      cwd: serverRoot,
      encoding: "utf8",
    }).trim(),
    "plan-02",
  );
  assert.equal(
    execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: serverRoot,
      encoding: "utf8",
    }).trim(),
    checkpoint,
  );
  const config = await settings();
  const pathArg = args.find((arg) => arg.startsWith("--ledger="))?.slice(9);
  assert.match(pathArg ?? "", /^\.stage01\/plan02-stage02-[a-z0-9-]+\.json$/);
  const path = new URL(pathArg, root);
  await mkdir(new URL(".stage01/", root), { recursive: true });
  let ledger;
  try {
    ledger = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (!ledger) {
    assert.notEqual(phase, "cleanup");
    ledger = {
      checkpoint,
      runId: randomUUID(),
      started: new Date().toISOString(),
      approval:
        "Owner: Perfect, implement this plan; Paid Standard; USD8; original all-stopped",
      target: { database: "scope", collection: "scope", port: 8080 },
      users: [],
      sessions: [],
      projects: [],
      files: [],
      revisions: [],
      points: [],
      emails: [],
      requests: [],
      events: [],
      checks: [],
      semantic: [],
      reservedInput: 0,
      reservedOutput: 0,
      transitions: [
        "Started only existing scope-mongodb-1 and scope-qdrant-1; original all four stopped",
      ],
    };
  }
  assert.equal(ledger.checkpoint, checkpoint);
  assert.deepEqual(ledger.target, {
    database: "scope",
    collection: "scope",
    port: 8080,
  });
  const firstCheck = ledger.checks.length;
  if (ledger.fatal) {
    ledger.failures ??= [];
    ledger.failures.push({
      fatal: ledger.fatal,
      beforePhase: phase,
      time: new Date().toISOString(),
    });
    delete ledger.fatal;
  }
  let saving = Promise.resolve();
  const save = () => {
    saving = saving.then(async () => {
      await writeFile(
        new URL(path.href + ".tmp"),
        JSON.stringify(ledger, null, 2) + "\n",
      );
      await rename(new URL(path.href + ".tmp"), path);
    });
    return saving;
  };
  const safeError = (error) =>
    String(error?.message ?? error)
      .replaceAll(config.GEMINI_API_KEY, "[REDACTED]")
      .replace(/mongodb(?:\+srv)?:\/\/\S+/g, "[REDACTED]")
      .slice(0, 1000);
  const client = new mongoose.mongo.MongoClient(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  const qdrant = new QdrantClient({
    url: config.QDRANT_URL,
    timeout: 5000,
    checkCompatibility: false,
  });
  let worker;
  let sequence = 0;
  const pending = new Map();
  const c = { ledger, save, config, client, qdrant, safeError, path: pathArg };
  c.check = async (name, operation) => {
    ledger.activeCheck = name;
    await save();
    const started = performance.now();
    try {
      const evidence = await operation();
      ledger.checks.push({
        name,
        status: "PASS",
        durationMs: Math.round(performance.now() - started),
        evidence,
      });
      console.info(`PASS ${name}`);
    } catch (error) {
      ledger.checks.push({
        name,
        status: "FAIL",
        reason: safeError(error),
        durationMs: Math.round(performance.now() - started),
      });
      console.info(`FAIL ${name}: ${safeError(error)}`);
    }
    delete ledger.activeCheck;
    await save();
  };
  c.command = (command, data) =>
    new Promise((resolve, reject) => {
      assert.ok(worker?.connected, "Native worker absent");
      const id = ++sequence;
      pending.set(id, { resolve, reject });
      worker.send({ id, command, data });
    });
  c.start = async () => {
    assert.ok(!worker, "Only one native application server permitted");
    worker = fork(
      fileURLToPath(new URL("acceptancePlan02Worker.mjs", import.meta.url)),
      [],
      {
        cwd: serverRoot,
        env: config,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe", "ipc"],
      },
    );
    ledger.events.push({
      type: "nativeStart",
      pid: worker.pid,
      time: new Date().toISOString(),
    });
    worker.stdout.on("data", () => {});
    worker.stderr.on("data", () => {});
    worker.on("exit", (code) => {
      ledger.events.push({
        type: "nativeExit",
        code,
        time: new Date().toISOString(),
      });
      for (const item of pending.values())
        item.reject(Error(`Native worker exited ${code}`));
      pending.clear();
    });
    worker.on("message", async (message) => {
      if (message.reply !== undefined) {
        const item = pending.get(message.reply);
        pending.delete(message.reply);
        if (message.error) item?.reject(Error(message.error));
        else item?.resolve(message.value);
        return;
      }
      if (message.event) {
        try {
          const event = message.event;
          if (event.type === "dispatch") {
            assert.equal(
              phase,
              "run",
              "Paid dispatch forbidden during controlled continuations",
            );
            assert.ok(
              ledger.requests.length < 360,
              "Provider dispatch ceiling",
            );
            assert.ok(
              ledger.requests.filter((item) => item.kind === event.kind)
                .length < limits[event.kind],
              "Provider category ceiling",
            );
            assert.ok(
              ledger.reservedInput + event.reservedInput <= 4000000,
              "Input ceiling",
            );
            assert.ok(
              ledger.reservedOutput + event.reservedOutput <= 196608,
              "Output ceiling",
            );
            const cost =
              ((ledger.reservedInput + event.reservedInput) * 1.5 +
                (ledger.reservedOutput + event.reservedOutput) * 7.5) /
              1000000;
            assert.ok(cost <= 8, "USD ceiling");
            ledger.reservedInput += event.reservedInput;
            ledger.reservedOutput += event.reservedOutput;
            ledger.requests.push(event);
          } else if (event.type === "intent") {
            for (const [key, ids] of Object.entries(event.ids))
              for (const id of ids)
                if (!ledger[key].includes(id)) ledger[key].push(id);
          } else ledger.events.push(event);
          await save();
          worker?.send({ ack: message.serial });
        } catch (error) {
          worker?.send({ ack: message.serial, error: safeError(error) });
        }
      }
    });
    await new Promise((resolve, reject) => {
      worker.on("message", (message) => {
        if (message.ready) resolve();
      });
      worker.once("exit", (code) =>
        reject(Error(`Worker initialization failed ${code}`)),
      );
    });
    await c.command("start");
    await save();
  };
  c.stop = async () => {
    if (!worker) return;
    await c.command("stop");
    const stopped = worker;
    await new Promise((resolve) => {
      if (stopped.exitCode !== null) resolve();
      else stopped.once("exit", resolve);
    });
    worker = undefined;
    await save();
  };
  try {
    await client.connect();
    c.db = client.db("scope");
    if (!ledger.preservationBefore) {
      assert.equal(
        await c.db.collection("files").countDocuments({
          $or: [{ status: "processing" }, { recoveryRequired: true }],
        }),
        0,
        "STOP: unrelated recovery would run",
      );
      ledger.preservationBefore = await snapshot(c.db, qdrant, ledger);
      ledger.versions = {
        node: process.version,
        mongodb: (await c.db.admin().command({ buildInfo: 1 })).version,
        qdrant: (
          await fetch(config.QDRANT_URL).then((response) => response.json())
        ).version,
      };
      await save();
    }
    if (phase === "preflight") return;
    if (phase === "run") {
      assert.ok(
        !ledger.runAttempted,
        "Run already attempted; review ledger before continuation",
      );
      ledger.runAttempted = true;
      await save();
      const { run } = await import("./acceptancePlan02Cases.mjs");
      await run(c);
    }
    if (["controls", "focused", "dataset"].includes(phase)) {
      ledger.cleanup = "PENDING";
      ledger.preservation = "PENDING";
      ledger.events.push({
        type: "controlledContinuation",
        reason:
          "Correct harness journaling/count sequencing and rerun structural evidence; zero paid dispatch permitted",
        time: new Date().toISOString(),
      });
      await save();
      const { runControls } = await import("./acceptancePlan02Cases.mjs");
      await runControls(c, {
        focused: phase === "focused",
        dataset: phase === "dataset",
      });
    }
    const { cleanup } = await import("./acceptancePlan02Cases.mjs");
    await cleanup(c);
    ledger.preservationAfter = await snapshot(c.db, qdrant, ledger);
    comparePreservation(ledger.preservationBefore, ledger.preservationAfter);
    ledger.preservation = "PASS";
  } catch (error) {
    ledger.fatal = safeError(error);
    console.error(`STOP ${ledger.fatal}`);
    process.exitCode = 1;
  } finally {
    await c.stop().catch((error) => {
      ledger.shutdownError = safeError(error);
      process.exitCode = 1;
    });
    await client.close();
    await save();
    if (
      ledger.checks.slice(firstCheck).some((check) => check.status !== "PASS")
    )
      process.exitCode = 1;
    console.info(
      JSON.stringify({
        ledger: pathArg,
        checks: ledger.checks.length,
        failed: ledger.checks.filter((check) => check.status !== "PASS").length,
        requests: ledger.requests.length,
        cleanup: ledger.cleanup,
        preservation: ledger.preservation,
      }),
    );
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  await campaign();
