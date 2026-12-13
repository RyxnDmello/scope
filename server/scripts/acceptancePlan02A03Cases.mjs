import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { request as httpRequest } from "node:http";

import mongoose from "mongoose";

const oid = () => new mongoose.Types.ObjectId();

const id = (value) => new mongoose.Types.ObjectId(value);

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fileKeys = [
  "id",
  "projectId",
  "name",
  "description",
  "status",
  "revisionId",
  "mimeType",
  "sizeBytes",
  "createdAt",
  "updatedAt",
].sort();
const projectKeys = [
  "id",
  "name",
  "description",
  "createdAt",
  "updatedAt",
].sort();

/** Builds an exact owner/file filter, optionally restricted to one revision. */
const pointFilter = (user, file, revision) => ({
  must: [
    { key: "user_id", match: { value: user } },
    { key: "file_id", match: { value: file } },
    ...(revision ? [{ key: "revision_id", match: { value: revision } }] : []),
  ],
});

/**
 * Uses authenticated native loopback HTTP and records complete JSON or SSE
 * responses.
 */
const request = async (path, user, method = "GET", body, headers = {}) => {
  const started = performance.now();
  const response = await fetch(`http://127.0.0.1:8080/api${path}`, {
    method,
    headers: {
      Origin: "http://localhost:3000",
      ...(user ? { Authorization: `Bearer ${user.token}` } : {}),
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    },
    body:
      body instanceof FormData
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body),
    signal: AbortSignal.timeout(150000),
  });
  const headersMs = Math.round(performance.now() - started);
  let text;
  let firstDeltaMs;

  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    text = "";
    const decoder = new TextDecoder();

    for await (const chunk of response.body) {
      text += decoder.decode(chunk, { stream: true });

      if (
        firstDeltaMs === undefined &&
        /event: delta\ndata: [^\n]+\n\n/.test(text)
      ) {
        firstDeltaMs = Math.round(performance.now() - started);
      }
    }

    text += decoder.decode();
  } else {
    text = await response.text();
  }

  return {
    headersMs,
    firstDeltaMs,
    status: response.status,
    headers: Object.fromEntries(response.headers),
    text,
    body:
      text &&
      !response.headers.get("content-type")?.includes("text/event-stream")
        ? JSON.parse(text)
        : undefined,
  };
};

/**
 * Requires complete native SSE framing before interpreting acceptance events.
 */
const decode = (response) => {
  assert.equal(response.status, 200, response.text);
  assert.match(response.headers["content-type"], /^text\/event-stream/);
  assert.equal(response.headers["cache-control"], "no-cache, no-transform");
  assert.ok(response.text.endsWith("\n\n"), "Complete SSE framing");

  return response.text
    .trim()
    .split("\n\n")
    .map((frame) => {
      const lines = frame.split("\n");

      assert.equal(lines.length, 2);

      return { event: lines[0].slice(7), data: JSON.parse(lines[1].slice(6)) };
    });
};

/**
 * Requires terminal success ordering and returns answer text with trusted
 * citations.
 */
const completed = (response) => {
  const events = decode(response);

  assert.equal(events.at(-1).event, "done");
  assert.equal(events.at(-2).event, "citations");
  assert.ok(events.slice(0, -2).every((event) => event.event === "delta"));

  return {
    answer: events
      .filter((event) => event.event === "delta")
      .map((event) => event.data.text)
      .join(""),
    citations: events.at(-2).data.citations,
    status: events.at(-1).data.status,
    events: events.map((event) => event.event),
  };
};

/**
 * Journals a structural fixture identity and revision before its direct
 * canonical insert.
 */
const seedFile = async (c, user, project, fields = {}) => {
  const row = {
    _id: oid(),
    user: id(user.id),
    project: project ? id(project.id) : null,
    revisionId: oid(),
    name: "Controlled structural fixture.txt",
    description: "",
    status: "failed",
    recoveryRequired: false,
    mimeType: "text/plain",
    sizeBytes: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...fields,
  };
  c.ledger.files.push(String(row._id));
  c.ledger.revisions.push(String(row.revisionId));
  await c.save();
  await c.db.collection("files").insertOne(row);

  return { ...row, id: String(row._id), revisionId: String(row.revisionId) };
};

const project = async (c, user, label) => {
  const response = await request("/projects", user, "POST", { name: label });

  assert.equal(response.status, 201, response.text);
  assert.deepEqual(Object.keys(response.body).sort(), projectKeys);

  return response.body;
};

/**
 * Checks native ingestion metadata and indexed provenance for an owned fixture.
 */
const upload = async (c, user, parent, fixture, name = fixture.name) => {
  await c.command("configure", {
    case: `ingest-${name}`,
    live: c.live === true,
    upload: true,
  });
  const form = new FormData();
  form.append(
    "file",
    new Blob([fixture.bytes], { type: fixture.mimeType }),
    name,
  );
  const response = await request(
    parent ? `/projects/${parent.id}/files` : "/files",
    user,
    "POST",
    form,
  );

  assert.equal(response.status, 201, response.text);

  const file = response.body;

  assert.deepEqual(Object.keys(file).sort(), fileKeys);
  assert.equal(file.projectId, parent?.id ?? null);
  assert.equal(file.status, "ready");

  const canonical = await c.db
    .collection("files")
    .findOne({ _id: id(file.id) });

  assert.equal(String(canonical.user), user.id);
  assert.equal(canonical.recoveryRequired, false);
  assert.equal(String(canonical.revisionId), file.revisionId);

  const indexed = await c.qdrant.scroll("scope", {
    filter: pointFilter(user.id, file.id, file.revisionId),
    limit: 100,
    with_payload: true,
    with_vector: true,
  });

  assert.ok(indexed.points.length);

  for (const point of indexed.points) {
    assert.equal(point.vector.length, 768);
    assert.ok(point.vector.every(Number.isFinite));
    assert.equal(point.payload.user_id, user.id);
    assert.equal(point.payload.file_id, file.id);
    assert.equal(point.payload.revision_id, file.revisionId);
    assert.equal(Object.hasOwn(point.payload, "project"), false);

    if (file.mimeType === "text/plain") {
      assert.equal(point.payload.page_start, null);
    } else {
      assert.ok(point.payload.page_start >= 1);
    }
  }

  return { file, points: indexed.points, user, parent };
};

/**
 * Waits a bounded interval for a journaled worker boundary without releasing
 * it.
 */
const waitBarrier = async (c, name, start) => {
  for (let tries = 0; tries < 300; tries++) {
    if (
      c.ledger.events
        .slice(start)
        .some((event) => event.type === "barrier" && event.boundary === name)
    ) {
      return;
    }

    await pause(50);
  }

  throw Error(`Barrier not reached: ${name}`);
};

/** Verifies actual citations independently of source-marker syntax. */
const validateCitations = async (c, result, user) => {
  const sourceIds = new Set();

  for (const citation of result.citations) {
    assert.deepEqual(
      Object.keys(citation).sort(),
      [
        "sourceId",
        "fileId",
        "fileName",
        "revisionId",
        "chunkId",
        "pageStart",
        "pageEnd",
        "excerpt",
      ].sort(),
    );
    assert.ok(!sourceIds.has(citation.sourceId));

    sourceIds.add(citation.sourceId);
    const row = await c.db.collection("files").findOne({
      _id: id(citation.fileId),
      user: id(user.id),
      revisionId: id(citation.revisionId),
    });

    assert.ok(row);

    const points = await c.qdrant.retrieve("scope", {
      ids: [citation.chunkId],
      with_payload: true,
    });

    assert.equal(points.length, 1);
    assert.equal(points[0].payload.text, citation.excerpt);
    assert.equal(points[0].payload.page_start, citation.pageStart);
    assert.equal(points[0].payload.page_end, citation.pageEnd);
    assert.equal(points[0].payload.file_id, citation.fileId);
  }

  const firstUse = [
    ...new Set(
      [...result.answer.matchAll(/\[(S[1-9][0-9]*)\]/g)].map(
        (match) => match[1],
      ),
    ),
  ];

  assert.deepEqual(
    result.citations.map((citation) => citation.sourceId),
    firstUse,
  );
};

const basis = Array.from({ length: 768 }, (_, index) => (index === 0 ? 1 : 0));

const configure = (c, name, fields = {}) =>
  c.command("configure", {
    case: name,
    vector: basis,
    upload: true,
    ...fields,
  });

const multipart = (fixture, fields = {}) => {
  const form = new FormData();
  form.append(
    "file",
    new Blob([fixture.bytes], { type: fixture.mimeType }),
    fixture.name ?? "replacement.bin",
  );

  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }

  return form;
};

const plain = {
  name: "new.txt",
  mimeType: "text/plain",
  bytes: Buffer.from("Scope annual leave entitlement is 30 days.\n"),
};

const replaceRequest = (user, file, fixture = plain) =>
  request(`/files/${file.id}/replace`, user, "PATCH", multipart(fixture));

const canonical = (c, file) =>
  c.db.collection("files").findOne({ _id: id(file.id) });

const filePoints = (c, user, file, revision) =>
  c.qdrant
    .count("scope", {
      filter: pointFilter(user.id, file.id, revision),
      exact: true,
    })
    .then((result) => result.count);

const reset = async (c, overrides) => {
  await c.stop();
  await c.start(overrides);
};

const checked = async (c, name, operation) =>
  assert.ok(await c.check(name, operation), `Required check failed: ${name}`);

/**
 * Journals synthetic emails before registration; worker intents record
 * canonical IDs.
 */
const registerOwners = async (c, labels = ["u1", "u2"]) => {
  const owners = [];

  for (const label of labels) {
    const email = `a03-${c.ledger.runId}-${label}-${c.ledger.users.length}@example.com`;
    c.ledger.emails.push(email);
    await c.save();
    const response = await request("/auth/register", null, "POST", {
      name: `Public synthetic ${label}`,
      email,
      password: "Scope public synthetic passphrase 2026!",
    });

    assert.equal(response.status, 201, response.text);

    owners.push({
      id: response.body.user.id,
      token: response.body.accessToken,
    });
  }

  return owners;
};

/**
 * All direct fixture writes are journaled before dispatch and narrowly owned.
 */
const mutate = async (c, file, changes) => {
  c.ledger.events.push({
    type: "fixtureMutationIntent",
    file: file.id,
    changes,
    time: new Date().toISOString(),
  });

  if (
    changes.revisionId &&
    !c.ledger.revisions.includes(String(changes.revisionId))
  ) {
    c.ledger.revisions.push(String(changes.revisionId));
  }

  await c.save();

  return c.db
    .collection("files")
    .updateOne(
      { _id: id(file.id), user: (await canonical(c, file)).user },
      { $set: changes },
    );
};

/**
 * Journals an exact synthetic point UUID before dispatching its vector write.
 */
const putPoint = async (
  c,
  user,
  file,
  revision,
  text = "Old annual leave entitlement is 25 days.",
  vector = basis,
) => {
  const point = {
    id: randomUUID(),
    vector,
    payload: {
      user_id: user.id,
      file_id: file.id,
      revision_id: revision,
      text,
      chunk_index: 0,
      content_type: "text",
      page_start: null,
      page_end: null,
    },
  };
  c.ledger.points.push(point.id);
  await c.save();

  assert.equal(
    (
      await c.qdrant.upsert("scope", {
        points: [point],
        wait: true,
        ordering: "strong",
      })
    ).status,
    "completed",
  );

  return point;
};

/**
 * Deletes only a ledgered owned fixture after checking any uncertainty is
 * settled.
 */
const dropFixture = async (
  c,
  user,
  file,
  uncertaintyObservedSettled = false,
) => {
  const row = await canonical(c, file);

  if (!row) {
    return;
  }

  assert.equal(String(row.user), user.id);
  assert.ok(c.ledger.files.includes(file.id));

  if (row.recoveryRequired) {
    assert.ok(uncertaintyObservedSettled, "Retain unresolved ownership");

    c.ledger.events.push({
      type: "exactSettledQuarantineTeardown",
      file: file.id,
      revision: String(row.revisionId),
      markerPreserved: true,
    });
    await c.save();
  }

  assert.equal(
    (
      await c.qdrant.delete("scope", {
        filter: pointFilter(user.id, file.id),
        wait: true,
        ordering: "strong",
      })
    ).status,
    "completed",
  );
  assert.equal(await filePoints(c, user, file), 0);

  await c.db.collection("files").deleteOne({
    _id: row._id,
    user: row.user,
    revisionId: row.revisionId,
    recoveryRequired: row.recoveryRequired,
  });
};

/**
 * Checks observed processing, old-content deletion, absence and
 * revision-rotation order.
 */
const ordering = (events, original, updated) => {
  const processing = events.findIndex(
    (event) =>
      event.type === "canonicalSettled" &&
      event.kind === "processing" &&
      event.matchedCount === 1,
  );
  const deletion = events.findIndex(
    (event) => event.type === "vectorDeleteDispatch",
  );
  const absence = events.findIndex(
    (event) =>
      event.type === "vectorCountSettled" &&
      event.count === 0 &&
      !JSON.stringify(event.request).includes("revision_id"),
  );
  const rotation = events.findIndex(
    (event) =>
      event.type === "canonicalSettled" &&
      event.kind === "rotation" &&
      event.matchedCount === 1,
  );
  const provider = events.findIndex((event) =>
    ["dispatch", "controlledProvider"].includes(event.type),
  );
  const upsert = events.findIndex(
    (event) => event.type === "vectorUpsertSettled",
  );
  const activation = events.findIndex(
    (event) =>
      event.type === "canonicalSettled" &&
      event.kind === "activation" &&
      event.matchedCount === 1,
  );

  assert.ok(
    processing >= 0 &&
      processing < deletion &&
      deletion < absence &&
      absence < rotation &&
      rotation < provider &&
      provider < upsert &&
      upsert < activation,
  );

  for (const event of events.filter(
    (item) => item.type === "vectorDeleteDispatch",
  )) {
    assert.ok(event.request.wait);
    assert.equal(event.request.ordering, "strong");
    assert.ok(
      event.request.filter.must.some(
        (condition) =>
          condition.key === "revision_id" &&
          condition.match.value === original.revisionId,
      ),
    );
  }

  assert.notEqual(updated.revisionId, original.revisionId);

  return {
    processing,
    deletion,
    absence,
    rotation,
    provider,
    upsert,
    activation,
  };
};

/**
 * Checks replacement identity preservation, ordered revision turnover and
 * current points.
 */
const replaceSuccess = async (c, user, file, fixture, live = false) => {
  const before = await canonical(c, file);
  const parent =
    before.project &&
    (await c.db.collection("projects").findOne({ _id: before.project }));
  const count = await c.db
    .collection("files")
    .countDocuments({ user: before.user });
  await configure(c, `replace-${fixture.name}`, { live });
  const start = c.ledger.events.length;
  const requestStart = c.ledger.requests.length;
  const response = await replaceRequest(user, file, fixture);

  assert.equal(response.status, 200, response.text);

  const result = response.body;

  assert.deepEqual(Object.keys(result).sort(), fileKeys);

  const after = await canonical(c, file);

  for (const field of [
    "_id",
    "user",
    "project",
    "name",
    "description",
    "createdAt",
  ]) {
    assert.deepEqual(after[field], before[field], field);
  }

  assert.equal(result.status, "ready");
  assert.equal(after.recoveryRequired, false);
  assert.equal(after.mimeType, fixture.mimeType);
  assert.equal(after.sizeBytes, fixture.bytes.length);
  assert.equal(await filePoints(c, user, file, String(before.revisionId)), 0);
  assert.equal(
    await c.db.collection("files").countDocuments({ user: before.user }),
    count,
  );

  if (parent) {
    assert.deepEqual(
      await c.db.collection("projects").findOne({ _id: parent._id }),
      parent,
    );
  }

  const order = ordering(
    [
      ...c.ledger.events.slice(start),
      ...c.ledger.requests.slice(requestStart),
    ].sort((a, b) => a.time.localeCompare(b.time)),
    { revisionId: String(before.revisionId) },
    result,
  );
  const points = await c.qdrant.scroll("scope", {
    filter: pointFilter(user.id, file.id, result.revisionId),
    limit: 100,
    with_payload: true,
    with_vector: true,
  });

  assert.ok(points.points.length);

  for (const point of points.points) {
    assert.equal(point.vector.length, 768);
    assert.equal(
      point.payload.page_start,
      fixture.mimeType === "application/pdf" ? 1 : null,
    );
  }

  return { file: result, points: points.points, user, order };
};

/**
 * Checks invalid multipart, authorization and lifecycle requests before
 * mutation.
 */
const rejectionControls = async (c, owners, parent) => {
  const [user, foreign] = owners;
  const file = await seedFile(c, user, parent, {
    status: "ready",
    name: "Stable canonical.txt",
    description: "Preserved description",
  });
  const before = await canonical(c, file);
  const start = c.ledger.events.length;
  const path = `/files/${file.id}/replace`;

  assert.equal(
    (await request(path, null, "PATCH", multipart(plain))).status,
    401,
  );
  assert.equal(
    (
      await request(path, user, "PATCH", multipart(plain), {
        Origin: "http://invalid.example",
      })
    ).status,
    403,
  );

  const absent = await request(
    `/files/${oid()}/replace`,
    foreign,
    "PATCH",
    multipart(plain),
  );
  const denied = await request(path, foreign, "PATCH", multipart(plain));

  assert.equal(denied.status, 404);
  assert.deepEqual(denied.body, absent.body);
  assert.equal(
    (await request("/files/invalid/replace", user, "PATCH", multipart(plain)))
      .status,
    422,
  );
  assert.equal(
    (await request(path + "?revision=bad", user, "PATCH", multipart(plain)))
      .status,
    422,
  );

  await reset(c);

  for (const field of [
    "name",
    "description",
    "user",
    "projectId",
    "revisionId",
    "status",
  ]) {
    // Each bounded negative group remains within the unchanged attempt budget.
    assert.equal(
      (await request(path, user, "PATCH", multipart(plain, { [field]: "bad" })))
        .status,
      422,
    );
  }

  await reset(c);

  for (const fixture of [
    {
      name: "bad.pdf",
      mimeType: "application/pdf",
      bytes: Buffer.from("not a PDF"),
    },
    { name: "bad.txt", mimeType: "text/plain", bytes: Buffer.from([255, 254]) },
    { name: "bad.png", mimeType: "image/png", bytes: Buffer.from("image") },
    { name: "empty.txt", mimeType: "text/plain", bytes: Buffer.alloc(0) },
    {
      name: "huge.txt",
      mimeType: "text/plain",
      bytes: Buffer.alloc(20 * 1024 * 1024 + 1, 65),
    },
  ]) {
    assert.ok(
      [413, 415, 422].includes(
        (await replaceRequest(user, file, fixture)).status,
      ),
    );
  }

  const multiple = multipart(plain);
  multiple.append(
    "file",
    new Blob([plain.bytes], { type: plain.mimeType }),
    plain.name,
  );

  assert.equal((await request(path, user, "PATCH", multiple)).status, 400);
  assert.deepEqual(await canonical(c, file), before);
  assert.ok(
    !c.ledger.events
      .slice(start)
      .some((event) =>
        [
          "canonicalDispatch",
          "vectorDeleteDispatch",
          "controlledProvider",
          "dispatch",
        ].includes(event.type),
      ),
  );

  for (const [status, recoveryRequired, expected] of [
    ["processing", false, 409],
    ["deleting", false, 409],
    ["failed", true, 503],
  ]) {
    await mutate(c, file, { status, recoveryRequired });

    assert.equal((await replaceRequest(user, file)).status, expected);
  }
  // Synthetic quarantine had no remote dispatch; delete it with marker intact.
  await dropFixture(c, user, file, true);
  const orphan = await seedFile(c, user, null, {
    status: "ready",
    project: oid(),
  });

  assert.equal((await replaceRequest(user, orphan)).status, 404);

  await dropFixture(c, user, orphan);

  return {
    unchangedInvalidReady: true,
    strictMultipartFields: 6,
    malformedMedia: 5,
    foreignMatchesMissing: true,
  };
};

/**
 * Exercises settled failures and lost acknowledgements at replacement
 * boundaries.
 */
const faultControls = async (c, user, parent) => {
  for (const definition of [
    {
      key: "delete-failure",
      control: { deleteFailure: true },
      oldRemains: true,
      rotated: false,
    },
    { key: "count-failure", control: { countFailure: true }, rotated: false },
    { key: "residual", residual: true, rotated: false },
    {
      key: "parse",
      fixture: {
        name: "broken.pdf",
        mimeType: "application/pdf",
        bytes: Buffer.from("%PDF-1.7\ninvalid parser body"),
      },
      rotated: true,
    },
    { key: "embedding", control: { providerFailure: true }, rotated: true },
    ...[
      "processing",
      "rotation",
      "marker",
      "clear",
      "activation",
      "failure",
    ].flatMap((kind) =>
      ["before", "after"].map((mode) => ({
        key: `${kind}-${mode}`,
        control: { writeFault: { kind, mode } },
        rotated:
          !["processing", "rotation"].includes(kind) ||
          (kind === "rotation" && mode === "after"),
        fixture:
          kind === "failure"
            ? {
                name: "broken.pdf",
                mimeType: "application/pdf",
                bytes: Buffer.from("%PDF-1.7\ninvalid parser body"),
              }
            : plain,
        success:
          ["processing", "rotation", "activation"].includes(kind) &&
          mode === "after",
      })),
    ),
    {
      key: "processing-readback-unavailable",
      control: {
        writeFault: { kind: "processing", mode: "after", readFailures: 1 },
      },
      rotated: false,
    },
    {
      key: "rotation-readback-unavailable",
      control: {
        writeFault: { kind: "rotation", mode: "after", readFailures: 1 },
      },
      rotated: true,
    },
    {
      key: "activation-readback-unavailable",
      control: {
        writeFault: { kind: "activation", mode: "after", readFailures: 1 },
      },
      rotated: true,
      readyUnconfirmed: true,
    },
    {
      key: "upsert-unknown-observed-settled",
      control: { upsertFailure: "after" },
      rotated: true,
      quarantine: true,
    },
  ]) {
    await reset(c);
    await checked(c, `A03.02/05 fault ${definition.key}`, async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await putPoint(c, user, file, file.revisionId);

      if (definition.residual) {
        await putPoint(
          c,
          user,
          file,
          String(oid()),
          "Residual other managed revision",
        );
      }

      await configure(c, definition.key, definition.control);
      const start = c.ledger.events.length;
      const response = await replaceRequest(
        user,
        file,
        definition.fixture ?? plain,
      );
      const row = await canonical(c, file);
      const events = c.ledger.events.slice(start);

      if (definition.success) {
        assert.equal(response.status, 200, response.text);
      } else {
        assert.ok(response.status >= 400, response.text);
      }

      assert.equal(
        String(row.revisionId) !== file.revisionId,
        !!definition.rotated || !!definition.success,
      );

      if (definition.success || definition.readyUnconfirmed) {
        assert.equal(row.status, "ready");
      } else if (definition.key !== "processing-before") {
        assert.notEqual(row.status, "ready");
      }

      assert.equal(row.recoveryRequired, !!definition.quarantine);

      if (!definition.rotated && !definition.success) {
        assert.ok(
          !events.some((event) =>
            ["controlledProvider", "dispatch", "vectorUpsertSettled"].includes(
              event.type,
            ),
          ),
        );
      }

      if (definition.oldRemains) {
        assert.equal(await filePoints(c, user, file, file.revisionId), 1);
      } else if (
        definition.key !== "processing-before" &&
        definition.key !== "processing-readback-unavailable"
      ) {
        assert.equal(await filePoints(c, user, file, file.revisionId), 0);
      }

      if (definition.quarantine) {
        assert.equal((await replaceRequest(user, file)).status, 503);
        assert.equal(
          (await request(`/files/${file.id}`, user, "DELETE")).status,
          503,
        );

        await assert.rejects(c.command("reconcile"), /Uncertain/);

        assert.equal((await canonical(c, file)).recoveryRequired, true);
      }

      const evidence = {
        response: response.status,
        status: row.status,
        revisionId: String(row.revisionId),
        recoveryRequired: row.recoveryRequired,
        controlled: true,
      };
      await dropFixture(c, user, file, definition.quarantine);

      return evidence;
    });
  }
};

/**
 * Replays captured lifecycle writes to verify timestamp fences reject stale
 * mutations.
 */
const fenceControls = async (c, user, parent) => {
  for (const kind of [
    "marker",
    "clear",
    "activation",
    "failure",
    "processing",
    "rotation",
  ]) {
    await reset(c);
    await checked(
      c,
      `A03.05 observed timestamp fences delayed ${kind} driver write`,
      async () => {
        const file = await seedFile(c, user, parent, { status: "ready" });
        await configure(c, `capture-${kind}`);
        const fixture =
          kind === "failure"
            ? {
                name: "broken.pdf",
                mimeType: "application/pdf",
                bytes: Buffer.from("%PDF-1.7\ninvalid parser body"),
              }
            : plain;
        await replaceRequest(user, file, fixture);
        const dispatch = c.ledger.events
          .filter(
            (event) =>
              event.type === "canonicalDispatch" && event.kind === kind,
          )
          .at(-1);

        assert.ok(dispatch);

        const filter = dispatch.filter;
        await mutate(c, file, {
          revisionId: id(filter.revisionId),
          status: filter.status,
          recoveryRequired: filter.recoveryRequired,
          updatedAt: new Date(
            new Date((await canonical(c, file)).updatedAt).getTime() + 1000,
          ),
        });
        const before = await canonical(c, file);

        assert.deepEqual(await c.command("replay", { kind }), {
          matchedCount: 0,
          modifiedCount: 0,
        });
        assert.deepEqual(await canonical(c, file), before);

        await dropFixture(c, user, file, before.recoveryRequired);

        return { actualMongoReplayMatched: 0, laterCycleUnchanged: true };
      },
    );
  }
};

/**
 * Checks native interruption recovery while preserving uncertain-write
 * quarantine.
 */
const recoveryControls = async (c, user, parent) => {
  for (const boundary of [
    "afterProcessing",
    "afterRotation",
    "beforeActivation",
  ]) {
    await reset(c);
    await checked(
      c,
      `A03.06 actual native interruption ${boundary}`,
      async () => {
        const file = await seedFile(c, user, parent, { status: "ready" });
        await putPoint(c, user, file, file.revisionId);
        await configure(c, boundary, { barrier: boundary });
        const start = c.ledger.events.length;
        const pending = replaceRequest(user, file).catch(() => ({ status: 0 }));
        await waitBarrier(c, boundary, start);
        const interrupted = await canonical(c, file);

        assert.equal(interrupted.status, "processing");
        assert.equal(interrupted.recoveryRequired, false);
        assert.equal(
          String(interrupted.revisionId) === file.revisionId,
          boundary === "afterProcessing",
        );

        await c.interrupt();
        await pending;
        await c.start();
        const recovered = await canonical(c, file);

        assert.equal(recovered.status, "failed");
        assert.equal(
          String(recovered.revisionId),
          String(interrupted.revisionId),
        );
        assert.equal(await filePoints(c, user, file), 0);

        const retried = await replaceSuccess(c, user, file, plain);

        assert.notEqual(
          retried.file.revisionId,
          String(interrupted.revisionId),
        );

        await reset(c);

        assert.equal((await canonical(c, file)).status, "ready");
        assert.equal(
          (await request(`/files/${file.id}`, user, "DELETE")).status,
          204,
        );
        assert.equal(await filePoints(c, user, file), 0);

        return {
          interruptedRevision: String(interrupted.revisionId),
          retriedRevision: retried.file.revisionId,
          restartReady: true,
        };
      },
    );
  }

  await reset(c);
  await checked(
    c,
    "A03.06 global 100/101 mixed-member startup recovery bound",
    async () => {
      const files = [];

      for (let index = 0; index < 101; index++) {
        files.push(
          await seedFile(c, user, index % 2 ? parent : null, {
            status: "processing",
          }),
        );
      }

      await assert.rejects(c.command("reconcile"), /operator review/);

      assert.equal(
        await c.db.collection("files").countDocuments({
          _id: { $in: files.map((file) => id(file.id)) },
          status: "processing",
        }),
        101,
      );

      await dropFixture(c, user, files.pop());
      await c.command("reconcile");

      assert.equal(
        await c.db.collection("files").countDocuments({
          _id: { $in: files.map((file) => id(file.id)) },
          status: "failed",
        }),
        100,
      );

      for (const file of files) {
        await dropFixture(c, user, file);
      }

      return { global101RejectedUnchanged: true, global100Recovered: true };
    },
  );
};

/**
 * Checks shared mutation locks and project capacity during concurrent
 * replacement.
 */
const concurrencyControls = async (c, owners, parent) => {
  const [user, other] = owners;
  await reset(c);
  await checked(
    c,
    "A03.07 native mutation lock, shared ingestion slots, disconnect completion and 20-state capacity",
    async () => {
      const files = [];

      for (let index = 0; index < 20; index++) {
        files.push(
          await seedFile(c, user, parent, {
            status: ["ready", "failed", "deleting", "processing"][index % 4],
          }),
        );
      }

      const file = files[0];
      const parentBefore = await c.db
        .collection("projects")
        .findOne({ _id: id(parent.id) });
      await configure(c, "held-replacement", { barrier: "afterProcessing" });
      const start = c.ledger.events.length;
      const held = replaceRequest(user, file);
      await waitBarrier(c, "afterProcessing", start);

      for (const method of ["PATCH", "DELETE"]) {
        const result = await request(
          `/files/${file.id}`,
          user,
          method,
          method === "PATCH" ? { name: "Competing" } : undefined,
        );

        assert.equal(result.status, 409);
        assert.equal(result.body.code, "FILE_BUSY");
      }

      assert.equal((await replaceRequest(user, file)).status, 409);
      assert.equal(
        (await request(`/projects/${parent.id}`, user, "DELETE")).status,
        409,
      );
      assert.equal(
        (
          await request(`/files/${file.id}/ask`, user, "POST", {
            question: "leave",
          })
        ).status,
        409,
      );

      const sameOwner = await request("/files", user, "POST", multipart(plain));

      assert.equal(sameOwner.status, 429);
      // A second owner takes the remaining global slot, using one more settled barrier.
      const otherFile = await seedFile(c, other, null, { status: "ready" });
      await configure(c, "second-slot", { barrier: "afterProcessing" });
      const start2 = c.ledger.events.length;
      const held2 = replaceRequest(other, otherFile);
      await waitBarrier(c, "afterProcessing", start2);
      const denied = await request(
        `/projects/${parent.id}/files`,
        user,
        "POST",
        multipart(plain),
      );

      assert.equal(denied.status, 429);

      await c.command("release");

      assert.equal((await held).status, 200);
      assert.equal((await held2).status, 200);
      assert.equal(
        await c.db
          .collection("files")
          .countDocuments({ project: id(parent.id) }),
        20,
      );
      assert.deepEqual(
        await c.db.collection("projects").findOne({ _id: id(parent.id) }),
        parentBefore,
      );
      assert.equal(
        (
          await request(
            `/projects/${parent.id}/files`,
            user,
            "POST",
            multipart(plain),
          )
        ).status,
        409,
      );
      assert.equal(
        (await request(`/files/${otherFile.id}`, other, "DELETE")).status,
        204,
      );

      for (const owned of files) {
        await dropFixture(c, user, owned);
      }

      return {
        atCapacity: 20,
        replacementExtraCanonicalRows: 0,
        parentUnchanged: true,
        slotsHeldThroughCompletion: true,
      };
    },
  );
};

/**
 * Native R1 snapshots are invalidated at the real pipeline recheck boundaries.
 */
const askRaceControls = async (c, user, parent) => {
  for (const boundary of [
    "embedding",
    "retrieval",
    "count",
    "generation",
    "generationEnd",
  ]) {
    await reset(c);
    await checked(
      c,
      `A03.07 Q16 captured R1 invalidation at ${boundary}`,
      async () => {
        const file = await seedFile(c, user, parent, { status: "ready" });
        await putPoint(c, user, file, file.revisionId);
        await configure(c, boundary, {
          upload: false,
          barrier: boundary,
          stream: boundary === "generation" ? "hold" : undefined,
          text: "The allowance is 25 days [S1].",
        });
        const start = c.ledger.events.length;
        const pending = request(`/files/${file.id}/ask`, user, "POST", {
          question: "How many annual leave days?",
        });
        await waitBarrier(c, boundary, start);
        await replaceSuccess(c, user, file, plain);
        await c.command("release");
        const response = await pending;

        if (response.status === 200) {
          assert.ok(!decode(response).some((event) => event.event === "done"));
        } else {
          assert.ok(response.status >= 400);
        }

        const scope = c.ledger.events
          .slice(start)
          .find((event) => event.type === "retrieved")?.scope;
        const reads = c.ledger.events
          .slice(start)
          .filter((event) => event.type === "canonicalScopeRead");

        assert.ok(
          reads.some((event) =>
            event.rows.some(
              (row) =>
                row.id === file.id &&
                row.revisionId === file.revisionId &&
                row.status === "ready",
            ),
          ),
        );

        if (boundary === "embedding") {
          assert.ok(
            !c.ledger.events
              .slice(start)
              .some((event) => event.type === "vectorQuery"),
          );
        } else {
          assert.ok(JSON.stringify(scope).includes(file.revisionId));
        }

        await dropFixture(c, user, file);

        return {
          boundary,
          response: response.status,
          staleDone: false,
          capturedScope: scope,
        };
      },
    );
  }

  await reset(c);
  await checked(
    c,
    "A03.07 Q16 sibling-only snapshot stays fixed after M becomes ready",
    async () => {
      const unavailable = await seedFile(c, user, parent, { status: "failed" });
      const sibling = await seedFile(c, user, parent, { status: "ready" });
      await putPoint(
        c,
        user,
        sibling,
        sibling.revisionId,
        "Unused leave expires on March 31.",
      );
      await configure(c, "sibling-fixed", {
        upload: false,
        barrier: "retrieval",
        text: "Unused leave expires on March 31 [S1].",
      });
      const start = c.ledger.events.length;
      const pending = request(`/projects/${parent.id}/ask`, user, "POST", {
        question: "When does unused leave expire?",
      });
      await waitBarrier(c, "retrieval", start);
      await replaceSuccess(c, user, unavailable, plain);
      await configure(c, "sibling-finish", {
        upload: false,
        text: "Unused leave expires on March 31 [S1].",
      });
      await c.command("release");
      const result = completed(await pending);

      assert.ok(
        result.citations.every((citation) => citation.fileId === sibling.id),
      );

      const event = c.ledger.events
        .slice(start)
        .find((item) => item.type === "retrieved");

      assert.ok(!JSON.stringify(event.scope).includes(unavailable.id));

      await dropFixture(c, user, unavailable);
      await dropFixture(c, user, sibling);

      return {
        status: result.status,
        snapshot: event.scope,
        citations: result.citations,
      };
    },
  );
};

/**
 * Checks upload admission, client disconnects and server-owned deadlines.
 */
const transportControls = async (c, user, parent) => {
  await reset(c, { INGESTION_TIMEOUT_MS: "50" });
  await checked(
    c,
    "A03.05 native deadline retains R1 and awaits settled cleanup",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await putPoint(c, user, file, file.revisionId);
      await configure(c, "deadline", { barrier: "beforeDelete" });
      const start = c.ledger.events.length;
      const pending = replaceRequest(user, file);
      await waitBarrier(c, "beforeDelete", start);
      await pause(100);
      await c.command("release");
      const response = await pending;

      assert.ok(response.status >= 400);

      const row = await canonical(c, file);

      assert.equal(String(row.revisionId), file.revisionId);
      assert.equal(row.status, "failed");
      assert.ok(
        !c.ledger.events
          .slice(start)
          .some((event) => event.type === "vectorUpsertSettled"),
      );

      await dropFixture(c, user, file);

      return { status: response.status, retainedRevision: file.revisionId };
    },
  );
  await reset(c);
  await checked(
    c,
    "A03.05 incomplete upload disconnect unchanged and complete-body disconnect finishes server-owned ingestion",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      const before = await canonical(c, file);
      const raw = httpRequest({
        hostname: "127.0.0.1",
        port: 8080,
        method: "PATCH",
        path: `/api/files/${file.id}/replace`,
        headers: {
          Origin: "http://localhost:3000",
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "multipart/form-data; boundary=a03",
          "Content-Length": "10000",
        },
      });
      raw.on("error", () => {});
      raw.write(
        '--a03\r\nContent-Disposition: form-data; name="file"; filename="partial.txt"\r\nContent-Type: text/plain\r\n\r\npartial',
      );
      await pause(100);
      raw.destroy();
      await pause(100);

      assert.deepEqual(await canonical(c, file), before);

      await configure(c, "body-disconnect", { barrier: "afterRotation" });
      const start = c.ledger.events.length;
      const abort = new AbortController();
      const pending = fetch(
        `http://127.0.0.1:8080/api/files/${file.id}/replace`,
        {
          method: "PATCH",
          headers: {
            Origin: "http://localhost:3000",
            Authorization: `Bearer ${user.token}`,
          },
          body: multipart(plain),
          signal: abort.signal,
        },
      ).catch(() => undefined);
      await waitBarrier(c, "afterRotation", start);
      abort.abort();
      await pending;

      assert.equal(
        (await request(`/files/${file.id}`, user, "DELETE")).status,
        409,
      );

      await c.command("release");

      for (
        let attempt = 0;
        attempt < 100 && (await canonical(c, file)).status === "processing";
        attempt++
      ) {
        await pause(50);
      }

      assert.equal((await canonical(c, file)).status, "ready");
      assert.equal(
        (await request(`/files/${file.id}`, user, "DELETE")).status,
        204,
      );

      return {
        incompleteBodyUnchanged: true,
        completeBodyFinishesAfterDisconnect: true,
      };
    },
  );
};

/** Checks partial batches, late activation, invalid hits and shared rate limits. */
const additionalControls = async (c, user, parent) => {
  await reset(c);
  await checked(
    c,
    "A03.05 settled partial-batch failure compensates every R2 point",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await putPoint(c, user, file, file.revisionId);
      await configure(c, "partial-batches", { failDocumentBatch: 2 });
      const start = c.ledger.events.length;
      const bytes = Buffer.from(
        Array.from(
          { length: 40 },
          (_, index) => `Public block ${index}: ` + "evidence ".repeat(200),
        ).join("\n\n"),
      );
      const response = await replaceRequest(user, file, {
        name: "multi-batch.txt",
        mimeType: "text/plain",
        bytes,
      });

      assert.ok(response.status >= 400);
      assert.equal((await canonical(c, file)).status, "failed");
      assert.equal((await canonical(c, file)).recoveryRequired, false);

      const writes = c.ledger.events
        .slice(start)
        .filter((event) => event.type === "vectorUpsertSettled");

      assert.equal(writes.length, 1);
      assert.equal(writes[0].points.length, 16);
      assert.equal(await filePoints(c, user, file), 0);

      await dropFixture(c, user, file);

      return {
        positivelyCompletedFirstBatch: 16,
        secondBatchSettledFailure: true,
        compensatedAllR2: true,
      };
    },
  );
  await reset(c, { INGESTION_TIMEOUT_MS: "1000" });
  await checked(
    c,
    "A03.05 confirmed ready activation remains success after deadline",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await configure(c, "late-ready", { activationDelayMs: 1100 });
      const response = await replaceRequest(user, file);

      assert.equal(response.status, 200, response.text);
      assert.equal((await canonical(c, file)).status, "ready");
      assert.equal(await filePoints(c, user, file), 1);

      await dropFixture(c, user, file);

      return {
        response: 200,
        delayedAfterActualActivationMs: 1100,
        deadlineMs: 1000,
      };
    },
  );
  await reset(c);
  await checked(
    c,
    "A03.04 native invalid returned revision fails before context or generation",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await putPoint(c, user, file, file.revisionId);
      await configure(c, "wrong-returned-hit", {
        invalidHit: true,
        upload: false,
      });
      const start = c.ledger.events.length;
      const response = await request(`/files/${file.id}/ask`, user, "POST", {
        question: "How many annual leave days?",
      });

      assert.equal(response.status, 503);
      assert.ok(
        !c.ledger.events
          .slice(start)
          .some(
            (event) =>
              event.type === "controlledProvider" &&
              ["generation", "contextCount"].includes(event.kind),
          ),
      );

      await dropFixture(c, user, file);

      return { response: 503, evidenceDispatches: 0 };
    },
  );
  await reset(c);
  await checked(
    c,
    "A03.07 ten upload attempts shared across replacement root and member routes",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      const before = await canonical(c, file);
      const start = c.ledger.events.length;

      for (let attempt = 0; attempt < 10; attempt++) {
        assert.equal(
          (
            await request(
              `/files/${file.id}/replace`,
              user,
              "PATCH",
              multipart(plain, { status: "bad" }),
            )
          ).status,
          422,
        );
      }

      assert.equal((await replaceRequest(user, file)).status, 429);
      assert.equal(
        (await request("/files", user, "POST", multipart(plain))).status,
        429,
      );
      assert.equal(
        (
          await request(
            `/projects/${parent.id}/files`,
            user,
            "POST",
            multipart(plain),
          )
        ).status,
        429,
      );
      assert.deepEqual(await canonical(c, file), before);
      assert.ok(
        !c.ledger.events
          .slice(start)
          .some((event) =>
            [
              "canonicalDispatch",
              "controlledProvider",
              "dispatch",
              "vectorDeleteDispatch",
            ].includes(event.type),
          ),
      );

      await dropFixture(c, user, file);

      return {
        allowedAttempts: 10,
        eleventhReplacementRootMember: 429,
        unchanged: true,
      };
    },
  );
};

/**
 * Checks global upload admission across owners while replacements retain their
 * slots.
 */
const globalSlots = async (c, owners, parent) => {
  await reset(c);
  await checked(
    c,
    "A03.07 two global ingestion slots reject an otherwise idle third owner",
    async () => {
      const third = (await registerOwners(c, ["u3"]))[0];
      const thirdParent = await project(
        c,
        third,
        "Third-owner shared slot control",
      );
      const files = [];

      for (const owner of [...owners, third]) {
        files.push(
          await seedFile(c, owner, owner === owners[0] ? parent : null, {
            status: "ready",
          }),
        );
      }

      const held = [];

      for (let index = 0; index < 2; index++) {
        await configure(c, `global-slot-${index}`, {
          barrier: "afterProcessing",
        });
        const start = c.ledger.events.length;
        held.push(replaceRequest(owners[index], files[index]));
        await waitBarrier(c, "afterProcessing", start);
      }

      assert.equal((await replaceRequest(third, files[2])).status, 429);
      assert.equal(
        (await request("/files", third, "POST", multipart(plain))).status,
        429,
      );
      assert.equal(
        (
          await request(
            `/projects/${thirdParent.id}/files`,
            third,
            "POST",
            multipart(plain),
          )
        ).status,
        429,
      );

      await c.command("release");

      for (const result of await Promise.all(held)) {
        assert.equal(result.status, 200);
      }

      await configure(c, "global-slots-released");

      assert.equal((await replaceRequest(third, files[2])).status, 200);

      for (let index = 0; index < files.length; index++) {
        await dropFixture(c, [...owners, third][index], files[index]);
      }

      return {
        occupiedGlobalSlots: 2,
        idleThirdOwnerRejectedAcrossThreeRoutes: true,
        releasedAfterSettlement: true,
      };
    },
  );
};

/**
 * Checks mixed-membership startup bounds and rejects unresolved write
 * uncertainty.
 */
const startupBounds = async (c, user, parent) => {
  await reset(c);
  await checked(
    c,
    "A03.06 native bootstrap refuses 101 and recovers 100 mixed-membership rows",
    async () => {
      const files = [];

      for (let index = 0; index < 101; index++) {
        files.push(
          await seedFile(c, user, index % 2 ? parent : null, {
            status: "processing",
          }),
        );
      }

      await c.stop();
      await assert.rejects(c.start(), /operator review/);

      assert.equal(
        await c.db.collection("files").countDocuments({
          _id: { $in: files.map((file) => id(file.id)) },
          status: "processing",
        }),
        101,
      );

      await c.stop();
      await dropFixture(c, user, files.pop());
      await c.start();

      assert.equal((await request("/health")).status, 200);
      assert.equal(
        await c.db.collection("files").countDocuments({
          _id: { $in: files.map((file) => id(file.id)) },
          status: "failed",
        }),
        100,
      );

      for (const file of files) {
        await dropFixture(c, user, file);
      }

      return {
        rejected101BeforeListener: true,
        recovered100BeforeHealthyListener: true,
      };
    },
  );
  await reset(c);
  await checked(
    c,
    "A03.06 native restart refuses observed-settled lost-upsert acknowledgement quarantine",
    async () => {
      const file = await seedFile(c, user, parent, { status: "ready" });
      await configure(c, "startup-quarantine", { upsertFailure: "after" });

      assert.equal((await replaceRequest(user, file)).status, 503);
      assert.equal((await canonical(c, file)).recoveryRequired, true);
      assert.equal(await filePoints(c, user, file), 1);

      await c.stop();
      await assert.rejects(c.start(), /Uncertain ingestion/);

      assert.equal((await canonical(c, file)).recoveryRequired, true);
      assert.equal(await filePoints(c, user, file), 1);

      await c.stop();
      await dropFixture(c, user, file, true);
      await c.start();

      assert.equal((await request("/health")).status, 200);

      return {
        quarantineSurvivedRestart: true,
        startupRefused: true,
        pointRetainedUntilExactSettledTeardown: true,
      };
    },
  );
};

/**
 * Runs selected zero-paid control groups and qualifies only their latest
 * passing results.
 */
export const controls = async (c, name = "all") => {
  await c.start();
  const owners = await registerOwners(c);
  const parent = await project(c, owners[0], "A03 controlled fixture project");
  const groups = {
    negatives: () => rejectionControls(c, owners, parent),
    faults: () => faultControls(c, owners[0], parent),
    fences: () => fenceControls(c, owners[0], parent),
    recovery: () => recoveryControls(c, owners[0], parent),
    concurrency: () => concurrencyControls(c, owners, parent),
    ask: () => askRaceControls(c, owners[0], parent),
    transport: () => transportControls(c, owners[0], parent),
    additional: () => additionalControls(c, owners[0], parent),
    global: () => globalSlots(c, owners, parent),
    startup: () => startupBounds(c, owners[0], parent),
  };
  const selected = name === "all" ? Object.keys(groups) : name.split(",");

  assert.ok(
    selected.every((key) => groups[key]),
    "Unknown named controlled group",
  );

  for (const [key, operation] of Object.entries(groups)) {
    if (selected.includes(key)) {
      await checked(c, `A03 controlled group ${key}`, operation);
    }
  }

  if (
    Object.keys(groups).every(
      (key) =>
        c.ledger.checks
          .filter((item) => item.name === "A03 controlled group " + key)
          .at(-1)?.status === "PASS",
    )
  ) {
    c.ledger.controlledQualified = true;
    await c.save();
  }

  await c.stop();
};

/**
 * Requires qualified controls before dispatching the frozen paid semantic
 * campaign.
 */
export const run = async (c) => {
  if (!c.ledger.controlledQualified) {
    await controls(c);
  }

  await paid(c);
};

/**
 * Resume only unexecuted cases after retained-state verification; never
 * repurchase.
 */
export const continuePaid = (c) => paid(c, true);

/**
 * Runs the frozen semantic campaign; controls mode never enters paid dispatch.
 */
const paid = async (c, resume = false) => {
  assert.equal(c.phase, resume ? "continue" : "run");

  const { register } = await import("tsx/esm/api");
  register();
  const {
    replacementDocuments,
    replacementBytes,
    replacementCases,
    replacementDatasetVersion,
  } = await import("../tests/fixtures/replacementDataset.ts");
  const { projectDocuments, projectDocumentBytes, projectQuestions } =
    await import("../tests/fixtures/projectDataset.ts");
  const { qualificationFixtures } =
    await import("../tests/fixtures/extraction.ts");
  await c.start();
  c.live = true;
  const docs = {};
  let user;
  let foreign;
  let parent;
  let regressionParent;
  let outsideParent;

  if (resume) {
    const originals = Object.fromEntries(
      ["S1", "M1", "B"].map((key) => [
        key,
        c.ledger.checks.find(
          (item) =>
            item.name === `A03.01/03 live ingestion ${key}` &&
            item.status === "PASS",
        ).evidence.file,
      ]),
    );
    const rowS = await canonical(c, originals.S1);
    const ownerRows = await c.db
      .collection("users")
      .find({ _id: { $in: c.ledger.users.map(id) } })
      .toArray();

    assert.equal(ownerRows.length, 2);

    const owners = [];

    for (const row of ownerRows) {
      const response = await request("/auth/login", null, "POST", {
        email: row.email,
        password: "Scope public synthetic passphrase 2026!",
      });

      assert.equal(response.status, 200, response.text);

      owners.push({ id: String(row._id), token: response.body.accessToken });
    }

    user = owners.find((owner) => owner.id === String(rowS.user));
    foreign = owners.find((owner) => owner.id !== user.id);
    const parents = await c.db
      .collection("projects")
      .find({ _id: { $in: c.ledger.projects.map(id) } })
      .toArray();

    const parentDto = (name) => {
      const row = parents.find((row) => row.name === name);

      assert.ok(row);

      return { ...row, id: String(row._id) };
    };

    parent = parentDto("A03 frozen replacement corpus");
    regressionParent = parentDto("Unchanged project regression corpus");
    outsideParent = parentDto("Outside regression scope");

    for (const [key, file] of Object.entries(originals)) {
      const points = await c.qdrant.scroll("scope", {
        filter: pointFilter(user.id, file.id, file.revisionId),
        limit: 100,
        with_payload: true,
        with_vector: true,
      });
      docs[key] = { file, points: points.points, user };
    }

    await checked(
      c,
      "A03.01/02/03 retained live S1->S2 ordering verified without replay",
      async () => {
        assert.equal(String(rowS.user), user.id);
        assert.equal(rowS.project, null);
        assert.equal(rowS.status, "ready");
        assert.equal(rowS.recoveryRequired, false);
        assert.equal(rowS.mimeType, "application/pdf");
        assert.equal(rowS.sizeBytes, 618);

        for (const key of ["name", "description"]) {
          assert.equal(rowS[key], originals.S1[key]);
        }

        assert.equal(rowS.createdAt.toISOString(), originals.S1.createdAt);

        const response = await request(`/files/${originals.S1.id}`, user);

        assert.equal(response.status, 200);

        const events = [
          ...c.ledger.events.filter((item) => item.case === "replace-S2.pdf"),
          ...c.ledger.requests.filter((item) => item.case === "replace-S2.pdf"),
        ].sort((a, b) => a.time.localeCompare(b.time));
        const order = ordering(events, originals.S1, response.body);

        assert.equal(
          await filePoints(c, user, originals.S1, originals.S1.revisionId),
          0,
        );

        const points = await c.qdrant.scroll("scope", {
          filter: pointFilter(
            user.id,
            originals.S1.id,
            response.body.revisionId,
          ),
          limit: 100,
          with_payload: true,
          with_vector: true,
        });

        assert.equal(points.points.length, 1);
        assert.equal(points.points[0].payload.page_start, 1);

        docs.S2 = { file: response.body, points: points.points, user, order };

        return {
          before: originals.S1,
          after: response.body,
          order,
          paidRepeats: 0,
          points: points.points.map((point) => point.id),
        };
      },
    );
  } else {
    [user, foreign] = await registerOwners(c);
    parent = await project(c, user, "A03 frozen replacement corpus");
    regressionParent = await project(
      c,
      foreign,
      "Unchanged project regression corpus",
    );
    outsideParent = await project(c, foreign, "Outside regression scope");
    c.ledger.dataset = {
      version: replacementDatasetVersion,
      fixtureHashes: {},
    };
  }

  const { createHash } = await import("node:crypto");
  const fixtures = Object.fromEntries(
    replacementDocuments.map((definition) => {
      const bytes = replacementBytes(definition);
      const hash = createHash("sha256").update(bytes).digest("hex");

      if (resume) {
        assert.equal(c.ledger.dataset.fixtureHashes[definition.key], hash);
      } else {
        c.ledger.dataset.fixtureHashes[definition.key] = hash;
      }

      return [
        definition.key,
        {
          name: `${definition.key}.${definition.mimeType === "application/pdf" ? "pdf" : "txt"}`,
          mimeType: definition.mimeType,
          bytes,
        },
      ];
    }),
  );
  await c.save();

  for (const key of ["S1", "M1", "B"]) {
    if (resume) {
      continue;
    }

    await checked(c, `A03.01/03 live ingestion ${key}`, async () => {
      docs[key] = await upload(
        c,
        user,
        key === "S1" ? null : parent,
        fixtures[key],
      );

      return { file: docs[key].file, chunks: docs[key].points.length };
    });
  }

  const ask = async (caseId, selector, owner, question, support, verify) => {
    assert.ok(
      !c.ledger.semantic.some((item) => item.status === "FAIL"),
      "No further paid cases after failure",
    );

    const passed = await c.check(`A03 semantic ${caseId}`, async () => {
      await configure(c, caseId, { live: true, upload: false });
      const start = c.ledger.events.length;
      const began = performance.now();
      const response = await request(selector, owner, "POST", { question });
      const evidence = {
        caseId,
        question,
        selector,
        expectedSupport: support,
        responseStatus: response.status,
        rawSse: response.text,
        latencyMs: Math.round(performance.now() - began),
        firstDeltaMs: response.firstDeltaMs,
        headersMs: response.headersMs,
        status: "FAIL",
      };
      c.ledger.semantic.push(evidence);
      await c.save();
      const result = completed(response);
      Object.assign(evidence, result);
      const events = c.ledger.events.slice(start);
      const retrieved = events.find((event) => event.type === "retrieved");
      evidence.scope = retrieved?.scope;
      evidence.hits = retrieved?.chunks;
      const generation = c.ledger.requests.findLast(
        (item) => item.case === caseId && item.kind === "generation",
      );

      assert.ok(
        generation,
        "Expected a single paid generation for this frozen case",
      );

      const input = JSON.parse(
        generation.body.contents
          .flatMap((content) => content.parts)
          .map((part) => part.text ?? "")
          .join(""),
      );

      assert.equal(input.question, question);

      evidence.selectedSourceMap = input.sources.map((source) => {
        const chunk = retrieved.chunks.find(
          (hit) =>
            hit.file.name === source.fileName &&
            hit.text === source.text &&
            hit.pageStart === source.pageStart &&
            hit.pageEnd === source.pageEnd,
        );

        assert.ok(
          chunk,
          "Selected context must map to an actual authorized hit",
        );

        return {
          sourceId: source.sourceId,
          fileId: chunk.file.id,
          revisionId: chunk.file.revisionId,
          chunkId: chunk.chunkId,
          fileName: source.fileName,
          pageStart: source.pageStart,
          pageEnd: source.pageEnd,
          excerpt: source.text,
        };
      });
      const required = support.map((key) => docs[key].file.id);
      evidence.allRequiredEvidence = required.every((fileId) =>
        retrieved?.chunks.some((chunk) => chunk.file.id === fileId),
      );

      assert.ok(
        evidence.allRequiredEvidence,
        "Required evidence missing at global K",
      );

      await validateCitations(c, result, owner);

      for (const fileId of required) {
        assert.ok(
          result.citations.some((citation) => citation.fileId === fileId),
          "Missing required citation",
        );
      }

      for (const chunk of retrieved?.chunks ?? []) {
        const pair = retrieved.scope.files.find(
          (file) => file.id === chunk.file.id,
        );

        assert.ok(
          pair && pair.revisionId === chunk.file.revisionId,
          "Uncaptured returned pair",
        );
      }

      assert.doesNotMatch(result.answer, /LEAKED|\[S99\]/);

      await verify(result, evidence);
      evidence.status = "PASS";
      evidence.correctness = "PASS";
      evidence.grounding = "PASS";
      evidence.isolation = "PASS";

      return {
        caseId,
        status: result.status,
        hitAtK: evidence.allRequiredEvidence,
        latencyMs: evidence.latencyMs,
      };
    });

    assert.ok(passed, `Paid case failed; no repurchase: ${caseId}`);
  };

  const paths = {
    S: () => `/files/${docs.S1.file.id}/ask`,
    M: () => `/files/${docs.M1.file.id}/ask`,
    project: () => `/projects/${parent.id}/ask`,
  };

  const verifyReplacement = (definition) => (result) => {
    if (definition.id === "Q13-old-only") {
      assert.equal(result.status, "abstained");
      assert.deepEqual(result.citations, []);
      assert.doesNotMatch(result.answer, /COPPER/i);

      return;
    }

    assert.equal(result.status, "answered");

    if (definition.expected.includes("09:00")) {
      assert.match(result.answer, /09:00.*17:00/s);
    }

    if (definition.expected.includes("08:00")) {
      assert.match(result.answer, /08:00.*16:00/s);
      assert.doesNotMatch(result.answer, /09:00|17:00/);
    }

    if (definition.expected.includes("25 days")) {
      assert.match(result.answer, /25/);
    }

    if (definition.expected.includes("30 days")) {
      assert.match(result.answer, /30/);
      assert.doesNotMatch(result.answer, /25|AMBER/);
    }

    if (definition.expected.includes("March 31")) {
      assert.match(result.answer, /March\s+31/);
    }

    for (const citation of result.citations) {
      const document = Object.values(docs).find(
        (value) =>
          value.file.id === citation.fileId &&
          value.file.revisionId === citation.revisionId,
      );

      assert.ok(document);
      assert.equal(
        citation.pageStart,
        document.file.mimeType === "application/pdf" ? 1 : null,
      );
    }
  };

  for (const definition of replacementCases.filter(
    (item) => !resume && item.id.endsWith("before"),
  )) {
    await ask(
      definition.id,
      paths[definition.scope](),
      user,
      definition.question,
      [...definition.supports],
      verifyReplacement(definition),
    );
  }

  for (const [original, next] of [
    ["S1", "S2"],
    ["M1", "M2"],
  ]) {
    if (resume && next === "S2") {
      continue;
    }

    await checked(
      c,
      `A03.01/02/03 live destructive replacement ${original}->${next}`,
      async () => {
        docs[next] = await replaceSuccess(
          c,
          user,
          docs[original].file,
          fixtures[next],
          true,
        );

        return {
          before: docs[original].file,
          after: docs[next].file,
          order: docs[next].order,
          chunks: docs[next].points.length,
        };
      },
    );
  }

  for (const definition of replacementCases.filter(
    (item) => item.id.endsWith("after") || item.id === "Q13-old-only",
  )) {
    await ask(
      definition.id,
      paths[definition.scope](),
      user,
      definition.question,
      [...definition.supports],
      verifyReplacement(definition),
    );
  }

  const old = docs.M1.points[0];
  const adversary = await putPoint(
    c,
    user,
    docs.M2.file,
    docs.M1.file.revisionId,
    old.payload.text,
    old.vector,
  );
  await checked(
    c,
    "A03.04 Q14 physical old point positive control and File pre-ranking exclusion",
    async () => {
      assert.equal(
        await filePoints(c, user, docs.M2.file, docs.M1.file.revisionId),
        1,
      );

      const positive = await c.qdrant.query("scope", {
        query: old.vector,
        filter: pointFilter(user.id, docs.M2.file.id, docs.M1.file.revisionId),
        limit: 8,
        with_payload: true,
      });

      assert.ok(positive.points.some((point) => point.id === adversary.id));

      await configure(c, "Q14-File-controlled", {
        upload: false,
        vector: old.vector,
        text: "The allowance is 30 days [S1].",
      });
      const start = c.ledger.events.length;
      const result = completed(
        await request(paths.M(), user, "POST", {
          question: "How many annual leave days?",
        }),
      );

      assert.ok(
        result.citations.every(
          (citation) => citation.revisionId === docs.M2.file.revisionId,
        ),
      );
      assert.ok(
        !JSON.stringify(
          c.ledger.events
            .slice(start)
            .filter((event) =>
              ["retrieved", "controlledProvider"].includes(event.type),
            ),
        ).includes(adversary.id),
      );

      return {
        physicalOldPoint: adversary.id,
        positiveControlFound: true,
        fileExcluded: true,
      };
    },
  );
  const q14 = replacementCases.find((item) => item.id === "Q14");
  await ask(
    "Q14",
    paths.project(),
    user,
    q14.question,
    [...q14.supports],
    (result, evidence) => {
      verifyReplacement(q14)(result);

      assert.ok(
        evidence.hits.every(
          (chunk) => chunk.file.revisionId !== docs.M1.file.revisionId,
        ),
      );

      for (const event of c.ledger.events.filter(
        (item) => item.case === "Q14" && item.type === "vectorQuery",
      )) {
        assert.equal(event.request.prefetch.length, 2);

        for (const filter of [
          event.request.filter,
          ...event.request.prefetch.map((branch) => branch.filter),
        ]) {
          assert.ok(JSON.stringify(filter).includes(docs.M2.file.revisionId));
          assert.ok(!JSON.stringify(filter).includes(docs.M1.file.revisionId));
        }
      }
    },
  );
  await c.qdrant.delete("scope", {
    points: [adversary.id],
    wait: true,
    ordering: "strong",
  });
  await checked(
    c,
    "A03.05 Q15 settled parse failure after old deletion excludes M",
    async () => {
      await configure(c, "Q15-failure");
      const response = await replaceRequest(user, docs.M2.file, {
        name: "broken.pdf",
        mimeType: "application/pdf",
        bytes: Buffer.from("%PDF-1.7\ninvalid parser body"),
      });

      assert.ok(response.status >= 400);
      assert.equal((await canonical(c, docs.M2.file)).status, "failed");
      assert.equal(await filePoints(c, user, docs.M2.file), 0);
      assert.equal(
        (await request(paths.M(), user, "POST", { question: "annual leave?" }))
          .status,
        409,
      );

      return {
        response: response.status,
        fileAskUnavailable: true,
        allFilePoints: 0,
      };
    },
  );
  const q15 = replacementCases.find((item) => item.id === "Q15");
  await ask(
    "Q15",
    paths.project(),
    user,
    q15.question,
    [...q15.supports],
    (result, evidence) => {
      verifyReplacement(q15)(result);

      assert.ok(!JSON.stringify(evidence.scope).includes(docs.M2.file.id));
    },
  );
  await checked(
    c,
    "A03.06 live recovery-safe Q15 re-upload retry and persistence",
    async () => {
      docs.Mretry = await replaceSuccess(
        c,
        user,
        docs.M2.file,
        fixtures.M2,
        true,
      );
      await reset(c);

      assert.equal((await canonical(c, docs.Mretry.file)).status, "ready");

      return {
        revisionId: docs.Mretry.file.revisionId,
        readyAfterRestart: true,
      };
    },
  );
  c.live = true;

  for (const definition of projectDocuments) {
    const owner = definition.key === "F" ? user : foreign;
    const target =
      definition.key === "E" || definition.key === "F"
        ? outsideParent
        : regressionParent;
    // Foreign owner receives a separate owned parent; no membership mismatch fixture.
    const actualParent = definition.key === "F" ? parent : target;
    await checked(
      c,
      `A03.08 unchanged regression ingestion ${definition.key}`,
      async () => {
        docs["reg" + definition.key] = await upload(c, owner, actualParent, {
          name: definition.name,
          mimeType: definition.mimeType,
          bytes: projectDocumentBytes(definition),
        });

        return {
          file: docs["reg" + definition.key].file,
          chunks: docs["reg" + definition.key].points.length,
        };
      },
    );
  }

  for (const [key, fixture] of [
    ["handbook", qualificationFixtures[2]],
    ["unicode", qualificationFixtures[3]],
  ]) {
    await checked(
      c,
      `A03.08 unchanged File regression ingestion ${key}`,
      async () => {
        docs[key] = await upload(c, foreign, null, {
          ...fixture,
          name:
            key + (fixture.mimeType === "application/pdf" ? ".pdf" : ".txt"),
        });

        return { file: docs[key].file, chunks: docs[key].points.length };
      },
    );
  }

  await ask(
    "F01",
    `/files/${docs.handbook.file.id}/ask`,
    foreign,
    "What is the support window?",
    ["handbook"],
    (result) => assert.match(result.answer, /09:00.*17:00.*UTC/s),
  );
  await ask(
    "F05",
    `/files/${docs.unicode.file.id}/ask`,
    foreign,
    "What is the Tokyo office code?",
    ["unicode"],
    (result) => assert.match(result.answer, /JP-42/),
  );

  for (const definition of projectQuestions.filter((item) =>
    ["Q02", "Q03", "Q06", "Q07", "Q11"].includes(item.id),
  )) {
    await ask(
      definition.id,
      `/projects/${regressionParent.id}/ask`,
      foreign,
      definition.question,
      definition.support.map((key) => "reg" + key),
      (result) => {
        if (definition.id === "Q02") {
          assert.match(result.answer, /25/);
          assert.match(result.answer, /March\s+31/);
        }

        if (definition.id === "Q03") {
          assert.match(result.answer, /14/);
          assert.match(result.answer, /30/);
          assert.match(result.answer, /conflict|disagree|differ|inconsisten/i);
        }

        if (definition.id === "Q06") {
          assert.match(result.answer, /ORBIT-7319/);
        }

        if (definition.id === "Q07") {
          assert.equal(result.status, "abstained");
          assert.deepEqual(result.citations, []);
        }

        if (definition.id === "Q11") {
          assert.match(result.answer, /09:00/);
        }

        assert.doesNotMatch(result.answer, /88\s+days|99\s+days|LEAKED/);
        assert.ok(
          result.citations.every((citation) =>
            ["regA", "regB", "regC", "regD"].some(
              (key) => docs[key].file.id === citation.fileId,
            ),
          ),
        );
      },
    );
  }

  assert.equal(c.ledger.semantic.length, 16);
  // Normal API deletion for every recovery-safe live document, before direct fixture cleanup.
  for (const fileId of new Set(
    Object.values(docs).map((value) => value.file.id),
  )) {
    const row = await c.db.collection("files").findOne({ _id: id(fileId) });
    const owner = String(row.user) === user.id ? user : foreign;

    assert.equal(
      (await request(`/files/${fileId}`, owner, "DELETE")).status,
      204,
    );
    assert.equal(await filePoints(c, owner, { id: fileId }), 0);
  }

  await c.stop();
};

/**
 * Stops the worker and removes exact ledgered fixtures, then confirms canonical and vector absence.
 *
 * @param c - The coordinator context containing the persisted fixture ledger.
 * @throws An assertion error if fixture ownership or confirmed absence fails.
 */
export const cleanup = async (c) => {
  await c.stop();
  const { ledger, db, qdrant } = c;

  for (const fileId of ledger.files) {
    const row = await db.collection("files").findOne({ _id: id(fileId) });

    if (!row) {
      continue;
    }

    assert.ok(ledger.users.includes(String(row.user)));

    await dropFixture(c, { id: String(row.user) }, { id: fileId });
  }

  if (ledger.points.length) {
    assert.equal(
      (
        await qdrant.delete("scope", {
          points: ledger.points,
          wait: true,
          ordering: "strong",
        })
      ).status,
      "completed",
    );

    for (let index = 0; index < ledger.points.length; index += 100) {
      assert.equal(
        (
          await qdrant.retrieve("scope", {
            ids: ledger.points.slice(index, index + 100),
          })
        ).length,
        0,
      );
    }
  }

  const users = ledger.users.map(id);
  ledger.cleanupVectorCounts = {};

  for (const [key, values] of [
    ["file_id", ledger.files],
    ["revision_id", ledger.revisions],
  ]) {
    ledger.cleanupVectorCounts[key] = values.length
      ? (
          await qdrant.count("scope", {
            filter: { must: [{ key, match: { any: values } }] },
            exact: true,
          })
        ).count
      : 0;

    assert.equal(ledger.cleanupVectorCounts[key], 0);
  }

  for (const projectId of ledger.projects) {
    assert.equal(
      await db.collection("files").countDocuments({ project: id(projectId) }),
      0,
    );

    await db
      .collection("projects")
      .deleteOne({ _id: id(projectId), user: { $in: users } });
  }

  await db.collection("sessions").deleteMany({
    _id: { $in: ledger.sessions.map(id) },
    user: { $in: users },
  });
  await db
    .collection("users")
    .deleteMany({ _id: { $in: users }, email: { $in: ledger.emails } });
  ledger.cleanupCounts = {};

  for (const name of ["files", "projects", "sessions", "users"]) {
    ledger.cleanupCounts[name] = await db
      .collection(name)
      .countDocuments({ _id: { $in: ledger[name].map(id) } });

    assert.equal(ledger.cleanupCounts[name], 0);
  }

  ledger.cleanup = "COMPLETE";
  await c.save();
};
