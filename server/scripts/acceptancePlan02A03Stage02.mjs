import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { execFileSync, fork } from "node:child_process";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";
import { QdrantClient } from "@qdrant/js-client-rest";

import {
  settings,
  snapshot,
  comparePreservation,
} from "./acceptancePlan02Stage02.mjs";

export const checkpoint = "8c427d4adae5a92c3191584cff0cab0a9e9b372c";
export const limits = {
  documentCount: 64,
  documentEmbedding: 64,
  queryCount: 24,
  queryEmbedding: 72,
  contextCount: 56,
  generation: 16,
};
const root = new URL("../../", import.meta.url);
const serverRoot = fileURLToPath(new URL("../", import.meta.url));

const digest = (value) => createHash("sha256").update(value).digest("hex");

/**
 * Coordinates an explicitly opted-in native A03 acceptance campaign.
 *
 * Default import never connects, starts services or dispatches. Worker write
 * intents and paid reservations are saved before their IPC acknowledgement.
 *
 * @param args - Explicit live opt-in, phase and bounded ledger arguments.
 * @throws An assertion error if the branch, checkpoint or arguments are invalid.
 */
export const campaign = async (args = process.argv.slice(2)) => {
  assert.ok(args.includes("--live"), "Explicit --live required");

  const phase =
    args.find((arg) => arg.startsWith("--phase="))?.slice(8) ?? "run";

  assert.ok(
    ["preflight", "run", "continue", "controls", "cleanup"].includes(phase),
  );

  const git = (...values) =>
    execFileSync("git", values, { cwd: serverRoot, encoding: "utf8" }).trim();

  assert.equal(git("branch", "--show-current"), "plan-02");
  assert.equal(git("rev-parse", "HEAD"), checkpoint);

  const pathArg = args.find((arg) => arg.startsWith("--ledger="))?.slice(9);

  assert.match(
    pathArg ?? "",
    /^\.stage01\/plan02-a03-stage02-[a-z0-9-]+\.json$/,
  );

  const path = new URL(pathArg, root);
  const config = await settings();

  const safeError = (error) =>
    String(error?.message ?? error)
      .replaceAll(config.GEMINI_API_KEY, "[REDACTED]")
      .replace(/mongodb(?:\+srv)?:\/\/\S+/g, "[REDACTED]")
      .slice(0, 1500);

  await mkdir(new URL(".stage01/", root), { recursive: true });
  let ledger;

  try {
    ledger = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  if (!ledger) {
    assert.equal(phase, "preflight", "Create a fresh preflight ledger first");

    ledger = {
      checkpoint,
      runId: randomUUID(),
      started: new Date().toISOString(),
      approval:
        "Owner: Yes, implement this plan. Native A03 Stage02; Paid Standard attested; USD5; existing stores only; restore all stopped; STOP Checkpoint04.",
      target: {
        database: "scope",
        collection: "scope",
        host: "127.0.0.1",
        port: 8080,
      },
      users: [],
      sessions: [],
      projects: [],
      files: [],
      revisions: [],
      points: [],
      emails: [],
      events: [],
      checks: [],
      semantic: [],
      requests: [],
      reservedInput: 0,
      reservedOutput: 0,
      documentChunks: 0,
    };
  }

  assert.equal(ledger.checkpoint, checkpoint);

  ledger.providerQualification ??= {
    date: "2026-12-13",
    paidStandardOwnerAttested: true,
    model: "gemini-3.8-flash",
    sdk: "3.9.0",
    standardInputPerMillion: 0.75,
    standardOutputIncludingThinkingPerMillion: 3.75,
    embeddingInputPerMillion: 0.15,
    reservationInputPerMillion: 1.5,
    reservationOutputPerMillion: 7.5,
    usdCeiling: 5,
    documentation: [
      "https://aistudio.google.com/docs/pricing",
      "https://aistudio.google.com/docs/models/gemini-3.8-flash",
      "https://aistudio.google.com/docs/terms#data-use-paid",
    ],
  };
  const firstCheck = ledger.checks.length;
  let saving = Promise.resolve();

  /**
   * Serializes ledger updates through an atomic rename before acknowledgement.
   */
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

  if (ledger.fatal) {
    (ledger.failures ??= []).push({
      phase,
      error: ledger.fatal,
      time: new Date().toISOString(),
    });
    delete ledger.fatal;
  }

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
  const c = {
    ledger,
    save,
    config,
    client,
    qdrant,
    safeError,
    path: pathArg,
    phase,
  };

  c.check = async (name, operation) => {
    ledger.activeCheck = name;
    await save();
    const started = performance.now();

    try {
      const evidence = await operation();
      ledger.checks.push({
        name,
        status: "PASS",
        evidence,
        durationMs: Math.round(performance.now() - started),
      });
      console.info(`PASS ${name}`);

      return true;
    } catch (error) {
      ledger.checks.push({
        name,
        status: "FAIL",
        reason: safeError(error),
        durationMs: Math.round(performance.now() - started),
      });
      console.info(`FAIL ${name}: ${safeError(error)}`);

      return false;
    } finally {
      delete ledger.activeCheck;
      await save();
    }
  };

  c.command = (command, data) =>
    new Promise((resolve, reject) => {
      assert.ok(worker?.connected, "Native worker absent");

      const id = ++sequence;
      pending.set(id, { resolve, reject });
      worker.send({ id, command, data });
    });

  c.start = async (overrides = {}) => {
    assert.ok(!worker, "Only one application writer permitted");

    worker = fork(
      fileURLToPath(new URL("acceptancePlan02A03Worker.mjs", import.meta.url)),
      [],
      {
        cwd: serverRoot,
        env: { ...config, ...overrides },
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe", "ipc"],
      },
    );
    const owned = worker;
    ledger.events.push({
      type: "nativeStart",
      pid: worker.pid,
      time: new Date().toISOString(),
    });
    await save();
    let stderr = "";
    worker.stdout.on("data", () => {});
    worker.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-4000);
    });
    worker.on("exit", (code) => {
      ledger.events.push({
        type: "nativeExit",
        pid: owned.pid,
        diagnostics: code ? safeError(stderr) : undefined,
        code,
        time: new Date().toISOString(),
      });

      for (const item of pending.values()) {
        item.reject(Error(`Native worker exited ${code}`));
      }

      pending.clear();
    });
    worker.on("message", async (message) => {
      if (message.reply !== undefined) {
        const item = pending.get(message.reply);
        pending.delete(message.reply);

        if (message.error) {
          item?.reject(Error(message.error));
        } else {
          item?.resolve(message.value);
        }
      } else if (message.event) {
        try {
          const event = message.event;

          if (event.type === "dispatch") {
            assert.ok(
              ["run", "continue"].includes(phase),
              "Paid dispatch forbidden in zero-paid continuations",
            );
            assert.ok(
              !ledger.semantic.some((item) => item.status === "FAIL"),
              "Paid work stopped after semantic failure",
            );
            assert.ok(ledger.requests.length < 296, "HTTP ceiling");
            assert.ok(
              ledger.requests.filter((item) => item.kind === event.kind)
                .length < limits[event.kind],
              "Category ceiling",
            );
            assert.ok(
              ledger.reservedInput + event.reservedInput <= 2000000,
              "Input ceiling",
            );
            assert.ok(
              ledger.reservedOutput + event.reservedOutput <= 131072,
              "Output ceiling",
            );

            const cost =
              ((ledger.reservedInput + event.reservedInput) * 1.5 +
                (ledger.reservedOutput + event.reservedOutput) * 7.5) /
              1000000;

            assert.ok(cost <= 5, "USD ceiling");

            ledger.reservedInput += event.reservedInput;
            ledger.reservedOutput += event.reservedOutput;
            ledger.requests.push(event);
          } else if (event.type === "documentChunks") {
            assert.ok(
              ledger.documentChunks + event.chunks <= 40,
              "Chunk ceiling",
            );

            ledger.documentChunks += event.chunks;
          } else if (event.type === "intent") {
            for (const [key, ids] of Object.entries(event.ids)) {
              for (const id of ids) {
                if (!ledger[key].includes(id)) {
                  ledger[key].push(id);
                }
              }
            }

            ledger.events.push(event);
          } else {
            ledger.events.push(event);
          }

          await save();
          owned.send({ ack: message.serial });
        } catch (error) {
          owned.send({ ack: message.serial, error: safeError(error) });
        }
      }
    });
    await new Promise((resolve, reject) => {
      owned.on("message", (message) => {
        if (message.ready) {
          resolve();
        }
      });
      owned.once("exit", (code) =>
        reject(Error(`Worker initialization failed ${code}`)),
      );
    });
    await c.command("start");
    await save();
  };

  c.stop = async () => {
    if (!worker) {
      return;
    }

    const owned = worker;

    if (owned.exitCode !== null || !owned.connected) {
      worker = undefined;
      await save();

      return;
    }

    await c.command("stop");
    await new Promise((resolve) => {
      if (owned.exitCode !== null) {
        resolve();
      } else {
        owned.once("exit", resolve);
      }
    });
    worker = undefined;
    await save();
  };

  c.interrupt = async () => {
    const owned = worker;

    assert.ok(owned);

    const exited = new Promise((resolve) => owned.once("exit", resolve));
    owned.send({ command: "interrupt" });
    await exited;
    worker = undefined;
    await save();
  };

  try {
    await save();
    await client.connect();
    c.db = client.db("scope");

    if (!ledger.preservationBefore) {
      assert.equal(
        await c.db.collection("files").countDocuments({
          $or: [{ status: "processing" }, { recoveryRequired: true }],
        }),
        0,
        "STOP: unrelated recovery hazard",
      );

      ledger.preservationBefore = await snapshot(c.db, qdrant, ledger);
      ledger.versions = {
        node: process.version,
        mongodb: (await c.db.admin().command({ buildInfo: 1 })).version,
        qdrant: (
          await fetch(config.QDRANT_URL).then((response) => response.json())
        ).version,
      };
      ledger.build = {};

      for (const name of [
        "app.js",
        "services/file/replace.js",
        "services/ingestion/processRevision.js",
        "services/ingestion/reconcile.js",
      ]) {
        ledger.build[name] = digest(
          await readFile(new URL(`../dist/${name}`, import.meta.url)),
        );
      }

      await save();
    }

    if (phase === "preflight") {
      return;
    }

    ledger.cleanup = "PENDING";
    ledger.preservation = "PENDING";
    await save();
    const cases = await import("./acceptancePlan02A03Cases.mjs");

    if (phase === "run") {
      assert.ok(!ledger.runAttempted, "No automatic paid replay");

      ledger.runAttempted = true;
      await save();
      await cases.run(c);
    } else if (phase === "continue") {
      assert.ok(
        args.includes("--case=after-confirmed-s2"),
        "Exact bounded continuation required",
      );
      assert.ok(
        !ledger.paidContinuationAttempted,
        "No automatic paid continuation replay",
      );
      assert.deepEqual(
        ledger.semantic.map((item) => [item.caseId, item.status]),
        [
          ["Q13-S-before", "PASS"],
          ["Q13-M-before", "PASS"],
          ["Q13-project-before", "PASS"],
        ],
      );
      assert.equal(
        ledger.requests.filter((item) => item.kind === "generation").length,
        3,
      );

      ledger.paidContinuationAttempted = true;
      ledger.events.push({
        type: "boundedPaidContinuation",
        time: new Date().toISOString(),
        reason:
          "Correct request/event ordering observer; retain S2 ready; thirteen unrun questions only; no paid repeat or budget increase",
      });
      await save();
      await cases.continuePaid(c);
    } else if (phase === "controls") {
      assert.ok(
        args.some((arg) => arg.startsWith("--case=")),
        "Named zero-paid continuation required",
      );

      await cases.controls(
        c,
        args.find((arg) => arg.startsWith("--case=")).slice(7),
      );
    }

    await cases.cleanup(c);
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
      ledger.checks.slice(firstCheck).some((item) => item.status !== "PASS")
    ) {
      process.exitCode = 1;
    }

    console.info(
      JSON.stringify({
        ledger: pathArg,
        checks: ledger.checks.length,
        failed: ledger.checks.filter((item) => item.status !== "PASS").length,
        requests: ledger.requests.length,
        cleanup: ledger.cleanup,
        preservation: ledger.preservation,
      }),
    );
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await campaign();
}
