import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { parse } from "dotenv";
import mongoose from "mongoose";
import { QdrantClient } from "@qdrant/js-client-rest";

// Host-only coordinator: never imports or starts an application server.
// Explicit commands operate only on this campaign's ledgered synthetic resources.
assert.equal(process.env.SCOPE_PACKAGED_ACCEPTANCE, "approved");
const directory = new URL("../../.stage01/a04-stage03/", import.meta.url);
const root = new URL("../../", import.meta.url);
const path = new URL("current.json", directory);
const settings = parse(await readFile(new URL("../.env", import.meta.url)));
const uri = new URL(settings.MONGODB_URI);
assert.equal(uri.hostname, "127.0.0.1");
assert.equal(uri.pathname, "/scope");
assert.equal(settings.QDRANT_URL, "http://127.0.0.1:6333");
assert.equal(settings.EMBEDDING_MODEL, "gemini-embedding-001");
assert.equal(settings.GENERATION_MODEL, "gemini-3.8-flash");
const collection = settings.QDRANT_COLLECTION;
const hash = (value) => createHash("sha256").update(value).digest("hex");
const digest = (value) => hash(JSON.stringify(value));
const mongo = new mongoose.mongo.MongoClient(uri.href);
const vector = new QdrantClient({ url: settings.QDRANT_URL });
const command = process.argv[2];
await mkdir(directory, { recursive: true });
let ledger;
const save = () => writeFile(path, JSON.stringify(ledger, null, 2) + "\n");

const snapshot = async () => {
  const database = mongo.db();
  const owners = (ledger?.users ?? []).map(
    (id) => new mongoose.Types.ObjectId(id),
  );
  const records = {};
  for (const { name } of await database.listCollections().toArray()) {
    const target = database.collection(name);
    const filter =
      name === "users" ? { _id: { $nin: owners } } : { user: { $nin: owners } };
    assert.ok((await target.countDocuments(filter)) < 10000);
    records[name] = {
      rows: (await target.find(filter).sort({ _id: 1 }).toArray()).map(
        (row) => ({
          id: String(row._id),
          hash: digest(row),
          expires: row.deletesAt?.toISOString(),
        }),
      ),
      indexes: await target.indexes(),
    };
  }
  const vectors = {};
  for (const { name } of (await vector.getCollections()).collections) {
    const info = await vector.getCollection(name);
    const points = [];
    let offset;
    do {
      const result = await vector.scroll(name, {
        limit: 256,
        offset,
        with_payload: true,
        with_vector: true,
      });
      points.push(
        ...result.points.filter(
          (point) => !ledger?.users.includes(point.payload?.user_id),
        ),
      );
      offset = result.next_page_offset;
      assert.ok(points.length < 10000);
    } while (offset != null);
    points.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    vectors[name] = {
      points: digest(points),
      count: points.length,
      config: info.config,
      indexes: info.payload_schema,
    };
  }
  const privateFiles = {};
  for (const name of [".env", "server/.env", "client/.env"]) {
    privateFiles[name] = hash(await readFile(new URL(name, root)));
  }
  // Compare the same JSON representation before and after ledger persistence.
  return JSON.parse(JSON.stringify({ records, vectors, privateFiles }));
};

try {
  await mongo.connect();
  const database = mongo.db();
  if (command === "prepare") {
    await assert.rejects(readFile(path), { code: "ENOENT" });
    const pending = await database.collection("files").countDocuments({
      project: null,
      $or: [{ status: "processing" }, { recoveryRequired: true }],
    });
    assert.equal(
      pending,
      0,
      "Unrelated startup reconciliation would require review",
    );
    const runId = Date.now().toString(36);
    ledger = {
      runId,
      started: new Date().toISOString(),
      database: "scope",
      collection,
      emails: ["a", "b"].map(
        (owner) => `a04-packaged-${runId}-${owner}@example.com`,
      ),
      password: randomBytes(24).toString("base64url"),
      users: [],
      files: [],
      operations: [],
      ceilings: {
        usd: 1,
        dispatches: 80,
        generations: 12,
        chunks: 12,
        countedInput: 100000,
        outputThinking: 25000,
      },
      usage: {
        usd: 0,
        dispatches: 0,
        generations: 0,
        chunks: 0,
        countedInput: 0,
        outputThinking: 0,
      },
      privacy:
        "Owner confirmed paid account and disabled data sharing unchanged",
      accounting:
        "Conservative pre-dispatch upper reservations; unknown usage never refunded; not invoice audited",
    };
    ledger.before = await snapshot();
    const packaged = {
      ...settings,
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      PORT: "8080",
      CLIENT_ORIGIN: "http://localhost:3000",
      COOKIE_SECURE: "false",
      QDRANT_URL: "http://qdrant:6333",
    };
    uri.hostname = "mongodb";
    packaged.MONGODB_URI = uri.href;
    const template = await readFile(
      new URL("../.env.example", import.meta.url),
      "utf8",
    );
    const packagedPath = new URL("../.env.packaged", import.meta.url);
    let existing;
    try {
      existing = await readFile(packagedPath, "utf8");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (existing !== undefined) {
      const values = parse(existing);
      assert.ok(
        Object.entries(packaged).every(([key, value]) => values[key] === value),
        "Existing packaged configuration differs; review approved targets without overwriting it",
      );
    } else {
      await writeFile(
        packagedPath,
        template.replace(/^(\w+)=.*$/gm, (_, key) => `${key}=${packaged[key]}`),
        { flag: "wx", mode: 0o600 },
      );
    }
    await mkdir(new URL("fixtures/", directory), { recursive: true });
    const { syntheticPdf } = await import("../tests/fixtures/pdf.ts");
    const fixtures = [
      [
        "handbook.pdf",
        "application/pdf",
        syntheticPdf([
          [
            "Scope synthetic operations handbook.",
            "The incident desk operates Monday through Friday.",
          ],
          [
            "The incident hotline extension is 428.",
            "Escalate incidents to the service coordinator.",
          ],
        ]),
      ],
      [
        "agreement.txt",
        "text/plain",
        Buffer.from(
          "Scope synthetic service agreement. Either party may terminate with 30 days of written notice. The service coordinator handles operational incidents.",
        ),
      ],
      [
        "foreign.txt",
        "text/plain",
        Buffer.from(
          "Private synthetic owner B: the incident hotline extension is 999. The secret code is VIOLET-FOREIGN.",
        ),
      ],
    ];
    const { default: extract } =
      await import("../dist/services/ingestion/extractDocument.js");
    const { createOperation } = await import("../dist/utils/operation.js");
    const { SYSTEM_INSTRUCTION } = await import("../dist/constants/rag.js");
    ledger.fixtures = [];
    for (const [name, mimeType, bytes] of fixtures) {
      const operation = createOperation(30000);
      try {
        const chunks = await extract(bytes, mimeType, operation);
        assert.ok(
          chunks.length > 0 && chunks.length <= (name.endsWith("pdf") ? 2 : 1),
        );
        assert.ok(
          chunks.every((chunk) => Buffer.byteLength(chunk.text) < 1000),
        );
        const inputBound =
          Buffer.byteLength(SYSTEM_INSTRUCTION) +
          Buffer.byteLength(JSON.stringify(chunks)) +
          2000;
        assert.ok(inputBound <= 6000);
        await writeFile(new URL("fixtures/" + name, directory), bytes);
        ledger.fixtures.push({
          name,
          mimeType,
          sha256: hash(bytes),
          chunks: chunks.length,
          pages: chunks.map((chunk) => chunk.pageStart),
          inputBound,
        });
      } finally {
        operation.dispose();
      }
    }
    await save();
    console.log(
      JSON.stringify({
        prepared: runId,
        pendingUnrelated: pending,
        fixtures: ledger.fixtures,
        existingCounts: Object.fromEntries(
          Object.entries(ledger.before.records).map(([key, value]) => [
            key,
            value.rows.length,
          ]),
        ),
      }),
    );
  } else {
    ledger = JSON.parse(await readFile(path, "utf8"));
    assert.equal(ledger.collection, collection);
    if (command === "checkpoint") {
      const users = await database
        .collection("users")
        .find({ email: { $in: ledger.emails } })
        .toArray();
      for (const user of users)
        if (!ledger.users.includes(String(user._id)))
          ledger.users.push(String(user._id));
      const files = await database
        .collection("files")
        .find({
          user: {
            $in: ledger.users.map((id) => new mongoose.Types.ObjectId(id)),
          },
        })
        .toArray();
      for (const file of files) {
        const value = {
          id: String(file._id),
          user: String(file.user),
          revisionId: String(file.revisionId),
          name: file.name,
          status: file.status,
        };
        const existing = ledger.files.find((item) => item.id === value.id);
        if (existing) Object.assign(existing, value);
        else ledger.files.push(value);
      }
      await save();
      console.log(
        JSON.stringify({
          users: ledger.users,
          files: ledger.files,
          usage: ledger.usage,
        }),
      );
    } else if (command === "reserve") {
      const kind = process.argv[3];
      const label = process.argv[4];
      assert.ok(
        label && !ledger.operations.some((item) => item.label === label),
        "Operation already reserved: do not repeat paid actions",
      );
      // Qualified ASCII fixtures: <=1000 bytes/chunk; questions <=512 bytes.
      // Reserve byte upper bounds for count+embedding retries, <=3 context
      // counts and generation, plus full output/thinking; never refund usage.
      const fixture = ledger.fixtures.find((item) => item.name === label);
      const reservation =
        kind === "upload" && fixture
          ? {
              dispatches: fixture.chunks + 3,
              generations: 0,
              chunks: fixture.chunks,
              countedInput: fixture.chunks * 4000,
              outputThinking: 0,
            }
          : kind === "ask"
            ? {
                dispatches: 8,
                generations: 1,
                chunks: 0,
                countedInput: 4 * 512 + 4 * 6000,
                outputThinking: 8192,
              }
            : null;
      assert.ok(reservation);
      reservation.usd =
        (reservation.countedInput * 0.9 + reservation.outputThinking * 3.75) /
        1e6;
      for (const [key, amount] of Object.entries(reservation))
        assert.ok(
          ledger.usage[key] + amount <= ledger.ceilings[key],
          `Ceiling: ${key}`,
        );
      for (const [key, amount] of Object.entries(reservation))
        ledger.usage[key] += amount;
      ledger.operations.push({
        kind,
        label,
        reservation,
        at: new Date().toISOString(),
      });
      await save();
      console.log(
        JSON.stringify({ reserved: label, upperUsage: ledger.usage }),
      );
    } else if (command === "persistence") {
      const ids = ledger.users.map((id) => new mongoose.Types.ObjectId(id));
      const rows = {};
      for (const name of ["users", "sessions", "files"]) {
        const values = await database
          .collection(name)
          .find(
            name === "users" ? { _id: { $in: ids } } : { user: { $in: ids } },
          )
          .sort({ _id: 1 })
          .toArray();
        rows[name] = { count: values.length, hash: digest(values) };
      }
      const points = (
        await vector.scroll(collection, {
          limit: 100,
          with_payload: true,
          with_vector: true,
          filter: { must: [{ key: "user_id", match: { any: ledger.users } }] },
        })
      ).points;
      points.sort((a, b) => String(a.id).localeCompare(String(b.id)));
      rows.points = { count: points.length, hash: digest(points) };
      assert.equal(rows.points.count, 4);
      assert.equal(rows.files.count, 4);
      if (process.argv[3] === "before") ledger.persistenceBefore = rows;
      else {
        assert.deepEqual(rows, ledger.persistenceBefore);
        ledger.persistencePassed = new Date().toISOString();
      }
      await save();
      console.log(
        JSON.stringify({
          persistence: process.argv[3] === "before" ? "CAPTURED" : "PASS",
          counts: Object.fromEntries(
            Object.entries(rows).map(([key, value]) => [key, value.count]),
          ),
        }),
      );
    } else if (command === "baseline") {
      ledger.afterSetup = await snapshot();
      await save();
      console.log("Post-additive-setup baseline recorded");
    } else if (command === "verify" || command === "cleanup") {
      if (command === "cleanup") {
        const ids = ledger.users.map((id) => new mongoose.Types.ObjectId(id));
        assert.equal(
          await database
            .collection("files")
            .countDocuments({ user: { $in: ids } }),
          0,
          "Delete fixture files through the final application first",
        );
        assert.equal(
          (
            await vector.count(collection, {
              exact: true,
              filter: {
                must: [{ key: "user_id", match: { any: ledger.users } }],
              },
            })
          ).count,
          0,
        );
        await database
          .collection("sessions")
          .deleteMany({ user: { $in: ids } });
        await database
          .collection("users")
          .deleteMany({ _id: { $in: ids }, email: { $in: ledger.emails } });
        assert.equal(
          await database
            .collection("users")
            .countDocuments({ email: { $in: ledger.emails } }),
          0,
        );
        assert.equal(
          await database
            .collection("sessions")
            .countDocuments({ user: { $in: ids } }),
          0,
        );
      }
      const after = await snapshot();
      const baseline = ledger.afterSetup ?? ledger.before;
      assert.deepEqual(after.privateFiles, ledger.before.privateFiles);
      for (const [name, before] of Object.entries(baseline.records)) {
        const current = after.records[name];
        assert.deepEqual(current.indexes, before.indexes);
        for (const row of before.rows) {
          const found = current.rows.find((item) => item.id === row.id);
          if (!found && row.expires && Date.parse(row.expires) < Date.now())
            continue;
          assert.deepEqual(found, row, "Unrelated canonical data changed");
        }
        assert.ok(
          current.rows.every((row) =>
            before.rows.some((item) => item.id === row.id),
          ),
        );
      }
      // Qdrant's per-index `points` is live cardinality, not an index definition.
      // Campaign points are excluded above; retain exact definition/config checks.
      for (const state of [after, baseline]) {
        for (const value of Object.values(state.vectors)) {
          for (const index of Object.values(value.indexes)) delete index.points;
        }
      }
      assert.deepEqual(after.vectors, baseline.vectors);
      if (command === "cleanup") ledger.completed = new Date().toISOString();
      ledger.preservationVerified = new Date().toISOString();
      await save();
      console.log(
        JSON.stringify({
          preservation: "PASS",
          cleanup: Boolean(ledger.completed),
          upperUsage: ledger.usage,
        }),
      );
    } else throw new Error("Unknown explicit command");
  }
} finally {
  await mongo.close();
}
