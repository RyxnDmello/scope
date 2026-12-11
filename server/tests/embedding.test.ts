import { afterEach, describe, expect, it, vi } from "vitest";

import embedDocuments from "@services/embedding/embedDocuments";

import { createOperation } from "@utils/operation";

const vector = () =>
  Array.from({ length: 768 }, (_, index) => (index === 0 ? 1 : 0));

const bodies: { url: string; body: Record<string, unknown> }[] = [];

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

afterEach(() => {
  vi.unstubAllGlobals();
  bodies.length = 0;
});

const wire = (
  reply: (
    url: string,
    body: Record<string, unknown>,
  ) => Response | Promise<Response>,
) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      bodies.push({ url, body });

      return reply(url, body);
    }),
  );
};

const run = async (texts = ["First evidence", "Second evidence"]) => {
  const operation = createOperation(5000);

  try {
    return await embedDocuments(texts, operation);
  } finally {
    operation.dispose();
  }
};

describe("actual Gemini SDK at a mocked HTTP boundary", () => {
  it("counts exact content then sends ordered document requests in the approved space", async () => {
    wire((url) =>
      response(
        url.includes("countTokens")
          ? { totalTokens: 10 }
          : { embeddings: [{ values: vector() }, { values: vector() }] },
      ),
    );

    expect(await run()).toHaveLength(2);
    expect(bodies).toHaveLength(3);
    expect(bodies[0]?.url).toContain("models/gemini-embedding-001:countTokens");
    expect(bodies[0]?.body.contents).toEqual([
      { role: "user", parts: [{ text: "First evidence" }] },
    ]);

    const batch = bodies[2]!;

    expect(batch.url).toContain(
      "models/gemini-embedding-001:batchEmbedContents",
    );
    expect(batch.body.requests).toEqual(
      ["First evidence", "Second evidence"].map((text) => ({
        model: "models/gemini-embedding-001",
        content: { role: "user", parts: [{ text }] },
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: 768,
      })),
    );
    expect(JSON.stringify(batch.body)).not.toContain("autoTruncate");
  });
  it.each([{}, { totalTokens: 2001 }, { totalTokens: -1 }])(
    "fails closed on unavailable/overflow provider sizing",
    async (count) => {
      wire(() => response(count));

      await expect(run()).rejects.toMatchObject({
        code: "DOCUMENT_EXTRACTION_FAILED",
      });
      expect(bodies).toHaveLength(1);
    },
  );
  it.each([
    [[]],
    [[{ values: [1] }]],
    [[{ values: Array(768).fill(0) }]],
    [[{ values: Array(768).fill(null) }]],
  ])("rejects invalid vector responses", async (embeddings) => {
    wire((url) =>
      response(
        url.includes("countTokens") ? { totalTokens: 10 } : { embeddings },
      ),
    );

    await expect(run(["one"])).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
  });
  it("retries transient errors at most twice with identical ordered inputs", async () => {
    wire((url) =>
      url.includes("countTokens")
        ? response({ totalTokens: 10 })
        : response(
            {
              error: { message: "synthetic", code: 503, status: "UNAVAILABLE" },
            },
            503,
          ),
    );

    await expect(run(["one"])).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });

    const attempts = bodies.filter(({ url }) =>
      url.includes("batchEmbedContents"),
    );

    expect(attempts).toHaveLength(3);
    expect(
      attempts.every(
        ({ body }) =>
          JSON.stringify(body) === JSON.stringify(attempts[0]?.body),
      ),
    ).toBe(true);
  });
  it("does not retry permanent provider errors", async () => {
    wire((url) =>
      url.includes("countTokens")
        ? response({ totalTokens: 10 })
        : response({ error: { code: 400, message: "synthetic" } }, 400),
    );

    await expect(run(["one"])).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
    expect(bodies).toHaveLength(2);
  });
  it("awaits outstanding provider work and discards its late result after abort", async () => {
    const operation = createOperation(5000);
    let finish: ((value: Response) => void) | undefined;
    wire((url) =>
      url.includes("countTokens")
        ? response({ totalTokens: 10 })
        : new Promise<Response>((resolve) => {
            finish = resolve;
          }),
    );
    const pending = embedDocuments(["one"], operation);
    await vi.waitFor(() => expect(finish).toBeTypeOf("function"));

    operation.abort();
    finish!(response({ embeddings: [{ values: vector() }] }));

    await expect(pending).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });

    operation.dispose();
  });
});
