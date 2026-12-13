import request from "supertest";
import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "@/app";
import Session from "@models/session.model";
import User from "@models/user.model";
import File from "@models/file.model";

import rag from "@services/rag.service";
import { createAccessToken } from "@services/session/utils/token";
import { askLimiter } from "@middlewares/ask.middleware";
import env from "@constants/environment";
import { PROJECT_ABSTENTION_TEXT } from "@constants/rag";

import {
  canonicalStore,
  candidate,
  fileId,
  hit,
  jsonResponse,
  mockWire,
  owner,
  otherOwner,
  providerStream,
  secondId,
  vector,
} from "./fixtures/rag.ts";
import { deferred } from "./fixtures/projectStore.ts";

let store: ReturnType<typeof canonicalStore>;
let token: string;
let wire: ReturnType<typeof mockWire>;
let reply: Parameters<typeof mockWire>[0];
const projectPath = `/api/projects/${secondId}/ask`;
const filePath = `/api/files/${fileId}/ask`;
const ask = (path = projectPath) =>
  request(app)
    .post(path)
    .auth(token, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

beforeEach(async () => {
  store = canonicalStore();
  const parent = store.seedProject();
  store.seed({ project: parent._id });
  token = await createAccessToken(owner, new Types.ObjectId().toHexString());
  askLimiter.resetKey(owner);
  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  reply = (url) => {
    if (url.includes("countTokens")) return jsonResponse({ totalTokens: 100 });
    if (url.includes("batchEmbedContents"))
      return jsonResponse({ embeddings: [{ values: vector() }] });
    if (url.includes("points/query"))
      return jsonResponse({
        result: { points: [hit()] },
        status: "ok",
        time: 0,
      });
    if (url.includes("streamGenerateContent"))
      return providerStream([candidate("Notice is 30 days [S1].", "STOP")]);
    throw new Error("Unexpected external dispatch");
  };
  wire = mockWire((...args) => reply(...args));
});

afterEach(() => vi.unstubAllGlobals());

describe("Project Ask HTTP and shared policy", () => {
  it.each([projectPath, filePath])(
    "uses fixed policy and trusted SSE for %s",
    async (path) => {
      const result = await ask(path).send({ question: "Notice?" });
      expect(result.status).toBe(200);
      expect(result.headers["cache-control"]).toBe("no-cache, no-transform");
      expect(result.text).toContain('event: done\ndata: {"status":"answered"}');
      const query = wire.calls.find((c) =>
        c.url.includes("points/query"),
      )!.body;
      expect(query.limit).toBe(path === projectPath ? 12 : 8);
      expect(query.prefetch).toMatchObject([
        { limit: path === projectPath ? 48 : 32 },
        { limit: path === projectPath ? 48 : 32 },
      ]);
      const generation = wire.calls.find((c) =>
        c.url.includes("streamGenerateContent"),
      )!.body;
      expect(generation.generationConfig).toMatchObject({
        thinkingConfig: {
          thinkingLevel: path === projectPath ? "HIGH" : "MEDIUM",
        },
      });
      expect(
        wire.calls.filter((c) => c.url.includes("batchEmbedContents")),
      ).toHaveLength(1);
      expect(
        wire.calls.filter((c) => c.url.includes("points/query")),
      ).toHaveLength(1);
    },
  );

  it.each([
    {},
    { question: "" },
    { question: "x".repeat(2001) },
    { question: "Notice?", fileIds: [fileId] },
    { question: "Notice?", selector: { kind: "file", fileId } },
    { question: "Notice?", topK: 8 },
    { question: "Notice?", thinkingLevel: "MEDIUM" },
    { question: "Notice?", filters: {} },
    { question: "Notice?", history: [] },
  ])("rejects strict question-only input %j", async (body) => {
    expect((await ask().send(body)).status).toBe(422);
    expect(store.predicates).toHaveLength(0);
    expect(wire.calls).toHaveLength(0);
  });

  it("applies authentication, Origin, JSON, path and query protections", async () => {
    expect(
      (await request(app).post(projectPath).send({ question: "Notice?" }))
        .status,
    ).toBe(401);
    expect(
      (
        await ask()
          .set("Origin", "https://foreign.test")
          .send({ question: "Notice?" })
      ).status,
    ).toBe(403);
    expect(
      (await ask().set("Content-Type", "text/plain").send("Notice?")).status,
    ).toBe(400);
    expect(
      (await ask("/api/projects/invalid/ask").send({ question: "Notice?" }))
        .status,
    ).toBe(422);
    expect(
      (
        await ask(projectPath + "?fileIds=" + fileId).send({
          question: "Notice?",
        })
      ).status,
    ).toBe(422);
    expect(wire.calls).toHaveLength(0);
  });

  it("makes missing/foreign responses identical and rejects empty without dispatch", async () => {
    store.projects[0]!.user = new Types.ObjectId(otherOwner);
    const foreign = await ask().send({ question: "Notice?" });
    store.projects.length = 0;
    const missing = await ask().send({ question: "Notice?" });
    expect(foreign.status).toBe(404);
    expect(foreign.body).toEqual(missing.body);
    store.seedProject();
    store.files.length = 0;
    const empty = await ask().send({ question: "Notice?" });
    expect(empty.status).toBe(409);
    expect(empty.body.code).toBe("PROJECT_NOT_READY");
    expect(wire.calls).toHaveLength(0);
  });

  it.each(["zero hits", "sentinel"])(
    "uses Project abstention for %s",
    async (kind) => {
      const standard = reply;
      reply = (url, ...args) => {
        if (kind === "zero hits" && url.includes("points/query"))
          return jsonResponse({
            result: { points: [] },
            status: "ok",
            time: 0,
          });
        if (kind === "sentinel" && url.includes("streamGenerateContent"))
          return providerStream([
            candidate("[[INSUFF"),
            candidate("ICIENT_EVIDENCE]]", "STOP"),
          ]);
        return standard(url, ...args);
      };
      const result = await ask().send({ question: "Unknown?" });
      expect(result.text).toContain(PROJECT_ABSTENTION_TEXT);
      expect(result.text).toContain('event: citations\ndata: {"citations":[]}');
      expect(result.text).toContain('"status":"abstained"');
      if (kind === "zero hits") expect(wire.calls).toHaveLength(3);
    },
  );

  it.each(["embedding", "context count", "generation", "completion"])(
    "detects mutation at %s boundary",
    async (boundary) => {
      const standard = reply;
      reply = (url, ...args) => {
        if (boundary === "embedding" && url.includes("batchEmbedContents"))
          store.files[0]!.revisionId = new Types.ObjectId();
        if (boundary === "context count" && url.includes("points/query"))
          store.files[0]!.status = "deleting";
        if (
          boundary === "generation" &&
          url.includes("countTokens") &&
          url.includes("gemini-3.8-flash")
        )
          store.files[0]!.recoveryRequired = true;
        if (boundary === "completion" && url.includes("streamGenerateContent"))
          store.projects.length = 0;
        return standard(url, ...args);
      };
      const result = await ask().send({ question: "Notice?" });
      expect(result.text).not.toContain("event: done");
      if (boundary === "embedding")
        expect(wire.calls.some((c) => c.url.includes("points/query"))).toBe(
          false,
        );
      if (boundary === "context count")
        expect(wire.calls.some((c) => c.url.includes("gemini-3.8-flash"))).toBe(
          false,
        );
      if (boundary === "generation")
        expect(
          wire.calls.some((c) => c.url.includes("streamGenerateContent")),
        ).toBe(false);
      if (boundary === "completion")
        expect(result.text).toContain("event: error");
    },
  );

  it("checks deadlines after awaited canonical reads before later dispatch", async () => {
    const original = vi.mocked(File.find).getMockImplementation()!;
    let reads = 0;
    vi.mocked(File.find).mockImplementation(((...args: unknown[]) => {
      const chain = Reflect.apply(original, File, args);
      const lean = chain.lean;
      chain.lean = async () => {
        const rows = await lean();
        if (++reads === 2) {
          const started = Date.now();
          vi.spyOn(Date, "now").mockReturnValue(started + 120001);
        }
        return rows;
      };
      return chain;
    }) as never);
    const result = await ask().send({ question: "Notice?" });
    expect(result.status).toBe(504);
    expect(wire.calls.some((c) => c.url.includes("points/query"))).toBe(false);
  });

  it("shares the 60-attempt limit across alternating routes", async () => {
    for (let i = 0; i < 60; i++)
      expect(
        (await ask(i % 2 ? filePath : projectPath).send({ question: "" }))
          .status,
      ).toBe(422);
    expect((await ask(filePath).send({ question: "Notice?" })).status).toBe(
      429,
    );
    expect((await ask(projectPath).send({ question: "Notice?" })).status).toBe(
      429,
    );
    expect(wire.calls).toHaveLength(0);
  });

  it("shares per-user slots and releases after both preparation failures settle", async () => {
    const gate = deferred();
    vi.spyOn(rag, "ask").mockImplementation(async () => {
      await gate.promise;
      throw new Error("synthetic preparation failure");
    });
    const first = ask()
      .send({ question: "One?" })
      .then((r) => r);
    const second = ask(filePath)
      .send({ question: "Two?" })
      .then((r) => r);
    await vi.waitFor(() => expect(rag.ask).toHaveBeenCalledTimes(2));
    try {
      expect((await ask().send({ question: "Three?" })).status).toBe(429);
    } finally {
      gate.resolve();
    }
    expect((await first).status).toBe(500);
    expect((await second).status).toBe(500);
    expect((await ask().send({ question: "After?" })).status).toBe(500);
    expect(rag.ask).toHaveBeenCalledTimes(3);
  });

  it("never expands a member File Ask to sibling evidence", async () => {
    store.seed({ _id: new Types.ObjectId(), project: store.projects[0]!._id });
    const result = await ask(filePath).send({ question: "Notice?" });
    expect(result.status).toBe(200);
    const filter = wire.calls.find((c) => c.url.includes("points/query"))!.body
      .filter as { must: unknown[] };
    expect(filter.must[1]).toEqual({
      should: [
        {
          must: [
            { key: "file_id", match: { value: fileId } },
            {
              key: "revision_id",
              match: { value: String(store.files[0]!.revisionId) },
            },
          ],
        },
      ],
    });
  });
  it("shares six global slots across alternating File and Project routes", async () => {
    const gate = deferred();
    vi.spyOn(rag, "ask").mockImplementation(async () => {
      await gate.promise;
      throw new Error("synthetic global teardown");
    });
    const pending = [];
    for (let index = 0; index < 6; index++) {
      const uid = new Types.ObjectId().toHexString();
      const access = await createAccessToken(
        uid,
        new Types.ObjectId().toHexString(),
      );
      pending.push(
        request(app)
          .post(index % 2 ? filePath : projectPath)
          .auth(access, { type: "bearer" })
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
          .send({ question: "Global?" })
          .then((response) => response),
      );
    }
    await vi.waitFor(() => expect(rag.ask).toHaveBeenCalledTimes(6));
    try {
      expect((await ask().send({ question: "Seventh?" })).status).toBe(429);
    } finally {
      gate.resolve();
      await Promise.all(pending);
    }
    expect((await ask(filePath).send({ question: "After?" })).status).toBe(500);
    expect(rag.ask).toHaveBeenCalledTimes(7);
  });
});
