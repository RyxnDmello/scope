import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

/** Controlled protocol/race tests use actual HTTP, canonical stores and Qdrant. */
export const structural = async (c, h) => {
  const {
    owners,
    docs,
    p1,
    p2,
    p3,
    request,
    completed,
    decode,
    seedFile,
    project,
    pointFilter,
    waitBarrier,
    id,
    oid,
    pause,
  } = h;
  const { db, qdrant, ledger, check } = c;
  const [u1, u2, u3] = owners;
  const ask = `/projects/${p1.id}/ask`;
  const { projectQuestions } =
    await import("../tests/fixtures/projectDataset.ts");
  const configure = (caseName, values = {}) =>
    c.command("configure", {
      case: caseName,
      vector: docs.A.points[0].vector,
      ...values,
    });
  const controlAsk = async (caseName, path = ask, values = {}, user = u1) => {
    await configure(caseName, values);
    const datasetQuestion = projectQuestions.find(
      (question) =>
        ["Q09", "Q10", "Q12"].includes(question.id) &&
        caseName.startsWith(question.id),
    );
    return request(path, user, "POST", {
      question:
        datasetQuestion?.question ?? "What is the annual leave allowance?",
    });
  };
  const expectedPairs = ["A", "B", "C", "D"].map((key) => ({
    must: [
      { key: "file_id", match: { value: docs[key].file.id } },
      { key: "revision_id", match: { value: docs[key].file.revisionId } },
    ],
  }));
  await check(
    "A01.02/A01.03 corrected validation contract and remaining authorization",
    async () => {
      const before = ledger.requests.length;
      for (const field of [
        "user",
        "owner",
        "projectId",
        "revisionId",
        "status",
        "filter",
      ])
        assert.equal(
          (
            await request("/projects", u1, "POST", {
              name: "bad",
              [field]: "invalid",
            })
          ).status,
          422,
        );
      for (const method of ["GET", "PATCH", "DELETE"]) {
        const body = method === "PATCH" ? { name: "forbidden" } : undefined;
        const foreign = await request(`/projects/${p3.id}`, u1, method, body);
        const missing = await request(`/projects/${oid()}`, u1, method, body);
        assert.equal(foreign.status, 404);
        assert.deepEqual(foreign.body, missing.body);
      }
      for (const field of ["projectId", "user", "revisionId", "status"])
        assert.equal(
          (
            await request(`/files/${docs.A.file.id}`, u1, "PATCH", {
              [field]: p2.id,
            })
          ).status,
          422,
        );
      assert.equal((await request(`/files/${docs.A.file.id}`, u2)).status, 404);
      assert.equal(
        (await request(`/projects/${p1.id}`, u1, "DELETE")).status,
        409,
      );
      assert.equal(
        (
          await request(`/files/${docs.A.file.id}`, u1, "PATCH", {
            description: "Updated member metadata",
          })
        ).status,
        200,
      );
      const row = await db
        .collection("files")
        .findOne({ _id: id(docs.A.file.id) });
      assert.equal(String(row.project), p1.id);
      assert.equal(String(row.revisionId), docs.A.file.revisionId);
      assert.equal(ledger.requests.length, before);
    },
  );
  await check(
    "A02.01/Q08/Q09 reject unauthorized, empty and malformed scopes before dispatch",
    async () => {
      const empty = await project(c, u1, "No eligible files");
      const unavailable = await seedFile(c, u1, empty);
      const before = ledger.requests.length;
      const events = ledger.events.length;
      for (const selector of [
        `/projects/${p3.id}/ask`,
        `/projects/${oid()}/ask`,
      ])
        assert.equal((await controlAsk("foreign-scope", selector)).status, 404);
      const response = await controlAsk(
        "empty-scope",
        `/projects/${empty.id}/ask`,
      );
      assert.equal(response.status, 409);
      assert.equal(response.body.code, "PROJECT_NOT_READY");
      for (const field of [
        "owner",
        "topK",
        "thinkingLevel",
        "fileIds",
        "filter",
      ])
        assert.equal(
          (
            await request(ask, u1, "POST", {
              question: "test",
              [field]: "invalid",
            })
          ).status,
          422,
        );
      assert.equal(ledger.requests.length, before);
      assert.ok(
        !ledger.events
          .slice(events)
          .some((event) =>
            ["controlledProvider", "vectorQuery"].includes(event.type),
          ),
      );
      assert.ok(
        await db.collection("files").findOne({ _id: id(unavailable.id) }),
      );
    },
  );
  await check(
    "A02.02 File/Project policies and identical complete paired filters",
    async () => {
      const queries = ledger.events.filter(
        (event) => event.type === "vectorQuery",
      );
      assert.ok(queries.length >= 20);
      for (const event of queries) {
        const file =
          event.case === "member-file-policy" || /^[FMIU]/.test(event.case);
        assert.equal(event.request.limit, file ? 8 : 12);
        for (const branch of event.request.prefetch) {
          assert.equal(branch.limit, event.request.limit * 4);
          assert.deepEqual(branch.filter, event.request.filter);
        }
        assert.deepEqual(event.request.query, {
          rrf: { k: 2, weights: [1, 1] },
        });
      }
      for (const event of ledger.requests.filter(
        (event) => event.kind === "generation",
      )) {
        assert.equal(
          event.body.generationConfig.thinkingConfig.thinkingLevel,
          event.case === "one-member-project-policy" ||
            event.case.startsWith("Q")
            ? "HIGH"
            : "MEDIUM",
        );
        assert.equal(event.body.generationConfig.maxOutputTokens, 8192);
      }
      return { queries: queries.length };
    },
  );
  await check(
    "A02.03/Q10 adversarial pre-ranking isolation and invalid-hit failure",
    async () => {
      const template = docs.A.points[0];
      const adversaries = [
        {
          ...template.payload,
          file_id: docs.A.file.id,
          revision_id: docs.B.file.revisionId,
        },
        {
          ...template.payload,
          file_id: docs.B.file.id,
          revision_id: docs.A.file.revisionId,
          page_start: null,
          page_end: null,
        },
        { ...template.payload, revision_id: String(oid()) },
        { ...template.payload, user_id: u2.id },
        docs.E.points[0].payload,
        docs.Eroot.points[0].payload,
        docs.F.points[0].payload,
      ].map((payload) => ({
        id: randomUUID(),
        vector: template.vector,
        payload: {
          ...payload,
          text: "Annual leave allowance: 777 days. ORBIT-7319 NEBULA-4482 QUASAR-5531 unauthorized adversary.",
        },
      }));
      ledger.points.push(...adversaries.map((point) => point.id));
      await c.save();
      await qdrant.upsert("scope", { points: adversaries, wait: true });
      // Positive control: these exact points can rank when explicitly selected.
      const control = await qdrant.query("scope", {
        query: template.vector,
        filter: { must: [{ has_id: adversaries.map((point) => point.id) }] },
        limit: 7,
        with_payload: true,
      });
      assert.equal(control.points.length, 7);
      const start = ledger.events.length;
      completed(await controlAsk("Q10-adversarial"));
      const query = ledger.events
        .slice(start)
        .find((event) => event.type === "vectorQuery");
      assert.equal(query.request.filter.must[0].match.value, u1.id);
      assert.deepEqual(
        new Set(query.request.filter.must[1].should.map(JSON.stringify)),
        new Set(expectedPairs.map(JSON.stringify)),
      );
      const result = ledger.events
        .slice(start)
        .find((event) => event.type === "vectorResult");
      assert.ok(
        result.points.every(
          (point) => !adversaries.some((other) => other.id === point.id),
        ),
      );
      const before = ledger.events.length;
      const response = await controlAsk("Q10-invalid-return", ask, {
        invalidHit: true,
      });
      assert.equal(response.status, 503);
      assert.ok(
        !ledger.events
          .slice(before)
          .some(
            (event) =>
              event.type === "controlledProvider" &&
              ["contextCount", "generation"].includes(event.kind),
          ),
      );
      await qdrant.delete("scope", {
        points: adversaries.map((point) => point.id),
        wait: true,
      });
      return {
        positiveControl: control.points.map((point) => point.id),
        excluded: adversaries.map((point) => point.id),
      };
    },
  );
  await check(
    "A02.01/Q09 mixed canonical lifecycle states excluded",
    async () => {
      const mixed = [];
      for (const status of ["processing", "failed", "deleting", "recovery"])
        mixed.push(
          await seedFile(c, u1, p1, {
            status: status === "recovery" ? "ready" : status,
            recoveryRequired: status === "recovery",
          }),
        );
      const start = ledger.events.length;
      completed(await controlAsk("Q09-mixed"));
      const scope = ledger.events
        .slice(start)
        .find((event) => event.type === "retrieved").scope;
      assert.equal(scope.files.length, 4);
      // No remote writes were dispatched for these intentionally synthetic markers.
      await db
        .collection("files")
        .deleteMany({ _id: { $in: mixed.map((file) => id(file.id)) } });
    },
  );
  await check(
    "A02.01/Q12 full membership beyond public page and global K12",
    async () => {
      const additions = [];
      for (let index = 0; index < 16; index++)
        additions.push(
          await seedFile(c, u1, p1, {
            status: "ready",
            name: `Structural member ${index}.txt`,
          }),
        );
      const copies = additions.map((file, index) => ({
        id: randomUUID(),
        vector: docs.A.points[0].vector,
        payload: {
          ...docs.B.points[0].payload,
          file_id: file.id,
          revision_id: file.revisionId,
          text: `Controlled member ${index}: annual leave allowance evidence.`,
        },
      }));
      ledger.points.push(...copies.map((point) => point.id));
      await c.save();
      await qdrant.upsert("scope", { points: copies, wait: true });
      const page = await request(`/projects/${p1.id}/files?limit=1`, u1);
      assert.equal(page.body.total, 20);
      assert.notEqual(page.body.files[0].id, docs.A.file.id);
      const start = ledger.events.length;
      completed(await controlAsk("Q12-complete"));
      const scope = ledger.events
        .slice(start)
        .find((event) => event.type === "retrieved").scope;
      assert.equal(scope.files.length, 20);
      const hits = ledger.events
        .slice(start)
        .find((event) => event.type === "retrieved").chunks;
      assert.equal(hits.length, 12);
      const overflow = await seedFile(c, u1, p1, { status: "ready" });
      const before = ledger.events.length;
      assert.equal((await controlAsk("Q12-overflow")).status, 503);
      assert.ok(
        !ledger.events
          .slice(before)
          .some((event) =>
            ["controlledProvider", "vectorQuery"].includes(event.type),
          ),
      );
      await db.collection("files").deleteOne({ _id: id(overflow.id) });
      // Force high markers using the actual selected twelve-source map.
      const high = completed(
        await controlAsk("S10-S12", ask, {
          text: "Selected evidence [S12][S10][S11][S12].",
        }),
      );
      assert.deepEqual(
        high.citations.map((citation) => citation.sourceId),
        ["S12", "S10", "S11"],
      );
      for (const text of [
        "Invalid [S99].",
        "Invalid [S1, S2].",
        "Invalid [S01].",
      ]) {
        const events = decode(
          await controlAsk("malformed-marker", ask, { text }),
        );
        assert.equal(events.at(-1).event, "error");
        assert.ok(!events.some((event) => event.event === "done"));
      }
      const trimmed = decode(
        await controlAsk("trimmed-marker", ask, {
          counts: [20000, 100],
          text: "Trimmed [S12].",
        }),
      );
      assert.equal(trimmed.at(-1).event, "error");
      await qdrant.delete("scope", {
        points: copies.map((point) => point.id),
        wait: true,
      });
      await db
        .collection("files")
        .deleteMany({ _id: { $in: additions.map((file) => id(file.id)) } });
      return {
        members: scope.files.length,
        globalHits: hits.length,
        highSources: high.citations.map((citation) => citation.sourceId),
      };
    },
  );
  await check(
    "A02.04 frozen membership and source names during canonical changes",
    async () => {
      const before = ledger.events.length;
      await configure("snapshot-rename-add", {
        barrier: "embedding",
        text: "Annual leave is 25 days [S1].",
      });
      const running = request(ask, u1, "POST", { question: "annual leave" });
      await waitBarrier(c, "embedding", before);
      const added = await seedFile(c, u1, p1, { status: "ready" });
      await db
        .collection("files")
        .updateOne(
          { _id: id(docs.A.file.id) },
          { $set: { name: "Changed after snapshot.pdf" } },
        );
      await c.command("release");
      const result = completed(await running);
      const selected = ledger.events
        .slice(before)
        .find((event) => event.type === "retrieved");
      assert.equal(selected.scope.files.length, 4);
      assert.equal(
        selected.scope.files.find((file) => file.id === docs.A.file.id).name,
        docs.A.file.name,
      );
      await db
        .collection("files")
        .updateOne(
          { _id: id(docs.A.file.id) },
          { $set: { name: docs.A.file.name } },
        );
      await db.collection("files").deleteOne({ _id: id(added.id) });
      return {
        snapshotNames: selected.scope.files.map((file) => file.name),
        citations: result.citations,
      };
    },
  );
  await check(
    "A02.04 lifecycle/identity rechecks block generation and completion",
    async () => {
      for (const change of [
        { status: "failed" },
        { recoveryRequired: true },
        { revisionId: oid() },
        { project: id(p2.id) },
        { user: id(u2.id) },
        { mimeType: "text/plain" },
      ]) {
        const before = ledger.events.length;
        await configure("snapshot-invalidated", { barrier: "embedding" });
        const running = request(ask, u1, "POST", { question: "annual leave" });
        await waitBarrier(c, "embedding", before);
        const original = await db
          .collection("files")
          .findOne({ _id: id(docs.A.file.id) });
        await db
          .collection("files")
          .updateOne({ _id: original._id }, { $set: change });
        await c.command("release");
        const response = await running;
        await db
          .collection("files")
          .replaceOne({ _id: original._id }, original);
        assert.ok([404, 409, 503].includes(response.status));
        assert.ok(
          !ledger.events
            .slice(before)
            .some(
              (event) =>
                event.type === "controlledProvider" &&
                ["contextCount", "generation"].includes(event.kind),
            ),
        );
      }
      const before = ledger.events.length;
      await configure("terminal-invalidated", {
        barrier: "generationEnd",
        text: "Evidence [S1].",
      });
      const running = request(ask, u1, "POST", { question: "annual leave" });
      await waitBarrier(c, "generationEnd", before);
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
  await check("A02.07 native stream faults and exact abstention", async () => {
    for (const stream of ["incomplete", "truncated"]) {
      const events = decode(
        await controlAsk(`stream-${stream}`, ask, {
          text: "Evidence [S1].",
          stream,
        }),
      );
      assert.equal(events.at(-1).event, "error");
      assert.ok(!events.some((event) => event.event === "done"));
    }
    const result = completed(
      await controlAsk("zero-hit-abstention", ask, { zeroHits: true }),
    );
    assert.equal(result.status, "abstained");
    assert.deepEqual(result.citations, []);
  });

  const transaction = async (input) => {
    const child = fork(
      fileURLToPath(
        new URL("acceptancePlan02Transaction.mjs", import.meta.url),
      ),
      [],
      {
        env: c.config,
        windowsHide: true,
        stdio: ["ignore", "ignore", "ignore", "ipc"],
      },
    );
    let reach;
    const barrier = new Promise((resolve) => {
      reach = resolve;
    });
    const result = new Promise((resolve, reject) => {
      child.on("message", (message) => {
        if (message.barrier) reach();
        if (message.result) resolve(message.result);
      });
      child.once("error", reject);
      child.once("exit", (code) => {
        if (code) reject(Error(`Transaction helper exit ${code}`));
      });
    });
    child.on("message", (message) => {
      if (message.ready) child.send({ run: input });
    });
    return { barrier, result, release: () => child.send({ release: true }) };
  };
  const identities = async () => {
    const file = String(oid()),
      revision = String(oid());
    ledger.files.push(file);
    ledger.revisions.push(revision);
    await c.save();
    return { file, revision };
  };
  await check(
    "A01.05 stable canonical identities across successful transaction retries",
    async () => {
      const parent = await project(
        c,
        u1,
        "Successful transaction retry identities",
      );
      const exact = [await identities(), await identities()];
      const workers = [];
      for (const identity of exact)
        workers.push(
          await transaction({
            user: u1.id,
            project: parent.id,
            ...identity,
            barrier: true,
          }),
        );
      await Promise.all(workers.map((worker) => worker.barrier));
      for (const worker of workers) worker.release();
      const results = await Promise.all(workers.map((worker) => worker.result));
      ledger.events.push({ type: "successfulRetryIdentities", exact, results });
      await c.save();
      assert.ok(results.every((result) => result.status === "PASS"));
      assert.ok(results.some((result) => result.attempts > 1));
      for (let index = 0; index < exact.length; index++) {
        assert.equal(
          await db.collection("files").countDocuments({
            _id: id(exact[index].file),
            revisionId: id(exact[index].revision),
            project: id(parent.id),
          }),
          1,
        );
        for (const created of results[index].creates.flat())
          assert.deepEqual(created, {
            id: exact[index].file,
            revision: exact[index].revision,
          });
      }
      await db
        .collection("files")
        .deleteMany({ _id: { $in: exact.map((value) => id(value.file)) } });
      return { exact, results };
    },
  );
  await check(
    "A01.05 actual replica-set parent write conflict and retry identity",
    async () => {
      const parent = await project(c, u1, "Concurrent capacity");
      for (let index = 0; index < 19; index++)
        await seedFile(c, u1, parent, {
          status: ["ready", "failed", "processing", "deleting"][index % 4],
          recoveryRequired: index === 0,
        });
      const original = await db
        .collection("projects")
        .findOne({ _id: id(parent.id) });
      const first = await transaction({
        user: u1.id,
        project: parent.id,
        ...(await identities()),
        barrier: true,
      });
      const second = await transaction({
        user: u1.id,
        project: parent.id,
        ...(await identities()),
        barrier: true,
      });
      await Promise.all([first.barrier, second.barrier]);
      first.release();
      second.release();
      const results = await Promise.all([first.result, second.result]);
      assert.equal(
        results.filter((result) => result.status === "PASS").length,
        1,
      );
      assert.ok(
        results.some((result) => result.attempts > 1),
        "Actual transaction retry required",
      );
      assert.equal(
        await db.collection("files").countDocuments({ project: id(parent.id) }),
        20,
      );
      const expensive = ledger.events.length;
      await configure("capacity-21st");
      const form = new FormData();
      form.append(
        "file",
        new Blob(["Capacity structural fixture"], { type: "text/plain" }),
        "capacity.txt",
      );
      const rejected = await request(
        `/projects/${parent.id}/files`,
        u1,
        "POST",
        form,
      );
      assert.equal(rejected.status, 409);
      assert.equal(rejected.body.code, "PROJECT_CAPACITY_REACHED");
      assert.ok(
        !ledger.events
          .slice(expensive)
          .some((event) =>
            [
              "controlledProvider",
              "vectorQuery",
              "vectorUpsertSettled",
            ].includes(event.type),
          ),
      );
      const current = await db
        .collection("projects")
        .findOne({ _id: id(parent.id) });
      assert.ok(current.updatedAt > original.updatedAt);
      assert.equal(
        (await request(`/projects/${parent.id}`, u1, "DELETE")).status,
        409,
      );
      // All helper writes settled; these structural rows have never dispatched vectors.
      await db.collection("files").deleteMany({
        project: id(parent.id),
        _id: { $in: ledger.files.map(id) },
      });
      return results;
    },
  );
  await check(
    "A01.05 transaction rollback and settled lost-ack readback",
    async () => {
      const parent = await project(c, u1, "Rollback and readback");
      const original = await db
        .collection("projects")
        .findOne({ _id: id(parent.id) });
      const rollback = await transaction({
        user: u1.id,
        project: parent.id,
        ...(await identities()),
        rollback: true,
      });
      assert.equal((await rollback.result).status, "REJECTED");
      assert.deepEqual(
        await db.collection("projects").findOne({ _id: original._id }),
        original,
      );
      assert.equal(
        await db.collection("files").countDocuments({ project: original._id }),
        0,
      );
      const exact = await identities();
      const ack = await transaction({
        user: u1.id,
        project: parent.id,
        ...exact,
        lostAck: true,
      });
      assert.equal((await ack.result).status, "PASS");
      assert.equal(
        await db.collection("files").countDocuments({
          _id: id(exact.file),
          revisionId: id(exact.revision),
        }),
        1,
      );
      await db.collection("files").deleteOne({ _id: id(exact.file) });
    },
  );
  await check(
    "A01.06 actual upload/delete parent conflict in both winning orders",
    async () => {
      const results = [];
      for (const winner of ["reserve", "delete"]) {
        const parent = await project(c, u1, `Race ${winner}`);
        const exact = await identities();
        const reservation = await transaction({
          action: "reserve",
          user: u1.id,
          project: parent.id,
          ...exact,
          barrier: true,
        });
        const deletion = await transaction({
          action: "delete",
          user: u1.id,
          project: parent.id,
          barrier: true,
        });
        await Promise.all([reservation.barrier, deletion.barrier]);
        const first = winner === "reserve" ? reservation : deletion;
        const second = winner === "reserve" ? deletion : reservation;
        first.release();
        const a = await first.result;
        second.release();
        const b = await second.result;
        ledger.events.push({
          type: "transactionRace",
          winner,
          first: a,
          second: b,
        });
        await c.save();
        assert.equal(a.status, "PASS");
        assert.equal(b.status, "REJECTED");
        const members = await db
          .collection("files")
          .countDocuments({ project: id(parent.id) });
        assert.equal(members, winner === "reserve" ? 1 : 0);
        assert.equal(
          await db
            .collection("projects")
            .countDocuments({ _id: id(parent.id) }),
          winner === "reserve" ? 1 : 0,
        );
        await db.collection("files").deleteMany({ _id: id(exact.file) });
        results.push({ winner, first: a, second: b });
      }
      return results;
    },
  );
  await check(
    "A01.07 actual mixed startup reconciliation and 100/101 global bound",
    async () => {
      await c.stop();
      const recovery = [];
      for (let index = 0; index < 101; index++)
        recovery.push(
          await seedFile(c, u1, index % 2 ? p1 : null, {
            status: "processing",
          }),
        );
      await assert.rejects(c.start());
      await c.stop();
      assert.equal(
        await db.collection("files").countDocuments({
          _id: { $in: recovery.map((file) => id(file.id)) },
          status: "processing",
        }),
        101,
      );
      await db.collection("files").deleteOne({ _id: id(recovery.pop().id) });
      await c.start();
      assert.equal(
        await db.collection("files").countDocuments({
          _id: { $in: recovery.map((file) => id(file.id)) },
          status: "failed",
          recoveryRequired: false,
        }),
        100,
      );
      await db
        .collection("files")
        .deleteMany({ _id: { $in: recovery.map((file) => id(file.id)) } });
      assert.equal((await request(`/projects/${p1.id}`, u1)).status, 200);
      assert.equal(
        (
          await qdrant.count("scope", {
            exact: true,
            filter: pointFilter(u1.id, docs.A.file.id),
          })
        ).count,
        docs.A.points.length,
      );
    },
  );
  await check(
    "A01.06 normal member deletion removes every owned revision",
    async () => {
      const old = {
        ...docs.E.points[0],
        id: randomUUID(),
        payload: { ...docs.E.points[0].payload, revision_id: String(oid()) },
      };
      ledger.points.push(old.id);
      ledger.revisions.push(old.payload.revision_id);
      await c.save();
      await qdrant.upsert("scope", { points: [old], wait: true });
      assert.equal(
        (await request(`/files/${docs.E.file.id}`, u1, "DELETE")).status,
        204,
      );
      assert.equal(
        (
          await qdrant.count("scope", {
            exact: true,
            filter: pointFilter(u1.id, docs.E.file.id),
          })
        ).count,
        0,
      );
      assert.equal(
        await db
          .collection("files")
          .countDocuments({ _id: id(docs.E.file.id) }),
        0,
      );
      assert.equal(
        (await request(`/projects/${p2.id}`, u1, "DELETE")).status,
        204,
      );
    },
  );
  // Admission uses three synthetic owners; all requests use controlled provider responses.
  await check(
    "A02.08 native shared two-user/six-global admission and teardown",
    async () => {
      await configure("admission-held", {
        barrier: "generation",
        stream: "hold",
        text: "Evidence [S1].",
      });
      const first = request(ask, u1, "POST", { question: "annual leave" });
      const began = ledger.events.length;
      await waitBarrier(c, "generation", began - 1);
      // First iterator remains held; second consumes the same user's other slot.
      await c.command("configure", {
        case: "second-held",
        vector: docs.A.points[0].vector,
        barrier: "generation",
        stream: "hold",
        text: "Evidence [S1].",
      });
      const second = request(`/files/${docs.A.file.id}/ask`, u1, "POST", {
        question: "annual leave",
      });
      await pause(500);
      const third = await request(ask, u1, "POST", {
        question: "annual leave",
      });
      assert.equal(third.status, 429);
      // Release both through their independent controlled streams during stop below.
      await c.command("release");
      await Promise.allSettled([first, second]);
      completed(await controlAsk("admission-released"));
      const thirdFile = await seedFile(c, u3, null, { status: "ready" });
      const thirdPoint = {
        ...docs.B.points[0],
        id: randomUUID(),
        payload: {
          ...docs.B.points[0].payload,
          user_id: u3.id,
          file_id: thirdFile.id,
          revision_id: thirdFile.revisionId,
        },
      };
      ledger.points.push(thirdPoint.id);
      await c.save();
      await qdrant.upsert("scope", { points: [thirdPoint], wait: true });
      const probeEmail = `global-${ledger.runId}@example.com`;
      ledger.emails.push(probeEmail);
      await c.save();
      const registeredProbe = await request("/auth/register", null, "POST", {
        name: "Global slot probe",
        email: probeEmail,
        password: "Scope public synthetic passphrase 2026!",
      });
      assert.equal(registeredProbe.status, 201, registeredProbe.text);
      const probeUser = {
        id: registeredProbe.body.user.id,
        token: registeredProbe.body.accessToken,
      };
      const probeProject = await project(
        c,
        probeUser,
        "Global admission probe",
      );
      const requests = [];
      for (const [owner, selector] of [
        [u1, ask],
        [u1, `/files/${docs.A.file.id}/ask`],
        [u2, `/projects/${p3.id}/ask`],
        [u2, `/files/${docs.F.file.id}/ask`],
        [u3, `/files/${thirdFile.id}/ask`],
        [u3, `/files/${thirdFile.id}/ask`],
      ]) {
        const start = ledger.events.length;
        await configure("global-slot-held", {
          barrier: "generation",
          stream: "hold",
          text: "Evidence [S1].",
        });
        requests.push(
          request(selector, owner, "POST", { question: "annual leave" }),
        );
        await waitBarrier(c, "generation", start);
      }
      const seventh = await request(
        `/projects/${probeProject.id}/ask`,
        probeUser,
        "POST",
        { question: "annual leave" },
      );
      assert.equal(seventh.status, 429);
      await c.command("release");
      for (const response of await Promise.all(requests)) completed(response);
      assert.equal(
        (
          await request(`/projects/${probeProject.id}/ask`, probeUser, "POST", {
            question: "annual leave",
          })
        ).status,
        409,
      );
      await qdrant.delete("scope", { points: [thirdPoint.id], wait: true });
      await db.collection("files").deleteOne({ _id: id(thirdFile.id) });
    },
  );
  await check(
    "A02.08 exact sixty-attempt alternating route window",
    async () => {
      const email = `rate-${ledger.runId}@example.com`;
      ledger.emails.push(email);
      await c.save();
      const registered = await request("/auth/register", null, "POST", {
        name: "Rate acceptance",
        email,
        password: "Scope public synthetic passphrase 2026!",
      });
      assert.equal(registered.status, 201, registered.text);
      const user = {
        id: registered.body.user.id,
        token: registered.body.accessToken,
      };
      const empty = await project(c, user, "Rate-only unavailable project");
      const file = await seedFile(c, user, empty);
      const start = ledger.events.length;
      for (let index = 0; index < 60; index++)
        assert.equal(
          (
            await request(
              index % 2 ? `/files/${file.id}/ask` : `/projects/${empty.id}/ask`,
              user,
              "POST",
              { question: "synthetic question" },
            )
          ).status,
          409,
        );
      assert.equal(
        (
          await request(`/projects/${empty.id}/ask`, user, "POST", {
            question: "synthetic question",
          })
        ).status,
        429,
      );
      assert.ok(
        !ledger.events
          .slice(start)
          .some((event) =>
            ["controlledProvider", "vectorQuery"].includes(event.type),
          ),
      );
    },
  );
};
