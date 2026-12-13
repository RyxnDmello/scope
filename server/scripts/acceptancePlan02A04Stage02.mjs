import assert from "node:assert/strict";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  appendFileSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { fork, spawn, execFileSync } from "node:child_process";
import { createServer } from "node:net";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import mongoose from "mongoose";
import { QdrantClient } from "@qdrant/js-client-rest";

import {
  settings,
  snapshot,
  comparePreservation,
} from "./acceptancePlan02Stage02.mjs";
import { createJournal, proposedLimits } from "./acceptancePlan02A04Guard.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const serverRoot = resolve(root, "server");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const git = (...args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const stamp = () => new Date().toISOString();
const filesUnder = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });

export const identity = () =>
  [
    ...filesUnder(resolve(root, "server/src")),
    ...filesUnder(resolve(root, "client/src")),
    ...filesUnder(resolve(root, "server/dist")),
    ...filesUnder(resolve(root, "client/.next/static")),
    resolve(root, "client/.next/BUILD_ID"),
  ]
    .sort()
    .map((path) => ({
      path: relative(root, path).replaceAll("\\", "/"),
      sha256: hash(readFileSync(path)),
    }));

/** Explicit-live A04 coordinator; ordinary import starts no service or connection. */
export const createCampaign = async (runId, { zeroPaid = false } = {}) => {
  assert.equal(typeof zeroPaid, "boolean");
  assert.equal(
    process.env.SCOPE_PLAN02_A04_LIVE,
    "approved",
    "Explicit owner-approved runtime opt-in required",
  );
  assert.match(runId, /^[a-z0-9-]+$/);
  assert.equal(git("branch", "--show-current"), "plan-02");
  assert.equal(
    git("rev-parse", "HEAD"),
    "27fb83619f7bc09df87b84d28fc25b2fb251e7dc",
  );
  const config = await settings();
  const prefix = ".stage01/plan02-a04-stage02-" + runId;
  const sourceIdentity = identity();
  const helperIdentity = [
    "server/scripts/acceptancePlan02A04Worker.mjs",
    "server/scripts/acceptancePlan02A04Stage02.mjs",
    "server/scripts/acceptancePlan02A04Guard.mjs",
    "server/scripts/acceptancePlan02A04Fixtures.mjs",
    "client/browser/projectMvp.spec.ts",
  ].map((path) => ({ path, sha256: hash(readFileSync(resolve(root, path))) }));
  const approval = {
    stage: "plan02-a04-stage02",
    authorized: true,
    branch: "plan-02",
    sourceSha256: hash(JSON.stringify(sourceIdentity)),
    fixtureVersion: "plan02-a04-v1",
    targets:
      "desktop-linux existing scope MongoDB27017/database scope and Qdrant6333/collection scope; native localhost3000/8080",
    transitions:
      "Start existing stores only; native production Next/compiled Express; no application containers or image changes",
    faults:
      "B01-B16 reviewed synthetic metadata, controlled provider/transport/races; actual normal browser/store/provider paths",
    cleanup:
      "Await all work; exact journaled points/all revisions/files/empty projects/sessions/users; preserve unrelated digests",
    restoration:
      "All four existing Scope containers originally stopped; restore stopped, close owned native listeners",
    providerPrivacy:
      "Owner-approved existing attested Paid Standard settings, synthetic content only; stop on contrary evidence",
    pricing:
      "2026-12-13 published generation0.75/3.75 and embedding0.15 USD/M; reserve1.50/7.50 incl thinking/count inputs; USD5 cap",
    limits: zeroPaid
      ? Object.fromEntries(Object.keys(proposedLimits).map((key) => [key, 0]))
      : { ...proposedLimits },
    ...(zeroPaid
      ? {
          pricing:
            "Zero-paid focused supplement under existing A04 authorization; no renewed paid allowance",
        }
      : {}),
  };
  const journal = createJournal(prefix + ".jsonl", approval);
  const statePath = resolve(root, prefix + ".json");
  const privatePath = resolve(root, prefix + ".private.json");
  const pipe = "\\\\.\\pipe\\scope-plan02-a04-" + randomUUID();
  const token = randomUUID();
  const users = [0, 1, 2].map((index) => ({
    name: "A04 synthetic " + index,
    email: "a04-" + runId + "-" + index + "@example.test",
    password: randomUUID() + "-Scope!",
  }));
  writeFileSync(
    privatePath,
    JSON.stringify({ pipe, token, users }, null, 2) + "\n",
    { flag: "wx", flush: true, mode: 0o600 },
  );
  const state = {
    runId,
    prefix,
    started: stamp(),
    approval,
    sourceIdentity,
    helperIdentity,
    users: [],
    sessions: [],
    projects: [],
    files: [],
    revisions: [],
    points: [],
    requests: [],
    events: [],
    checks: [],
    semantic: [],
    seedFiles: [],
    seedProjects: [],
    paidAllowed: false,
    fileOwners: {},
    native: [],
    browser: {},
  };
  writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", {
    flag: "wx",
    flush: true,
  });
  const save = () =>
    writeFileSync(
      statePath,
      JSON.stringify({ ...state, totals: journal.totals() }, null, 2) + "\n",
      { flush: true },
    );
  const event = (value) => {
    const entry = { ...value, time: value.time ?? stamp() };
    appendFileSync(
      resolve(root, prefix + ".jsonl"),
      JSON.stringify({ type: "event", event: entry }) + "\n",
      { flush: true },
    );
    state.events.push(entry);
    save();
  };
  const safeError = (error) =>
    String(error?.message ?? error)
      .replaceAll(config.GEMINI_API_KEY, "[REDACTED]")
      .replace(/mongodb(?:\+srv)?:\/\/\S+/g, "[REDACTED]")
      .slice(0, 1500);
  const own = (ids, fileOwners = {}) => {
    const types = {
      users: "user",
      sessions: "session",
      projects: "project",
      files: "file",
      revisions: "revision",
      points: "point",
    };
    for (const [key, values] of Object.entries(ids)) {
      assert.ok(types[key], "Unknown ownership kind");
      for (const id of values.map(String)) {
        if (!state[key].includes(id)) {
          if (key === "files") {
            assert.match(fileOwners[id] ?? "", /^[a-f0-9]{24}$/);
            state.fileOwners[id] = fileOwners[id];
          }
          journal.intent(types[key], {
            id,
            ...(key === "files" ? { userId: fileOwners[id] } : {}),
          });
          state[key].push(id);
        }
      }
    }
    save();
  };
  const client = new mongoose.mongo.MongoClient(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  const qdrant = new QdrantClient({
    url: config.QDRANT_URL,
    timeout: 10000,
    checkCompatibility: false,
  });
  let db,
    worker,
    sequence = 0,
    next,
    pipeServer;
  const pending = new Map();
  const usageReaders = [];
  const c = {
    state,
    config,
    journal,
    event,
    save,
    own,
    client,
    qdrant,
    prefix,
    users,
    safeError,
  };
  c.connect = async () => {
    await client.connect();
    db = client.db("scope");
    c.db = db;
    assert.equal(
      await db.collection("files").countDocuments({
        $or: [{ status: "processing" }, { recoveryRequired: true }],
      }),
      0,
      "Unrelated startup recovery hazard",
    );
    state.preservationBefore = await snapshot(db, qdrant, state);
    state.versions = {
      node: process.version,
      mongodb: (await db.admin().command({ buildInfo: 1 })).version,
      qdrant: await fetch(config.QDRANT_URL).then((r) => r.json()),
    };
    await qdrant.getCollection("scope");
    event({ type: "preflightStoresPASS" });
  };
  c.command = (command, data) =>
    new Promise((resolveCommand, reject) => {
      assert.ok(worker?.connected, "Native worker absent");
      const id = ++sequence;
      pending.set(id, { resolve: resolveCommand, reject });
      worker.send({ id, command, data });
    });
  c.start = async () => {
    assert.ok(db && !worker);
    assert.equal(
      await db.collection("files").countDocuments({
        _id: {
          $nin: state.files.map((id) => new mongoose.Types.ObjectId(id)),
        },
        $or: [{ status: "processing" }, { recoveryRequired: true }],
      }),
      0,
      "Unrelated recovery hazard",
    );
    assert.deepEqual(
      identity(),
      sourceIdentity,
      "Frozen source/build identity drift",
    );
    worker = fork(
      resolve(serverRoot, "scripts/acceptancePlan02A04Worker.mjs"),
      [],
      {
        cwd: serverRoot,
        env: { ...config, SCOPE_PLAN02_A04_WORKER: "approved" },
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe", "ipc"],
      },
    );
    const owned = worker;
    state.native.push({ pid: owned.pid, started: stamp() });
    event({ type: "nativeStart", pid: owned.pid });
    let diagnostics = "";
    owned.stdout.on("data", () => {});
    owned.stderr.on("data", (chunk) => {
      diagnostics = (diagnostics + chunk).slice(-4000);
    });
    owned.on("exit", (code) => {
      state.native.find((entry) => entry.pid === owned.pid).exited = stamp();
      event({
        type: "nativeExit",
        pid: owned.pid,
        code,
        ...(code ? { diagnostics: safeError(diagnostics) } : {}),
      });
      for (const item of pending.values())
        item.reject(Error("Worker exited " + code));
      pending.clear();
    });
    owned.on("message", async (message) => {
      if (message.reply !== undefined) {
        const item = pending.get(message.reply);
        pending.delete(message.reply);
        if (message.error) item?.reject(Error(message.error));
        else item?.resolve(message.value);
      } else if (message.event) {
        try {
          const value = message.event;
          if (value.type === "intent") own(value.ids, value.fileOwners);
          else if (value.type === "documentChunks")
            journal.reserve(value.case.toUpperCase().replaceAll("_", "-"), {
              documentChunks: value.chunks,
            });
          else if (value.type === "dispatch") {
            assert.ok(
              state.paidAllowed &&
                !state.semantic.some((item) => item.status === "FAIL"),
              "Paid work is stopped",
            );
            assert.match(
              value.case,
              /^(Q(?:0[1-9]|1[0-2])|INGEST-[A-Z0-9-]+)$/,
            );
            const cost = {
              [value.kind]: 1,
              http: 1,
              inputTokens: value.reservedInput,
              outputTokens: value.reservedOutput,
              microUsd: Math.ceil(
                value.reservedInput * 1.5 + value.reservedOutput * 7.5,
              ),
            };
            assert.ok(
              value.kind in proposedLimits &&
                cost.inputTokens > 0 &&
                cost.microUsd > 0,
            );
            if (value.kind === "generation")
              assert.equal(cost.outputTokens, 8192);
            journal.reserve(value.case, cost);
            state.requests.push(value);
          }
          event(value);
          owned.send({ ack: message.serial });
        } catch (error) {
          event({ type: "guardRefusal", error: safeError(error) });
          owned.send({ ack: message.serial, error: safeError(error) });
        }
      }
    });
    await new Promise((ready, reject) => {
      owned.on("message", (message) => {
        if (message.ready) ready();
      });
      owned.once("exit", (code) =>
        reject(
          Error(
            "Worker initialization failed " +
              code +
              ": " +
              safeError(diagnostics),
          ),
        ),
      );
    });
    await c.command("start");
  };
  c.stop = async () => {
    if (!worker) return;
    const owned = worker;
    if (owned.exitCode === null && owned.connected) {
      await c.command("stop");
      if (owned.exitCode === null)
        await new Promise((done) => owned.once("exit", done));
    }
    worker = undefined;
    save();
  };
  c.startNext = async () => {
    assert.ok(!next);
    next = spawn(
      process.execPath,
      [
        resolve(root, "client/node_modules/next/dist/bin/next"),
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3000",
      ],
      {
        cwd: resolve(root, "client"),
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
        env: process.env,
      },
    );
    const owned = next;
    let text = "";
    owned.stdout.on("data", (chunk) => {
      text = (text + chunk).slice(-4000);
    });
    owned.stderr.on("data", (chunk) => {
      text = (text + chunk).slice(-4000);
    });
    state.next = { pid: owned.pid, started: stamp() };
    save();
    owned.on("exit", (code) => {
      state.next.exited = stamp();
      state.next.code = code;
      event({ type: "nextExit", code });
    });
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
      try {
        const response = await fetch("http://127.0.0.1:3000/login");
        if (response.ok) {
          event({ type: "nextReady", pid: owned.pid });
          return;
        }
      } catch {}
      if (owned.exitCode !== null)
        throw Error("Next exited: " + safeError(text));
      await new Promise((done) => setTimeout(done, 100));
    }
    throw Error("Next readiness timeout: " + safeError(text));
  };
  c.stopNext = async () => {
    if (!next) return;
    const owned = next;
    if (owned.exitCode === null) {
      owned.kill("SIGTERM");
      if (owned.exitCode === null)
        await new Promise((done) => owned.once("exit", done));
    }
    next = undefined;
  };
  c.seedCapacity = async (email) => {
    assert.ok(
      users.some((user) => user.email === email),
      "Synthetic account required",
    );
    const owner = await db.collection("users").findOne({ email });
    assert.ok(owner && state.users.includes(String(owner._id)));
    const _id = new mongoose.Types.ObjectId();
    const now = new Date();
    const project = {
      _id,
      user: owner._id,
      name: "A04 capacity " + runId,
      description: "",
      createdAt: now,
      updatedAt: now,
    };
    own({ projects: [String(_id)] });
    await db.collection("projects").insertOne(project);
    const rows = Array.from({ length: 26 }, (_, index) => ({
      _id: new mongoose.Types.ObjectId(),
      user: owner._id,
      project: index < 20 ? _id : null,
      name: "Controlled " + index + ".txt",
      description: "",
      status: ["ready", "failed", "processing", "deleting"][index % 4],
      revisionId: new mongoose.Types.ObjectId(),
      recoveryRequired: false,
      mimeType: "text/plain",
      sizeBytes: 10,
      createdAt: now,
      updatedAt: now,
    }));
    own(
      {
        files: rows.map((row) => String(row._id)),
        revisions: rows.map((row) => String(row.revisionId)),
      },
      Object.fromEntries(
        rows.map((row) => [String(row._id), String(row.user)]),
      ),
    );
    state.seedFiles.push(...rows.map((row) => String(row._id)));
    state.seedProjects.push(String(_id));
    save();
    await db.collection("files").insertMany(rows);
    event({
      type: "controlledCapacitySeed",
      projectId: String(_id),
      total: 20,
      standalone: 6,
    });
    return { id: String(_id), name: project.name };
  };
  c.clearSeeds = async () => {
    const ids = state.seedFiles.map((id) => new mongoose.Types.ObjectId(id));
    for (const id of ids)
      await db.collection("files").deleteOne({
        _id: id,
        user: new mongoose.Types.ObjectId(state.fileOwners[String(id)]),
      });
    const projects = state.seedProjects.map(
      (id) => new mongoose.Types.ObjectId(id),
    );
    for (const id of projects)
      assert.equal(
        await db.collection("files").countDocuments({ project: id }),
        0,
      );
    for (const id of projects) {
      const row = await db.collection("projects").findOne({ _id: id });
      if (row) {
        assert.ok(state.users.includes(String(row.user)));
        await db.collection("projects").deleteOne({ _id: id, user: row.user });
      }
    }
    event({ type: "controlledCapacityRemoved" });
  };
  c.status = async () => ({
    runId,
    totals: journal.totals(),
    requests: state.requests.length,
    files: await db
      .collection("files")
      .find(
        {
          _id: {
            $in: state.files.map((id) => new mongoose.Types.ObjectId(id)),
          },
        },
        {
          projection: {
            user: 1,
            project: 1,
            revisionId: 1,
            name: 1,
            description: 1,
            mimeType: 1,
            status: 1,
            recoveryRequired: 1,
            sizeBytes: 1,
            createdAt: 1,
          },
        },
      )
      .toArray(),
    projects: await db
      .collection("projects")
      .find({
        _id: {
          $in: state.projects.map((id) => new mongoose.Types.ObjectId(id)),
        },
      })
      .toArray(),
  });
  c.cleanup = async () => {
    await c.stop();
    await c.stopNext();
    if (!state.preservationBefore) {
      await client.close();
      return;
    }
    assert.equal(
      state.requests.length,
      state.events.filter((entry) => entry.type === "providerResult").length,
      "Unsettled provider attempt blocks cleanup",
    );
    assert.equal(
      await db.collection("files").countDocuments({
        _id: {
          $in: state.files.map((id) => new mongoose.Types.ObjectId(id)),
        },
        recoveryRequired: true,
      }),
      0,
      "Unknown-write marker blocks teardown",
    );
    await c.clearSeeds();
    const ids = state.files;
    for (const id of ids) {
      const result = await qdrant.delete("scope", {
        wait: true,
        filter: {
          must: [
            { key: "user_id", match: { value: state.fileOwners[id] } },
            { key: "file_id", match: { value: id } },
          ],
        },
      });
      assert.equal(result.status, "completed");
      assert.equal(
        (
          await qdrant.count("scope", {
            exact: true,
            filter: { must: [{ key: "file_id", match: { value: id } }] },
          })
        ).count,
        0,
      );
    }
    for (const id of state.revisions)
      assert.equal(
        (
          await qdrant.count("scope", {
            exact: true,
            filter: { must: [{ key: "revision_id", match: { value: id } }] },
          })
        ).count,
        0,
      );
    if (state.points.length)
      assert.equal(
        (
          await qdrant.retrieve("scope", {
            ids: state.points,
            with_payload: false,
            with_vector: false,
          })
        ).length,
        0,
      );
    for (const name of ["files", "projects", "sessions", "users"]) {
      const exact = state[name].map((id) => new mongoose.Types.ObjectId(id));
      if (name === "projects")
        for (const id of exact)
          assert.equal(
            await db.collection("files").countDocuments({ project: id }),
            0,
          );
      for (const id of exact) {
        const row = await db.collection(name).findOne({ _id: id });
        if (row) {
          if (name !== "users")
            assert.ok(state.users.includes(String(row.user)));
          await db.collection(name).deleteOne({
            _id: id,
            ...(name === "users" ? {} : { user: row.user }),
          });
        }
      }
      assert.equal(
        await db.collection(name).countDocuments({ _id: { $in: exact } }),
        0,
      );
    }
    state.preservationAfter = await snapshot(db, qdrant, state);
    comparePreservation(state.preservationBefore, state.preservationAfter);
    event({
      type: "cleanupCOMPLETE",
      canonical: 0,
      vectors: 0,
      preservation: "PASS",
    });
    await client.close();
  };
  c.bridge = async () => {
    const operations = {
      finish: () => {
        state.paidAllowed = false;
        save();
        c.finished?.();
        return true;
      },
      resumeNative: async () => {
        await c.start();
        await c.startNext();
        return true;
      },
      configure: async (data) => {
        if (data.live) assert.ok(state.paidAllowed);
        return c.command("configure", data);
      },
      release: () => c.command("release"),
      events: (data) =>
        state.events.filter((entry) => !data?.case || entry.case === data.case),
      status: c.status,
      enablePaid: () => {
        assert.ok(
          approval.limits.generation > 0,
          "Zero-paid supplement forbids paid work",
        );
        assert.ok(
          state.checks.some(
            (check) => check.id === "CONTROLS" && check.status === "PASS",
          ),
        );
        state.paidAllowed = true;
        save();
      },
      record: (data) => {
        assert.match(data.id, /^[A-Z][A-Z0-9-]+$/);
        state.checks.push({ ...data, time: stamp() });
        save();
      },
      semantic: (data) => {
        assert.match(data.id, /^Q(?:0[1-9]|1[0-2])$/);
        assert.ok(
          !state.semantic.some((item) => item.id === data.id),
          "Never replay a semantic case",
        );
        state.semantic.push({ ...data, time: stamp() });
        if (data.status === "FAIL") state.paidAllowed = false;
        save();
      },
      seedCapacity: (data) => c.seedCapacity(data.email),
      clearSeeds: c.clearSeeds,
      restartNative: async () => {
        await c.stop();
        await c.stopNext();
        event({ type: "persistenceReadyForStoreRestart" });
      },
    };
    pipeServer = createServer((socket) => {
      let input = "";
      socket.on("data", async (chunk) => {
        input += chunk;
        if (!input.includes("\n")) return;
        socket.pause();
        try {
          const request = JSON.parse(input.slice(0, input.indexOf("\n")));
          const received = Buffer.from(request.token ?? "");
          assert.ok(
            received.length === token.length &&
              timingSafeEqual(received, Buffer.from(token)),
            "Invalid run secret",
          );
          assert.ok(request.op in operations, "Unsupported campaign operation");
          const value = await operations[request.op](request.data);
          socket.end(JSON.stringify({ value }) + "\n");
        } catch (error) {
          socket.end(JSON.stringify({ error: safeError(error) }) + "\n");
        }
      });
    });
    await new Promise((done, reject) => {
      pipeServer.once("error", reject);
      pipeServer.listen(pipe, done);
    });
    state.observersReady = true;
    event({ type: "bridgeReady" });
  };
  c.closeBridge = async () => {
    if (pipeServer) await new Promise((done) => pipeServer.close(done));
  };
  return c;
};

export const bridgeRequest = async (privatePath, op, data) => {
  const { connect } = await import("node:net");
  const { pipe, token } = JSON.parse(readFileSync(privatePath, "utf8"));
  return new Promise((done, reject) => {
    const socket = connect(pipe);
    let received = "";
    socket.setTimeout(360000, () =>
      socket.destroy(Error("Campaign bridge timeout")),
    );
    socket.on("error", reject);
    socket.on("connect", () =>
      socket.write(JSON.stringify({ token, op, data }) + "\n"),
    );
    socket.on("data", (chunk) => {
      received += chunk;
    });
    socket.on("end", () => {
      try {
        const response = JSON.parse(received);
        if (response.error) reject(Error(response.error));
        else done(response.value);
      } catch (error) {
        reject(error);
      }
    });
  });
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  assert.ok(process.argv.includes("--live"), "Explicit --live required");
  const runId = process.argv
    .find((argument) => argument.startsWith("--run="))
    ?.slice(6);
  const c = await createCampaign(runId, {
    zeroPaid: process.argv.includes("--zero-paid"),
  });
  try {
    await c.connect();
    await c.start();
    await c.startNext();
    await c.bridge();
    console.log("READY A04 " + runId);
    await new Promise((done) => {
      c.finished = done;
    });
  } catch (error) {
    c.event({ type: "campaignFailure", error: c.safeError(error) });
    console.error(c.safeError(error));
    process.exitCode = 1;
  } finally {
    try {
      await c.cleanup();
    } catch (error) {
      c.event({ type: "cleanupBLOCKED", error: c.safeError(error) });
      console.error(c.safeError(error));
      process.exitCode = 1;
    }
    await c.closeBridge();
    console.log("STOP A04 " + runId);
  }
}
