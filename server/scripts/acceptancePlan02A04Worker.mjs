import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { ServerResponse } from "node:http";

import mongoose from "mongoose";

// A04 acceptance-only derivative; the historical A03 worker remains unchanged.
assert.equal(process.env.SCOPE_PLAN02_A04_WORKER, "approved");
assert.ok(
  process.send,
  "Acceptance worker requires the coordinator IPC channel",
);

let serial = 0;
const acknowledgements = new Map();
let control = { live: false, case: "startup" };
let native;
let shuttingDown;
const barrierReleases = [];
const usageReaders = [];
let lastVector = [1, ...Array(767).fill(0)]; // Explicit synthetic vector for zero-paid controls.
const captured = new Map();
let failedReads = 0;
let documentChunks = 0;
const originalFetch = globalThis.fetch;

const hash = (value) => createHash("sha256").update(value).digest("hex");

/**
 * Waits for the coordinator to persist an event before guarded work continues.
 */
const send = (event) =>
  new Promise((resolve, reject) => {
    const id = ++serial;
    acknowledgements.set(id, { resolve, reject });
    process.send({
      serial: id,
      event: { ...event, case: control.case, time: new Date().toISOString() },
    });
  });

/**
 * Holds one configured boundary until the coordinator explicitly releases it.
 */
const barrier = async (boundary) => {
  if (control.barrier !== boundary) {
    return;
  }

  control.barrier = undefined;
  const held = new Promise((resolve) => {
    barrierReleases.push(resolve);
  });
  await send({ type: "barrier", boundary });
  await held;
};

/** Replaces dense vectors with dimensions and a digest in observed requests. */
const redact = (value) => {
  if (Array.isArray(value)) {
    return value.length === 768 &&
      value.every((item) => typeof item === "number")
      ? { dimensions: 768, digest: hash(JSON.stringify(value)) }
      : value.map(redact);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, redact(item)]),
    );
  }

  return value;
};

/** Produces controlled provider SSE, including held or incomplete endings. */
const providerResponse = (text, mode) => {
  const encode = new TextEncoder();

  return new Response(
    new ReadableStream({
      async start(controller) {
        const frame = (value) =>
          controller.enqueue(
            encode.encode(`data: ${JSON.stringify(value)}\n\n`),
          );

        try {
          if (mode === "hold") {
            await barrier("generation");
          }

          frame({
            candidates: [
              { index: 0, content: { role: "model", parts: [{ text }] } },
            ],
          });
          await barrier("generationEnd");

          if (mode !== "incomplete") {
            frame({
              candidates: [
                {
                  index: 0,
                  finishReason: mode === "truncated" ? "MAX_TOKENS" : "STOP",
                  content: { role: "model", parts: [] },
                },
              ],
            });
          }

          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
      cancel() {
        void send({ type: "controlledIteratorCancelled" });
      },
    }),
    { headers: { "Content-Type": "text/event-stream" } },
  );
};

globalThis.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" ? input : (input.url ?? input.href),
  );

  if (url.hostname !== "generativelanguage.googleapis.com") {
    assert.ok(
      ["127.0.0.1", "localhost"].includes(url.hostname),
      "Unapproved acceptance network target",
    );

    return originalFetch(input, options);
  }

  const body = JSON.parse(options?.body ?? "{}");
  const generation = url.pathname.includes(":streamGenerateContent");
  const count = url.pathname.includes(":countTokens");
  const document =
    body.requests?.[0]?.taskType === "RETRIEVAL_DOCUMENT" ||
    body.taskType === "RETRIEVAL_DOCUMENT";
  const kind = generation
    ? "generation"
    : count
      ? url.pathname.includes("gemini-3.8-flash")
        ? "contextCount"
        : control.upload
          ? "documentCount"
          : "queryCount"
      : document
        ? "documentEmbedding"
        : "queryEmbedding";

  if (kind === "contextCount") {
    await barrier("count");
  }

  if (options?.signal) {
    options.signal.addEventListener(
      "abort",
      () => {
        void send({ type: "providerAbortObserved", kind });
      },
      { once: true },
    );
  }

  if (!control.live) {
    await send({
      type: "controlledProvider",
      kind,
      body: generation || kind === "contextCount" ? body : undefined,
    });

    if (kind === "documentEmbedding") {
      control.documentBatches = (control.documentBatches ?? 0) + 1;
    }

    if (
      control.providerFailure ||
      (kind === "documentEmbedding" &&
        control.documentBatches === control.failDocumentBatch)
    ) {
      return new Response(
        JSON.stringify({
          error: {
            code: 400,
            message: "Controlled settled provider failure",
            status: "INVALID_ARGUMENT",
          },
        }),
        { status: 400, headers: { "content-type": "application/json" } },
      );
    }

    if (generation) {
      return providerResponse(
        control.text ?? "[[INSUFFICIENT_EVIDENCE]]",
        control.stream,
      );
    }

    if (count) {
      return Response.json({
        totalTokens:
          kind === "contextCount" && control.counts?.length
            ? control.counts.shift()
            : 100,
      });
    }

    if (kind === "documentEmbedding") {
      await barrier("documentEmbedding");
    }

    const vector = control.vector ?? lastVector;

    assert.equal(
      vector?.length,
      768,
      "Controlled query requires a previously live vector",
    );

    return Response.json({
      embeddings: (body.requests ?? [body]).map(() => ({ values: vector })),
    });
  }
  // Raw credentials/headers never leave this boundary. Reservations precede dispatch.
  if (kind === "documentEmbedding") {
    const chunks = (body.requests ?? [body]).reduce(
      (sum, request) => sum + (request.content?.parts?.length ?? 1),
      0,
    );
    documentChunks += chunks;
    await send({ type: "documentChunks", chunks });
  }

  const textBytes = Buffer.byteLength(JSON.stringify(body));
  const reservedInput = Math.max(2000, textBytes * 2);
  await send({
    type: "dispatch",
    kind,
    operation: url.pathname,
    reservedInput,
    reservedOutput: generation ? 8192 : 0,
    inputDigest: hash(JSON.stringify(body)),
    ...(generation || kind === "contextCount" ? { body } : {}),
  });
  const response = await originalFetch(input, options);
  // Clone consumption is awaited so usage is settled before later reservations.
  usageReaders.push(
    response
      .clone()
      .text()
      .then(async (raw) => {
        const values = generation
          ? raw
              .split("\n")
              .filter((line) => line.startsWith("data: "))
              .map((line) => JSON.parse(line.slice(6)))
          : [JSON.parse(raw)];
        const usage = values
          .filter((value) => value.usageMetadata)
          .at(-1)?.usageMetadata;
        await send({
          type: "providerResult",
          kind,
          status: response.status,
          totalTokens: values[0]?.totalTokens,
          usage,
        });
      })
      .catch(() => send({ type: "providerUsageUnavailable", kind })),
  );

  return response;
};

const { default: File } = await import("../dist/models/file.model.js");
const { default: User } = await import("../dist/models/user.model.js");
const { default: Session } = await import("../dist/models/session.model.js");
const { default: Project } = await import("../dist/models/project.model.js");
const { default: qdrant } = await import("../dist/config/qdrant.config.js");
const { default: embedding } =
  await import("../dist/services/embedding.service.js");
const { default: vectors } = await import("../dist/services/vector.service.js");
const { default: initialize } = await import("../dist/config/init.config.js");
const { default: shutdown } = await import("../dist/config/shutdown.config.js");
const { default: app } = await import("../dist/app.js");

const save = mongoose.Model.prototype.save;

mongoose.Model.prototype.save = async function (...args) {
  if (this.isNew) {
    const name = this.constructor.collection.name;

    if (["files", "users", "sessions", "projects"].includes(name)) {
      await send({
        type: "intent",
        fileOwners:
          name === "files"
            ? { [String(this._id)]: String(this.user) }
            : undefined,
        ids: {
          [name]: [String(this._id)],
          ...(name === "files" ? { revisions: [String(this.revisionId)] } : {}),
        },
      });
    }
  }

  return save.apply(this, args);
};
// Model.create uses $save internally; journal at the actual collection boundary.
for (const method of ["insertOne", "insertMany"]) {
  const original = mongoose.Collection.prototype[method];

  mongoose.Collection.prototype[method] = async function (documents, ...args) {
    const rows = method === "insertOne" ? [documents] : documents;

    if (["files", "users", "sessions", "projects"].includes(this.name)) {
      await send({
        type: "intent",
        fileOwners:
          this.name === "files"
            ? Object.fromEntries(
                rows.map((row) => [String(row._id), String(row.user)]),
              )
            : undefined,
        ids: {
          [this.name]: rows.map((row) => String(row._id)),
          ...(this.name === "files"
            ? { revisions: rows.map((row) => String(row.revisionId)) }
            : {}),
        },
      });
    }

    return original.call(this, documents, ...args);
  };
}

const upsert = qdrant.upsert.bind(qdrant);

qdrant.upsert = async (name, request) => {
  assert.equal(name, "scope");

  await send({
    type: "intent",
    ids: { points: request.points.map((point) => String(point.id)) },
  });

  if (control.upsertFailure === "before") {
    throw Error("Controlled undispatched upsert failure");
  }

  const result = await upsert(name, request);
  await send({
    type: "vectorUpsertSettled",
    points: request.points.map((point) => point.id),
  });

  if (control.upsertFailure === "after") {
    await send({
      type: "controlledSettledUnknownUpsert",
      points: request.points.map((point) => point.id),
    });
    throw Error(
      "Controlled lost upsert acknowledgement after observed settlement",
    );
  }

  await barrier("afterUpsert");

  return result;
};
// Observe the actual canonical driver boundary and journal rotations before writes.
const updateOne = mongoose.Collection.prototype.updateOne;

mongoose.Collection.prototype.updateOne = async function (
  filter,
  update,
  ...args
) {
  if (this.name !== "files") {
    return updateOne.call(this, filter, update, ...args);
  }

  const changes = update.$set ?? {};
  const kind = changes.revisionId
    ? "rotation"
    : changes.status === "processing"
      ? "processing"
      : changes.status === "ready"
        ? "activation"
        : changes.status === "failed"
          ? "failure"
          : changes.recoveryRequired === true
            ? "marker"
            : changes.recoveryRequired === false
              ? "clear"
              : "other";

  if (changes.revisionId) {
    await send({
      type: "intent",
      ids: { revisions: [String(changes.revisionId)] },
    });
  }

  captured.set(kind, { filter, update, args });
  await send({ type: "canonicalDispatch", kind, filter, update });

  if (kind === "activation") {
    await barrier("beforeActivation");
  }

  const fault =
    control.writeFault?.kind === kind ? control.writeFault : undefined;

  if (fault) {
    control.writeFault = undefined;
  }

  if (fault?.mode === "before") {
    failedReads = fault.readFailures ?? 0;
    throw Error("Controlled undispatched canonical failure");
  }

  const result = await updateOne.call(this, filter, update, ...args);
  await send({
    type: "canonicalSettled",
    kind,
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
  });

  if (kind === "activation" && control.activationDelayMs) {
    await new Promise((resolve) =>
      setTimeout(resolve, control.activationDelayMs),
    );
  }

  if (kind === "processing") {
    await barrier("afterProcessing");
  }

  if (kind === "rotation") {
    await barrier("afterRotation");
  }

  if (fault?.mode === "after") {
    failedReads = fault.readFailures ?? 0;
    throw Error(
      "Controlled lost canonical acknowledgement after observed settlement",
    );
  }

  return result;
};

const findOne = mongoose.Collection.prototype.findOne;

mongoose.Collection.prototype.findOne = async function (...args) {
  if (this.name === "files" && failedReads > 0) {
    failedReads--;
    await send({ type: "controlledReadFailure" });
    throw Error("Controlled canonical readback unavailable");
  }

  return findOne.apply(this, args);
};

const deletePoints = qdrant.delete.bind(qdrant);

qdrant.delete = async (name, request) => {
  await send({ type: "vectorDeleteDispatch", request });
  await barrier("beforeDelete");

  if (control.deleteFailure) {
    throw Error("Controlled settled delete rejection");
  }

  const result = await deletePoints(name, request);
  await send({ type: "vectorDeleteSettled", result });

  return result;
};

const countPoints = qdrant.count.bind(qdrant);

qdrant.count = async (name, request) => {
  await send({ type: "vectorCountDispatch", request });

  if (control.countFailure) {
    throw Error("Controlled count unavailable");
  }

  const result = await countPoints(name, request);
  await send({ type: "vectorCountSettled", request, count: result.count });

  if (result.count === 0 && !JSON.stringify(request).includes("revision_id")) {
    await barrier("afterAbsence");
  }

  return result;
};

const query = qdrant.query.bind(qdrant);

qdrant.query = async (name, request) => {
  await send({ type: "vectorQuery", request: redact(request) });
  const result = await query(name, request);
  await send({ type: "vectorResult", points: result.points });

  if (control.invalidHit && result.points.length) {
    result.points[0].payload.revision_id = "000000000000000000000001";
  }

  return result;
};

const retrieve = vectors.retrieve;

vectors.retrieve = async (...args) => {
  const result = await retrieve(...args);
  await send({ type: "retrieved", scope: args[0], chunks: result });
  await barrier("retrieval");

  return control.zeroHits ? [] : result;
};

const embedQuery = embedding.embedQuery;

embedding.embedQuery = async (...args) => {
  const result = await embedQuery(...args);
  lastVector = result;
  await send({ type: "queryVector", dimensions: result.length });
  await barrier("embedding");

  return result;
};

let reads = 0;
const find = File.find.bind(File);

File.find = (...args) => {
  const query = find(...args);
  const execute = query.exec.bind(query);

  query.exec = async (...values) => {
    reads++;

    if (control.readBarrierBefore === reads) {
      await barrier("canonicalRead");
    }

    const result = await execute(...values);
    await send({
      type: "canonicalScopeRead",
      rows: result.map((file) => ({
        id: String(file._id),
        revisionId: String(file.revisionId),
        status: file.status,
        recoveryRequired: file.recoveryRequired,
      })),
    });

    if (control.readBarrierAt === reads) {
      await barrier("canonicalRead");
    }

    return result;
  };

  return query;
};

const write = ServerResponse.prototype.write;

ServerResponse.prototype.write = function (...args) {
  if (this.getHeader("Content-Type") === "text/event-stream") {
    usageReaders.push(send({ type: "nativeSseFrame", frame: String(args[0]) }));
  }
  const result = write.apply(this, args);

  if (
    control.backpressure &&
    !control.pressured &&
    this.getHeader("Content-Type") === "text/event-stream"
  ) {
    control.pressured = true;
    void send({
      type: "controlledNativeBackpressure",
      actualWriteReturn: result,
    });
    setTimeout(() => this.emit("drain"), 25);

    return false;
  }

  return result;
};

process.on("message", async (message) => {
  if (message.ack !== undefined) {
    const item = acknowledgements.get(message.ack);
    acknowledgements.delete(message.ack);

    if (message.error) {
      item?.reject(Error(message.error));
    } else {
      item?.resolve();
    }

    return;
  }

  try {
    let value;

    switch (message.command) {
      case "start":
        await initialize();
        native = app.listen(8080, "127.0.0.1");
        await new Promise((resolve, reject) => {
          native.once("listening", resolve);
          native.once("error", reject);
        });
        value = {
          pid: process.pid,
          port: 8080,
          models: [User, Session, File, Project].map(
            (model) => model.collection.name,
          ),
        };
        break;
      case "replay": {
        const saved = captured.get(message.data.kind);

        assert.ok(saved);

        const result = await updateOne.call(
          File.collection,
          saved.filter,
          saved.update,
          ...saved.args,
        );
        value = {
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
        };
        await send({
          type: "capturedWriteReplay",
          kind: message.data.kind,
          ...value,
        });
        break;
      }
      case "interrupt":
        // Coordinator uses only settled, pre-dispatch barriers. No outstanding remote work.
        process.exit(0);
        break;
      case "reconcile": {
        const { default: reconcile } =
          await import("../dist/services/ingestion/reconcile.js");
        await reconcile();
        break;
      }
      case "configure":
        control = { live: false, ...message.data };
        reads = 0;
        failedReads = 0;
        break;
      case "release":
        for (const release of barrierReleases.splice(0)) {
          release();
        }

        break;
      case "stop":
        for (const release of barrierReleases.splice(0)) {
          release();
        }

        await Promise.allSettled(usageReaders);
        shuttingDown ??= shutdown(native);
        await shuttingDown;
        break;
      default:
        throw Error("Unknown acceptance command");
    }

    process.send({ reply: message.id, value }, () => {
      if (message.command === "stop") {
        process.disconnect();
      }
    });
  } catch (error) {
    process.send({
      reply: message.id,
      error: String(error.message)
        .replace(/mongodb(?:\+srv)?:\/\/\S+/g, "[REDACTED]")
        .slice(0, 500),
    });
  }
});
process.send({ ready: true });
