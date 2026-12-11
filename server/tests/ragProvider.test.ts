import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { gemini } from "@config/gemini.config";

import embedQuery from "@services/embedding/embedQuery";
import buildContext from "@services/rag/buildContext";
import generate from "@services/rag/generate";

import {
  ABSTENTION_SENTINEL,
  MAX_ANSWER_BYTES,
  SYSTEM_INSTRUCTION,
} from "@constants/rag";

import { createOperation } from "@utils/operation";

import {
  canonicalStore,
  candidate,
  citation,
  evidence,
  jsonResponse,
  mockWire,
  providerStream,
  scope,
  vector,
} from "./fixtures/rag.ts";

let operation: ReturnType<typeof createOperation>;

beforeEach(() => {
  operation = createOperation(10000);
});

afterEach(() => {
  operation.dispose();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("actual Gemini query embedding wire", () => {
  it("counts one question then sends locked task/model/dimensions with no SDK retries", async () => {
    const wire = mockWire((url) =>
      jsonResponse(
        url.includes("countTokens")
          ? { totalTokens: 10 }
          : { embeddings: [{ values: vector() }] },
      ),
    );

    expect(await embedQuery("Notice?", operation)).toEqual(vector());
    expect(wire.calls).toHaveLength(2);
    expect(wire.calls[0]?.url).toContain("gemini-embedding-001:countTokens");
    expect(wire.calls[0]?.body).toEqual({
      contents: [{ role: "user", parts: [{ text: "Notice?" }] }],
    });
    expect(wire.calls[1]?.body).toMatchObject({
      requests: [
        {
          model: "models/gemini-embedding-001",
          taskType: "RETRIEVAL_QUERY",
          outputDimensionality: 768,
        },
      ],
    });
    expect(wire.calls[1]?.init?.signal).toBeDefined();
  });

  it.each([undefined, 0, -1, 1.5, "10", 2001])(
    "rejects invalid/oversized count %j before embedding",
    async (totalTokens) => {
      const wire = mockWire(() => jsonResponse({ totalTokens }));

      await expect(embedQuery("Question", operation)).rejects.toMatchObject({
        code:
          totalTokens === 2001 ? "VALIDATION_ERROR" : "AI_PROVIDER_UNAVAILABLE",
      });
      expect(wire.calls).toHaveLength(1);
    },
  );

  it.each(
    [
      [],
      [{}],
      [{ values: [] }],
      [{ values: Array(768).fill(0) }],
      [{ values: [1] }],
      [{ values: vector() }, { values: vector() }],
      [{ values: [...vector().slice(1), null] }],
    ].map((embeddings) => ({ embeddings })),
  )("rejects malformed embedding %#", async ({ embeddings }) => {
    mockWire((url) =>
      jsonResponse(
        url.includes("countTokens") ? { totalTokens: 10 } : { embeddings },
      ),
    );

    await expect(embedQuery("Question", operation)).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
  });

  it("retries only transient embedding errors at most twice", async () => {
    let attempts = 0;
    mockWire((url) => {
      if (url.includes("countTokens")) {
        return jsonResponse({ totalTokens: 10 });
      }

      attempts++;

      return jsonResponse({ error: { code: 503, message: "synthetic" } }, 503);
    });
    const pending = embedQuery("Question", operation);
    const assertion = expect(pending).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });

    await assertion;
    expect(attempts).toBe(3);
  });

  it("does not retry permanent errors or count failures", async () => {
    const wire = mockWire(() =>
      jsonResponse({ error: { code: 400, message: "synthetic" } }, 400),
    );

    await expect(embedQuery("Question", operation)).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
    expect(wire.calls).toHaveLength(1);
  });

  it("does not retry a permanent embedding rejection after valid counting", async () => {
    const wire = mockWire((url) =>
      url.includes("countTokens")
        ? jsonResponse({ totalTokens: 10 })
        : jsonResponse({ error: { code: 400, message: "synthetic" } }, 400),
    );

    await expect(embedQuery("Question", operation)).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
    expect(wire.calls).toHaveLength(2);
  });

  it("awaits late counted work and discards results after cancellation", async () => {
    let settle!: (response: Response) => void;
    const wire = mockWire(
      () =>
        new Promise((resolve) => {
          settle = resolve;
        }),
    );
    const pending = embedQuery("Question", operation);
    const assertion = expect(pending).rejects.toMatchObject({
      code: "OPERATION_TIMEOUT",
    });
    await vi.waitFor(() => expect(wire.calls).toHaveLength(1));
    operation.abort();
    settle(jsonResponse({ totalTokens: 10 }));

    await assertion;
    expect(wire.calls).toHaveLength(1);
  });
});

describe("complete input sizing using the installed Developer API adapter", () => {
  it("counts instructions plus the exact encoded data and reserves conservative headroom", async () => {
    canonicalStore().seed();
    const wire = mockWire(() => jsonResponse({ totalTokens: 15000 }));
    const context = await buildContext(
      scope,
      'Question? "sources": []',
      [evidence()],
      operation,
    );

    expect(context.sources).toEqual([citation]);
    expect(wire.calls[0]?.body).toEqual({
      contents: [
        {
          role: "user",
          parts: [{ text: SYSTEM_INSTRUCTION }, { text: context.contents }],
        },
      ],
    });
    expect(JSON.parse(context.contents).question).toBe(
      'Question? "sources": []',
    );
    expect(wire.calls[0]?.body).not.toHaveProperty("systemInstruction");
  });

  it("removes whole trailing chunks, recounts and regenerates matching source IDs", async () => {
    canonicalStore().seed();
    let counts = 0;
    const wire = mockWire(() =>
      jsonResponse({ totalTokens: ++counts === 1 ? 16000 : 100 }),
    );
    const context = await buildContext(
      scope,
      "Question",
      [
        evidence(),
        {
          ...evidence(),
          chunkId: "9b139f5b-65ce-47d9-b970-7cdcc2f70002",
          text: "Lower ranked",
        },
      ],
      operation,
    );

    expect(wire.calls).toHaveLength(2);
    expect(context.sources).toEqual([citation]);
    expect(context.contents).not.toContain("Lower ranked");
  });

  it("fails boundedly when no evidence-bearing request fits", async () => {
    canonicalStore().seed();
    const wire = mockWire(() => jsonResponse({ totalTokens: 20000 }));

    await expect(
      buildContext(scope, "Question", [evidence()], operation),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(wire.calls).toHaveLength(2);
  });

  it.each([{}, { totalTokens: 0 }, { totalTokens: -1 }, { totalTokens: 1.5 }])(
    "fails closed for invalid counting %j",
    async (count) => {
      canonicalStore().seed();
      mockWire(() => jsonResponse(count));

      await expect(
        buildContext(scope, "Question", [evidence()], operation),
      ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
    },
  );

  it("rechecks lifecycle before disclosing evidence to counting", async () => {
    canonicalStore().seed({ recoveryRequired: true });
    const wire = mockWire(() => {
      throw new Error("Must not disclose");
    });

    await expect(
      buildContext(scope, "Question", [evidence()], operation),
    ).rejects.toMatchObject({ code: "FILE_NOT_READY" });
    expect(wire.calls).toHaveLength(0);
  });

  it("rejects local context overflow without counting or truncating", async () => {
    canonicalStore().seed();
    const wire = mockWire(() => {
      throw new Error("Must not disclose");
    });

    await expect(
      buildContext(
        scope,
        "Question",
        [{ ...evidence(), text: "x".repeat(1024 * 1024) }],
        operation,
      ),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(wire.calls).toHaveLength(0);
  });
});

describe("actual SDK generation stream and completion protocol", () => {
  const context = {
    contents: JSON.stringify({ question: "Notice?", sources: [citation] }),
    sources: [citation],
  };
  const collect = async (
    chunks: unknown[],
    level: "MEDIUM" | "HIGH" = "MEDIUM",
  ) => {
    const wire = mockWire(() => providerStream(chunks));
    const events = [];

    for await (const event of generate(context, level, operation)) {
      events.push(event);
    }

    return { events, ...wire };
  };

  it.each(["MEDIUM", "HIGH"] as const)(
    "uses locked model and explicit %s with no tools/history/retry/continuation",
    async (level) => {
      const { calls, events } = await collect(
        [
          candidate("Notice is "),
          candidate("30 days. [S"),
          candidate("1]", "STOP"),
          { usageMetadata: { totalTokenCount: 12 } },
        ],
        level,
      );

      expect(calls).toHaveLength(1);
      expect(calls[0]?.url).toContain("gemini-3.8-flash:streamGenerateContent");
      expect(calls[0]?.body).toMatchObject({
        contents: [{ role: "user", parts: [{ text: context.contents }] }],
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        generationConfig: {
          candidateCount: 1,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingLevel: level, includeThoughts: false },
        },
      });
      expect(calls[0]?.body).not.toHaveProperty("tools");
      expect(events.filter((event) => event.type === "delta")).toEqual([
        { type: "delta", text: "Notice is " },
        { type: "delta", text: "30 days. [S" },
        { type: "delta", text: "1]" },
      ]);
      expect(events.at(-1)).toEqual({
        type: "complete",
        outcome: { status: "answered", citations: [citation] },
      });
    },
  );

  it("completes a cited partial answer without converting missing evidence to abstention", async () => {
    const supported = "The notice period is 30 days [S1]. ";
    const unavailable =
      "The supplied evidence does not establish the renewal fee.";

    const { events } = await collect([
      candidate(supported),
      candidate(unavailable, "STOP"),
    ]);

    expect(events.filter((event) => event.type === "delta")).toEqual([
      { type: "delta", text: supported },
      { type: "delta", text: unavailable },
    ]);
    expect(events.at(-1)).toEqual({
      type: "complete",
      outcome: { status: "answered", citations: [citation] },
    });
  });

  it("withholds every fragmented sentinel byte until validated abstention", async () => {
    const { events } = await collect(
      [...ABSTENTION_SENTINEL].map((text, index) =>
        candidate(
          text,
          index === ABSTENTION_SENTINEL.length - 1 ? "STOP" : undefined,
        ),
      ),
    );

    expect(JSON.stringify(events)).not.toContain(ABSTENTION_SENTINEL);
    expect(events.at(-1)).toEqual({
      type: "complete",
      outcome: { status: "abstained", citations: [] },
    });
  });

  it.each(
    [
      [],
      [candidate("Answer [S1]")],
      [candidate("Answer [S1]", "MAX_TOKENS")],
      [candidate("Answer [S1]", "SAFETY")],
      [candidate("No citation", "STOP")],
      [candidate("Answer [S2]", "STOP")],
      [candidate("", "STOP")],
      [candidate("Answer " + ABSTENTION_SENTINEL, "STOP")],
      [candidate(ABSTENTION_SENTINEL + " extra", "STOP")],
      [candidate("[[INSUFFICIENT_EVIDENC]]", "STOP")],
      [{ promptFeedback: { blockReason: "SAFETY" } }],
      [
        {
          candidates: [
            {
              content: { parts: [{ functionCall: { name: "unsafe" } }] },
              finishReason: "STOP",
            },
          ],
        },
      ],
    ].map((chunks) => ({ chunks })),
  )("rejects invalid, blocked or incomplete output %#", async ({ chunks }) => {
    await expect(collect(chunks)).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
    });
  });

  it("rejects output overflow and malformed multiple candidates", async () => {
    await expect(
      collect([candidate("x".repeat(MAX_ANSWER_BYTES + 1), "STOP")]),
    ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
    await expect(
      collect([{ candidates: [{ index: 0 }, { index: 1 }] }]),
    ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
  });

  it("cancels a blocked producer through the actual SDK signal without retrying", async () => {
    let cancelled = false;
    const wire = mockWire(
      (_url, _body, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => {
              cancelled = true;
              reject(new DOMException("synthetic", "AbortError"));
            },
            { once: true },
          );
        }),
    );
    const pending = generate(context, "MEDIUM", operation).next();
    const assertion = expect(pending).rejects.toMatchObject({
      code: "OPERATION_TIMEOUT",
    });
    await vi.waitFor(() => expect(wire.calls).toHaveLength(1));
    operation.abort();

    await assertion;
    expect(cancelled).toBe(true);
    expect(wire.calls).toHaveLength(1);
  });

  it("requires normal finish plus iterator termination and suppresses thoughts", async () => {
    const { events } = await collect([
      {
        candidates: [
          {
            content: {
              role: "model",
              parts: [{ text: "hidden thought", thought: true }],
            },
          },
        ],
      },
      candidate("Answer [S1]", "STOP"),
    ]);

    expect(JSON.stringify(events)).not.toContain("hidden thought");
    await expect(
      collect([candidate("Answer [S1]", "STOP"), candidate("More")]),
    ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
  });

  it("rejects a fragmented incomplete sentinel after ordinary cited text", async () => {
    await expect(
      collect([candidate("Fact [S1] "), candidate("[[INSUFF", "STOP")]),
    ).rejects.toMatchObject({ code: "AI_PROVIDER_UNAVAILABLE" });
  });

  it("uses the remaining total budget rather than the 30-second embedding timeout", async () => {
    const longer = createOperation(120000);
    const invocation = vi.spyOn(gemini().models, "generateContentStream");
    mockWire(() => providerStream([candidate("Fact [S1]", "STOP")]));

    try {
      for await (const _event of generate(context, "MEDIUM", longer)) {
        // Fully consume the real SDK iterator, including its terminal response.
      }

      const config = invocation.mock.calls[0]?.[0].config;
      expect(config?.httpOptions?.timeout).toBeGreaterThan(30000);
      expect(config?.httpOptions?.timeout).toBeLessThanOrEqual(120000);
      expect(config?.httpOptions?.retryOptions?.attempts).toBe(1);
      expect(config?.automaticContinuation).toBe(false);
      expect(config?.thinkingConfig?.includeThoughts).toBe(false);
    } finally {
      longer.dispose();
    }
  });
});
