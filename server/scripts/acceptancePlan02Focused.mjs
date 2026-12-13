import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

/** Remaining native faults; all provider traffic is controlled, never paid. */
export const focused = async (c, h) => {
  const {
    owners,
    docs,
    p1,
    p2,
    request,
    completed,
    decode,
    seedFile,
    project,
    waitBarrier,
    id,
    oid,
    pause,
  } = h;
  const { ledger, db, qdrant, check } = c;
  const [user, foreign] = owners;
  const selector = `/projects/${p1.id}/ask`;
  const configure = (name, fields = {}) =>
    c.command("configure", {
      case: name,
      vector: docs.A.points[0].vector,
      ...fields,
    });
  const ask = () =>
    request(selector, user, "POST", {
      question: "What is the annual leave allowance?",
    });
  await check(
    "A01.02/A01.03 malformed selectors and orphan membership fail closed",
    async () => {
      assert.equal((await request("/projects/invalid", user)).status, 422);
      assert.equal(
        (await request("/projects?owner=invalid", user)).status,
        422,
      );
      const orphan = await seedFile(c, user, null, {
        project: oid(),
        status: "ready",
      });
      const before = ledger.events.length;
      assert.equal((await request(`/files/${orphan.id}`, user)).status, 404);
      assert.equal(
        (
          await request(`/files/${orphan.id}/ask`, user, "POST", {
            question: "test",
          })
        ).status,
        404,
      );
      assert.ok(
        !ledger.events
          .slice(before)
          .some((event) =>
            ["controlledProvider", "vectorQuery"].includes(event.type),
          ),
      );
      await db.collection("files").deleteOne({ _id: id(orphan.id) });
    },
  );
  await check(
    "A01.06 every canonical state prevents empty-only deletion",
    async () => {
      const parent = await project(c, user, "All-state deletion guard");
      const before = ledger.events.length;
      for (const state of [
        "processing",
        "ready",
        "failed",
        "deleting",
        "recovery",
      ]) {
        const file = await seedFile(c, user, parent, {
          status: state === "recovery" ? "ready" : state,
          recoveryRequired: state === "recovery",
        });
        const response = await request(
          `/projects/${parent.id}`,
          user,
          "DELETE",
        );
        assert.equal(response.status, 409);
        assert.equal(response.body.code, "PROJECT_NOT_EMPTY");
        assert.equal(
          await db
            .collection("files")
            .countDocuments({ _id: id(file.id), project: id(parent.id) }),
          1,
        );
        // Known synthetic marker: no remote write exists and the flag is never cleared.
        await db.collection("files").deleteOne({ _id: id(file.id) });
      }
      assert.equal(
        (await request(`/projects/${parent.id}`, user, "DELETE")).status,
        204,
      );
      assert.ok(
        !ledger.events
          .slice(before)
          .some((event) =>
            [
              "controlledProvider",
              "vectorQuery",
              "vectorUpsertSettled",
            ].includes(event.type),
          ),
      );
    },
  );
  await check(
    "A01.04 actual multipart malformed input and settled provider failure",
    async () => {
      const before = ledger.requests.length;
      await configure("malformed-upload", { upload: true });
      const malformed = new FormData();
      malformed.append(
        "file",
        new Blob(["not a pdf"], { type: "application/pdf" }),
        "malformed.pdf",
      );
      assert.equal(
        (await request(`/projects/${p1.id}/files`, user, "POST", malformed))
          .status,
        422,
      );
      await configure("controlled-ingestion-failure", {
        upload: true,
        providerFailure: true,
      });
      const valid = new FormData();
      valid.append(
        "file",
        new Blob(["Public synthetic settled failure."], { type: "text/plain" }),
        "settled-failure.txt",
      );
      assert.equal(
        (await request(`/projects/${p1.id}/files`, user, "POST", valid)).status,
        503,
      );
      const row = await db
        .collection("files")
        .findOne({ user: id(user.id), name: "settled-failure.txt" });
      assert.equal(row.status, "failed");
      assert.equal(row.recoveryRequired, false);
      assert.equal(ledger.requests.length, before);
    },
  );
  await check(
    "A01.04 server-owned processing after complete-body disconnect",
    async () => {
      await configure("complete-body-disconnect", {
        upload: true,
        barrier: "documentEmbedding",
      });
      const before = ledger.events.length;
      const controller = new AbortController();
      const form = new FormData();
      form.append(
        "file",
        new Blob(["Public synthetic disconnect fixture."], {
          type: "text/plain",
        }),
        "disconnect-fixture.txt",
      );
      const running = fetch(
        `http://127.0.0.1:8080/api/projects/${p1.id}/files`,
        {
          method: "POST",
          headers: {
            Origin: "http://localhost:3000",
            Authorization: `Bearer ${user.token}`,
          },
          body: form,
          signal: controller.signal,
        },
      )
        .then((response) => response.status)
        .catch((error) => error.name);
      await waitBarrier(c, "documentEmbedding", before);
      controller.abort();
      assert.equal(await running, "AbortError");
      await c.command("release");
      let row;
      for (let attempt = 0; attempt < 100; attempt++) {
        row = await db
          .collection("files")
          .findOne({ user: id(user.id), name: "disconnect-fixture.txt" });
        if (row?.status !== "processing") break;
        await pause(50);
      }
      assert.equal(row.status, "ready");
      assert.equal(row.recoveryRequired, false);
      assert.ok(ledger.files.includes(String(row._id)));
      const points = await qdrant.scroll("scope", {
        filter: {
          must: [{ key: "file_id", match: { value: String(row._id) } }],
        },
        with_payload: true,
      });
      assert.equal(points.points.length, 1);
      return {
        file: String(row._id),
        revision: String(row.revisionId),
        serverOwnedReady: true,
      };
    },
  );
  await check(
    "A02.04 selected removal and parent disappearance/ownership changes",
    async () => {
      for (const mutation of ["remove", "parent-delete", "parent-owner"]) {
        await configure(mutation, { barrier: "embedding" });
        const start = ledger.events.length;
        const running = ask();
        await waitBarrier(c, "embedding", start);
        const file = await db
          .collection("files")
          .findOne({ _id: id(docs.A.file.id) });
        const parent = await db
          .collection("projects")
          .findOne({ _id: id(p1.id) });
        try {
          if (mutation === "remove")
            await db.collection("files").deleteOne({ _id: file._id });
          else if (mutation === "parent-delete")
            await db.collection("projects").deleteOne({ _id: parent._id });
          else
            await db
              .collection("projects")
              .updateOne(
                { _id: parent._id },
                { $set: { user: id(foreign.id) } },
              );
          await c.command("release");
          assert.ok([404, 409].includes((await running).status));
          assert.ok(
            !ledger.events
              .slice(start)
              .some(
                (event) =>
                  event.type === "controlledProvider" &&
                  ["contextCount", "generation"].includes(event.kind),
              ),
          );
        } finally {
          await db
            .collection("files")
            .replaceOne({ _id: file._id }, file, { upsert: true });
          await db
            .collection("projects")
            .replaceOne({ _id: parent._id }, parent, { upsert: true });
        }
      }
    },
  );
  await check(
    "A02.07 native controlled backpressure waits for drain",
    async () => {
      await configure("native-backpressure", {
        backpressure: true,
        text: "Annual leave is 25 days [S1].",
      });
      const start = ledger.events.length;
      completed(await ask());
      assert.ok(
        ledger.events
          .slice(start)
          .some((event) => event.type === "controlledNativeBackpressure"),
      );
      return {
        boundary:
          "Actual HTTP response write; controlled false/drain forces the existing awaited adapter path",
      };
    },
  );
  await check(
    "A02.04/A02.08 disconnect holds admission until pending iterator settles",
    async () => {
      const start = ledger.events.length;
      await configure("cancel-held", {
        barrier: "generation",
        stream: "hold",
        text: "Late evidence [S1].",
      });
      const controller = new AbortController();
      const running = fetch(`http://127.0.0.1:8080/api${selector}`, {
        method: "POST",
        headers: {
          Origin: "http://localhost:3000",
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "annual leave" }),
        signal: controller.signal,
      })
        .then(async (response) => {
          await response.text();
        })
        .catch((error) => error.name);
      await waitBarrier(c, "generation", start);
      controller.abort();
      await running;
      await pause(100);
      assert.ok(
        ledger.events
          .slice(start)
          .some((event) => event.type === "providerAbortObserved"),
      );
      // A second live iterator occupies the other slot while cancelled work is unsettled.
      const next = ledger.events.length;
      await configure("other-slot-held", {
        barrier: "generation",
        stream: "hold",
        text: "Evidence [S1].",
      });
      const second = ask();
      await waitBarrier(c, "generation", next);
      assert.equal((await ask()).status, 429);
      await c.command("release");
      completed(await second);
      await pause(100);
      await configure("after-teardown", { text: "Evidence [S1]." });
      completed(await ask());
    },
  );
  await check(
    "A01.07 exact-revision recovery, parent guard and uncertainty preservation",
    async () => {
      await c.stop();
      const interrupted = [];
      const retained = [];
      for (const membership of [null, p1]) {
        const row = await seedFile(c, user, membership, {
          status: "processing",
        });
        interrupted.push(row);
        for (const revision of [row.revisionId, String(oid())]) {
          const point = {
            ...docs.B.points[0],
            id: randomUUID(),
            payload: {
              ...docs.B.points[0].payload,
              file_id: row.id,
              revision_id: revision,
            },
          };
          ledger.points.push(point.id);
          if (revision !== row.revisionId) retained.push(point.id);
          await c.save();
          await qdrant.upsert("scope", { points: [point], wait: true });
        }
      }
      await c.start();
      for (const row of interrupted)
        assert.equal(
          (await db.collection("files").findOne({ _id: id(row.id) })).status,
          "failed",
        );
      assert.equal(
        (await qdrant.retrieve("scope", { ids: retained })).length,
        2,
      );
      for (const row of interrupted)
        assert.equal(
          (
            await qdrant.count("scope", {
              filter: { must: [{ key: "file_id", match: { value: row.id } }] },
              exact: true,
            })
          ).count,
          1,
        );
      await c.stop();
      const orphan = await seedFile(c, user, null, {
        project: oid(),
        status: "processing",
      });
      await assert.rejects(c.start());
      await c.stop();
      assert.equal(
        (await db.collection("files").findOne({ _id: id(orphan.id) })).status,
        "processing",
      );
      await db.collection("files").deleteOne({ _id: id(orphan.id) });
      const uncertain = await seedFile(c, user, p1, {
        status: "processing",
        recoveryRequired: true,
      });
      await assert.rejects(c.start());
      await c.stop();
      const row = await db
        .collection("files")
        .findOne({ _id: id(uncertain.id) });
      assert.equal(row.status, "failed");
      assert.equal(row.recoveryRequired, true);
      // This marker was synthetic: no associated upsert was attempted. Delete it as-is.
      await db
        .collection("files")
        .deleteOne({ _id: row._id, recoveryRequired: true });
      await c.start();
    },
  );
  await check(
    "A02.04 zero-hit completion revalidates its original scope",
    async () => {
      await configure("zero-hit-terminal-change", {
        zeroHits: true,
        barrier: "canonicalRead",
        readBarrierBefore: 4,
      });
      const start = ledger.events.length;
      const running = ask();
      await waitBarrier(c, "canonicalRead", start);
      await db
        .collection("files")
        .updateOne(
          { _id: id(docs.A.file.id) },
          { $set: { status: "deleting" } },
        );
      await c.command("release");
      const events = decode(await running);
      await db
        .collection("files")
        .updateOne({ _id: id(docs.A.file.id) }, { $set: { status: "ready" } });
      assert.equal(events.at(-1).event, "error");
      assert.ok(!events.some((event) => event.event === "done"));
    },
  );
  await check(
    "A02.04 real 120-second deadline during awaited canonical read prevents dispatch",
    async () => {
      await configure("canonical-deadline", {
        barrier: "canonicalRead",
        readBarrierAt: 1,
      });
      const start = ledger.events.length;
      const began = performance.now();
      const running = ask();
      await waitBarrier(c, "canonicalRead", start);
      console.info(
        "WAIT canonical deadline: existing 120000ms policy unchanged",
      );
      await pause(120100);
      await c.command("release");
      assert.equal((await running).status, 504);
      assert.ok(
        !ledger.events
          .slice(start)
          .some((event) =>
            ["controlledProvider", "vectorQuery"].includes(event.type),
          ),
      );
      return {
        durationMs: Math.round(performance.now() - began),
        dispatches: 0,
      };
    },
  );
};
