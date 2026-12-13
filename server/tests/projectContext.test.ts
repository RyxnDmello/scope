import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import rag from "@services/rag.service";

import { MAX_CONTEXT_BYTES, SYSTEM_INSTRUCTION } from "@constants/rag";

import { createOperation } from "@utils/operation";

import {
  canonicalStore,
  candidate,
  fileId,
  hit,
  jsonResponse,
  mockWire,
  owner,
  providerStream,
  secondId,
  vector,
} from "./fixtures/rag.ts";

let store: ReturnType<typeof canonicalStore>;
let operation: ReturnType<typeof createOperation>;
let reply: Parameters<typeof mockWire>[0];
let wire: ReturnType<typeof mockWire>;
type Point = Omit<ReturnType<typeof hit>, "payload"> & {
  payload: Omit<
    ReturnType<typeof hit>["payload"],
    "page_start" | "page_end"
  > & {
    page_start: number | null;
    page_end: number | null;
  };
};
let points: Point[];

beforeEach(() => {
  store = canonicalStore();
  const parent = store.seedProject();
  store.seed({
    project: parent._id,
    mimeType: "application/pdf",
    name: "Policy.pdf",
  });
  store.seed({
    _id: new Types.ObjectId(),
    project: parent._id,
    name: "Benefits.txt",
    revisionId: new Types.ObjectId(),
  });
  points = Array.from({ length: 12 }, (_, index) => {
    const row = store.files[index % 2]!;
    return {
      ...hit(),
      id: `9b139f5b-65ce-47d9-b970-${String(index + 1).padStart(12, "0")}`,
      payload: {
        ...hit().payload,
        file_id: String(row._id),
        revision_id: String(row.revisionId),
        chunk_index: Math.floor(index / 2),
        page_start: index % 2 ? null : 1,
        page_end: index % 2 ? null : 1,
        text:
          index % 2
            ? "Unused leave expires March 31."
            : "Annual leave allowance: 25 days.",
      },
    };
  });
  operation = createOperation(10000);
  reply = (url) => {
    if (url.includes("countTokens")) return jsonResponse({ totalTokens: 100 });
    if (url.includes("batchEmbedContents"))
      return jsonResponse({ embeddings: [{ values: vector() }] });
    if (url.includes("points/query"))
      return jsonResponse({ result: { points }, status: "ok", time: 0 });
    if (url.includes("streamGenerateContent"))
      return providerStream([
        candidate("25 days [S1"),
        candidate("1], March 31 [S12][S10].", "STOP"),
      ]);
    throw new Error("Unexpected external dispatch");
  };
  wire = mockWire((...args) => reply(...args));
});

afterEach(() => {
  operation.dispose();
  vi.unstubAllGlobals();
});

const run = async () => {
  const iterator = await rag.ask({
    userId: owner,
    selector: { kind: "project", projectId: secondId },
    question: "Allowance and expiry?",
    topK: 12,
    thinkingLevel: "HIGH",
    operation,
  });
  const events = [];
  for await (const event of iterator) events.push(event);
  return events;
};

describe("Project global context and selected provenance", () => {
  it("keeps global order and resolves fragmented S10–S12 with mixed PDF/TXT provenance", async () => {
    const events = await run();
    const terminal = events.at(-1)!;
    expect(terminal.type).toBe("complete");
    if (terminal.type !== "complete") throw new Error("Missing completion");
    expect(terminal.outcome.citations.map((c) => c.sourceId)).toEqual([
      "S11",
      "S12",
      "S10",
    ]);
    expect(terminal.outcome.citations[0]).toMatchObject({
      fileId,
      fileName: "Policy.pdf",
      pageStart: 1,
      pageEnd: 1,
    });
    expect(terminal.outcome.citations[1]).toMatchObject({
      fileName: "Benefits.txt",
      pageStart: null,
      pageEnd: null,
    });
    expect(
      wire.calls.filter((c) => c.url.includes("points/query")),
    ).toHaveLength(1);
    const generation = wire.calls.find((c) =>
      c.url.includes("streamGenerateContent"),
    )!;
    const contents = generation.body.contents as {
      parts: { text: string }[];
    }[];
    const data = JSON.parse(contents[0]!.parts[0]!.text);
    expect(data.sources.map((s: { sourceId: string }) => s.sourceId)).toEqual(
      Array.from({ length: 12 }, (_, i) => `S${i + 1}`),
    );
  });

  it("drops a whole twelfth chunk and rejects its now-unselected marker", async () => {
    const standard = reply;
    let counts = 0;
    reply = (url, ...args) => {
      if (url.includes("gemini-3.8-flash:countTokens"))
        return jsonResponse({ totalTokens: ++counts === 1 ? 16000 : 100 });
      return standard(url, ...args);
    };
    await expect(run()).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
    expect(counts).toBe(2);
    const generation = wire.calls.find((c) =>
      c.url.includes("streamGenerateContent"),
    )!.body;
    const data = JSON.parse(
      (generation.contents as { parts: { text: string }[] }[])[0]!.parts[0]!
        .text,
    );
    expect(data.sources).toHaveLength(11);
    expect(data.sources.at(-1).sourceId).toBe("S11");
  });

  it("rechecks before a second evidence count after whole-chunk trimming", async () => {
    const standard = reply;
    reply = (url, ...args) => {
      if (url.includes("gemini-3.8-flash:countTokens")) {
        store.files[0]!.status = "deleting";
        return jsonResponse({ totalTokens: 16000 });
      }
      return standard(url, ...args);
    };
    await expect(run()).rejects.toMatchObject({ code: "FILE_NOT_READY" });
    expect(
      wire.calls.filter((c) => c.url.includes("gemini-3.8-flash:countTokens")),
    ).toHaveLength(1);
    expect(
      wire.calls.some((c) => c.url.includes("streamGenerateContent")),
    ).toBe(false);
  });

  it("retains snapshot names and ignores a new eligible member during query work", async () => {
    const standard = reply;
    reply = (url, ...args) => {
      if (url.includes("batchEmbedContents")) {
        store.files[0]!.name = "Renamed.pdf";
        store.seed({
          _id: new Types.ObjectId(),
          project: store.projects[0]!._id,
          name: "New.txt",
        });
      }
      return standard(url, ...args);
    };
    const events = await run();
    const terminal = events.at(-1)!;
    if (terminal.type !== "complete") throw new Error("Missing completion");
    expect(terminal.outcome.citations[0]!.fileName).toBe("Policy.pdf");
    const query = wire.calls.find((c) => c.url.includes("points/query"))!.body;
    expect(JSON.stringify(query.filter)).not.toContain(
      String(store.files[2]!._id),
    );
  });

  it("fails closed for a cross-pair hit before evidence counting", async () => {
    points[0]!.payload.revision_id = String(store.files[1]!.revisionId);
    await expect(run()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(wire.calls.some((c) => c.url.includes("gemini-3.8-flash"))).toBe(
      false,
    );
  });

  it("rejects oversized twelve-source serialization without increasing limits", async () => {
    for (const point of points) point.payload.text = "\u0000".repeat(64 * 1024);
    await expect(run()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(wire.calls.some((c) => c.url.includes("gemini-3.8-flash"))).toBe(
      false,
    );
    expect(MAX_CONTEXT_BYTES).toBe(1024 * 1024);
    expect(Buffer.byteLength(SYSTEM_INSTRUCTION)).toBeLessThan(
      MAX_CONTEXT_BYTES,
    );
  });

  it("cannot cite S9 through the individual member File entry", async () => {
    points = points.filter((p) => p.payload.file_id === fileId);
    const standard = reply;
    reply = (url, ...args) =>
      url.includes("streamGenerateContent")
        ? providerStream([candidate("Unsupported source [S9]", "STOP")])
        : standard(url, ...args);
    const events = await rag.ask({
      userId: owner,
      selector: { kind: "file", fileId },
      question: "Notice?",
      topK: 8,
      thinkingLevel: "MEDIUM",
      operation,
    });
    await expect(
      (async () => {
        for await (const event of events) void event;
      })(),
    ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
  });
});
