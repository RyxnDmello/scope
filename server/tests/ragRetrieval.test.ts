import { afterEach, describe, expect, it, vi } from "vitest";

import retrieve from "@services/vector/retrieve";

import { createOperation } from "@utils/operation";

import {
  hit,
  mockWire,
  jsonResponse,
  otherOwner,
  scope,
  secondId,
  secondRevision,
  vector,
} from "./fixtures/rag.ts";

afterEach(() => vi.unstubAllGlobals());

const run = async (points: unknown[], topK = 8, current = scope) => {
  const wire = mockWire(() =>
    jsonResponse({ result: { points }, status: "ok", time: 0 }),
  );
  const operation = createOperation(5000);

  try {
    const result = await retrieve(
      current,
      vector(),
      "What is the notice period?",
      topK,
      operation,
    );

    return { result, ...wire };
  } finally {
    operation.dispose();
  }
};

describe("actual Qdrant Query Points SDK serialization and response boundary", () => {
  it("sends one global exact paired filter, selected payload and no vectors/threshold", async () => {
    const current = {
      ...scope,
      files: [
        ...scope.files,
        { ...scope.files[0]!, id: secondId, revisionId: secondRevision },
      ],
    };
    const { calls, result } = await run([hit()], 12, current);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toContain(
      "/collections/document_chunks/points/query",
    );
    expect(calls[0]?.body).toMatchObject({
      limit: 12,
      with_vector: false,
      filter: {
        must: [
          { key: "user_id", match: { value: scope.userId } },
          {
            should: current.files.map((file) => ({
              must: [
                { key: "file_id", match: { value: file.id } },
                { key: "revision_id", match: { value: file.revisionId } },
              ],
            })),
          },
        ],
      },
    });
    expect(calls[0]?.body.with_payload).toEqual([
      "user_id",
      "file_id",
      "revision_id",
      "chunk_index",
      "page_start",
      "page_end",
      "content_type",
      "text",
    ]);
    expect(calls[0]?.body).not.toHaveProperty("score_threshold");
    expect(calls[0]?.body.query).toEqual({ rrf: { k: 2, weights: [1, 1] } });
    expect(calls[0]?.body.prefetch).toEqual([
      { query: vector(), filter: calls[0]?.body.filter, limit: 48 },
      {
        query: {
          text: {
            query: "What is the notice period?",
            scoring: { bm25: { k: 1.2, b: 0.75 } },
          },
        },
        using: "text",
        filter: calls[0]?.body.filter,
        limit: 48,
      },
    ]);
    expect(result[0]?.file.name).toBe("Agreement.txt");
  });

  it.each([
    { user_id: otherOwner },
    { file_id: secondId },
    { revision_id: secondRevision },
    { chunk_index: -1 },
    { chunk_index: 1000 },
    { text: " " },
    { text: "x".repeat(65537) },
    { page_start: 1 },
    { content_type: "image" },
    { page_end: 301 },
  ])("fails the entire result for invalid payload %j", async (change) => {
    const point = hit();

    await expect(
      run([
        hit(),
        {
          ...point,
          id: "9b139f5b-65ce-47d9-b970-7cdcc2f70002",
          payload: { ...point.payload, ...change },
        },
      ]),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });

  it.each([{ id: "invalid" }, { score: null }, { payload: null }])(
    "rejects malformed point %j",
    async (change) => {
      await expect(run([{ ...hit(), ...change }])).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
    },
  );

  it("deduplicates identical points and rejects conflicting duplicate identity", async () => {
    expect((await run([hit(), hit()])).result).toHaveLength(1);
    await expect(
      run([
        hit(),
        { ...hit(), payload: { ...hit().payload, text: "conflict" } },
      ]),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });

  it("rejects too many results and permits valid zero hits", async () => {
    await expect(run([hit(), hit()], 1)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect((await run([])).result).toEqual([]);
  });

  it("rejects a wrong pair even when each identifier independently belongs to scope", async () => {
    const current = {
      ...scope,
      files: [
        ...scope.files,
        { ...scope.files[0]!, id: secondId, revisionId: secondRevision },
      ],
    };
    const wrong = {
      ...hit(),
      score: 1,
      payload: { ...hit().payload, file_id: secondId },
    };

    await expect(run([wrong], 12, current)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
  });

  it("validates physical PDF pages using canonical MIME rather than payload claims", async () => {
    const current = {
      ...scope,
      files: [{ ...scope.files[0]!, mimeType: "application/pdf" as const }],
    };
    const point = {
      ...hit(),
      payload: { ...hit().payload, page_start: 12, page_end: 13 },
    };

    expect((await run([point], 8, current)).result[0]).toMatchObject({
      pageStart: 12,
      pageEnd: 13,
    });
    await expect(run([hit()], 8, current)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    await expect(
      run(
        [{ ...point, payload: { ...point.payload, page_end: 11 } }],
        8,
        current,
      ),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });

  it("rejects empty scope, invalid K and malformed vectors without dispatch", async () => {
    const wire = mockWire(() => {
      throw new Error("Unexpected dispatch");
    });
    const operation = createOperation(5000);

    try {
      await expect(
        retrieve({ ...scope, files: [] }, vector(), "Question", 8, operation),
      ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await expect(
        retrieve(scope, vector(), "Question", 13, operation),
      ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await expect(
        retrieve(scope, Array(768).fill(0), "Question", 8, operation),
      ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      expect(wire.calls).toHaveLength(0);
    } finally {
      operation.dispose();
    }
  });

  it("bounds both file candidate branches to 32", async () => {
    const { calls } = await run([hit()]);

    expect(calls[0]?.body.limit).toBe(8);
    expect(calls[0]?.body.prefetch).toHaveLength(2);
    for (const branch of calls[0]?.body.prefetch as {
      limit: number;
      filter: unknown;
    }[]) {
      expect(branch.limit).toBe(32);
      expect(branch.filter).toEqual(calls[0]?.body.filter);
    }
  });

  it.each(["", " ", "x".repeat(2001)])(
    "rejects invalid lexical input before dispatch",
    async (question) => {
      const wire = mockWire(() => {
        throw new Error("Unexpected dispatch");
      });
      const operation = createOperation(5000);

      try {
        await expect(
          retrieve(scope, vector(), question, 8, operation),
        ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
        expect(wire.calls).toHaveLength(0);
      } finally {
        operation.dispose();
      }
    },
  );

  it("fails closed on unavailable BM25 instead of issuing a dense fallback", async () => {
    const wire = mockWire(() =>
      jsonResponse({ status: { error: "missing text index" } }, 400),
    );
    const operation = createOperation(5000);

    try {
      await expect(
        retrieve(scope, vector(), "Question", 8, operation),
      ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
      expect(wire.calls).toHaveLength(1);
    } finally {
      operation.dispose();
    }
  });
});
