import { describe, expect, it, vi } from "vitest";

import ragService from "@services/rag.service";
import fileService from "@services/file.service";

import { createSseParser, MAX_FRAME_BYTES } from "@utils/parseSse";

import {
  citation,
  file,
  frame,
  stream,
  successFrames,
  setupClient,
  failure,
  json,
  auth,
} from "./fixtures";

const scope = {
  fileId: file.id,
  revisionId: file.revisionId,
  mimeType: file.mimeType,
};
const consume = (text: string) =>
  ragService.consume(
    stream(text),
    scope,
    new AbortController().signal,
    () => {},
  );
const completed = (
  text: string,
  citations: unknown[] = [citation],
  status = "answered",
) =>
  frame("delta", { text }) +
  frame("citations", { citations }) +
  frame("done", { status });

describe("SSE framing and validated completion", () => {
  it.each([1, 2, 7, 4096])(
    "handles fragmented UTF-8/events at %s-byte boundaries",
    async (size) => {
      const deltas: string[] = [];
      const result = await ragService.consume(
        stream(successFrames(), size),
        scope,
        new AbortController().signal,
        (text) => deltas.push(text),
      );

      expect(result).toMatchObject({
        text: "Supported café [S1].",
        status: "answered",
        citations: [citation],
      });
      expect(deltas.join("")).toBe(result.text);
    },
  );

  it("handles CRLF split between reads, bare CR, comments and multiline JSON", async () => {
    const frames =
      ': keepalive\r\n\r\nevent: delta\r\ndata: {\r\ndata: "text":"Supported [S1]."}\r\n\r\n' +
      frame("citations", { citations: [citation] }).replaceAll("\n", "\r\n") +
      frame("done", { status: "answered" }).replaceAll("\n", "\r");

    await expect(
      ragService.consume(
        stream(frames, 1),
        scope,
        new AbortController().signal,
        () => {},
      ),
    ).resolves.toMatchObject({ status: "answered" });
  });

  it("keeps citations provisional until valid done and EOF", async () => {
    const { client } = setupClient(async () => stream(successFrames()));
    const onDelta = vi.fn();

    await expect(
      fileService.ask(client.request, scope, "Question?", onDelta),
    ).resolves.toMatchObject({ citations: [citation] });
    expect(onDelta).toHaveBeenCalledWith("Supported café [S1].");
  });

  it("accepts a supported partial answer under answered status", async () => {
    await expect(
      consume(
        completed(
          "Notice is supported [S1]. The evidence does not establish the fee.",
        ),
      ),
    ).resolves.toMatchObject({ status: "answered" });
  });

  it("accepts abstention only with no markers/citations and valid sequence", async () => {
    await expect(
      consume(completed("Insufficient evidence to answer.", [], "abstained")),
    ).resolves.toMatchObject({ status: "abstained", citations: [] });
  });

  it("accepts null pages for TXT and preserves request-time names", async () => {
    const txtCitation = {
      ...citation,
      pageStart: null,
      pageEnd: null,
      fileName: "Earlier name.txt",
    };

    await expect(
      ragService.consume(
        stream(completed("Supported [S1].", [txtCitation])),
        { ...scope, mimeType: "text/plain" },
        new AbortController().signal,
        () => {},
      ),
    ).resolves.toMatchObject({ citations: [txtCitation] });
  });

  it("deduplicates repeated markers and preserves citation first-use order", async () => {
    const second = {
      ...citation,
      sourceId: "S2",
      chunkId: "f2bb8001-df03-4c7e-97de-5de227a82758",
    };

    await expect(
      consume(completed("[S2] [S1] [S2]", [second, citation])),
    ).resolves.toMatchObject({ citations: [second, citation] });
  });

  it.each([
    "",
    frame("delta", { text: "Provisional [S1]." }),
    frame("done", { status: "answered" }),
    frame("citations", { citations: [citation] }),
    completed("Supported [S1].") + frame("done", { status: "answered" }),
    completed("Supported [S1].") + frame("delta", { text: "Late" }),
    completed("Supported [S1].") + "garbage",
    frame("citations", { citations: [citation] }) +
      frame("delta", { text: "Late [S1]" }) +
      frame("done", { status: "answered" }),
    frame("citations", { citations: [] }) +
      frame("citations", { citations: [] }) +
      frame("done", { status: "abstained" }),
    frame("unknown", {}),
    "event: delta\ndata: {bad}\n\n",
    frame("delta", { text: "x", private: true }),
    frame("delta", { text: 42 }),
    "data: {}\n\n",
    "event: delta\ndata: {}",
    completed("Supported [S1].") +
      frame("error", { error: "Safe", code: "AI_PROVIDER_UNAVAILABLE" }),
  ])("rejects malformed/order/EOF protocol case %#", async (frames) => {
    await expect(consume(frames)).rejects.toThrow();
  });

  it.each([
    ["ordinary prose", [citation], "answered"],
    ["No citations", [], "answered"],
    ["[S9]", [citation], "answered"],
    ["[s1]", [citation], "answered"],
    ["[S1, S2]", [citation], "answered"],
    ["[[S1]]", [citation], "answered"],
    ["[S1", [citation], "answered"],
    ["[S1]", [citation, citation], "answered"],
    ["[S1]", [{ ...citation, fileId: "444444444444444444444444" }], "answered"],
    [
      "[S1]",
      [{ ...citation, revisionId: "444444444444444444444444" }],
      "answered",
    ],
    ["[S1]", [{ ...citation, chunkId: "bad" }], "answered"],
    ["[S1]", [{ ...citation, pageStart: null }], "answered"],
    ["[S1]", [{ ...citation, pageStart: 3, pageEnd: 2 }], "answered"],
    ["[S1]", [{ ...citation, pageStart: null, pageEnd: null }], "answered"],
    ["[S1]", [{ ...citation, excerpt: "" }], "answered"],
    ["[S1]", [{ ...citation, owner: "foreign" }], "answered"],
    ["[S1]", [citation], "abstained"],
    ["[[INSUFFICIENT_EVIDENCE]]", [], "abstained"],
  ])(
    "rejects invalid completion/provenance %#",
    async (text, citations, status) => {
      await expect(
        consume(
          completed(text as string, citations as unknown[], status as string),
        ),
      ).rejects.toThrow();
    },
  );

  it("rejects duplicate chunk identity under different source IDs", async () => {
    await expect(
      consume(
        completed("[S1] [S2]", [citation, { ...citation, sourceId: "S2" }]),
      ),
    ).rejects.toThrow();
  });

  it("maps terminal errors without completing or trusting staged citations", async () => {
    const text =
      frame("delta", { text: "Provisional" }) +
      frame("citations", { citations: [citation] }) +
      frame("error", {
        error: "Answer unavailable",
        code: "AI_PROVIDER_UNAVAILABLE",
      });

    await expect(consume(text)).rejects.toMatchObject({
      code: "AI_PROVIDER_UNAVAILABLE",
      message: "Answer unavailable",
    });
  });

  it("requires the correct content type and body", async () => {
    await expect(
      ragService.consume(
        json({}),
        scope,
        new AbortController().signal,
        () => {},
      ),
    ).rejects.toThrow();
    await expect(
      ragService.consume(
        new Response(null, {
          headers: { "Content-Type": "text/event-stream" },
        }),
        scope,
        new AbortController().signal,
        () => {},
      ),
    ).rejects.toThrow();
  });

  it("rejects invalid UTF-8", async () => {
    const body = new Uint8Array([0xc3, 0x28]);

    await expect(
      ragService.consume(
        new Response(body, {
          headers: { "Content-Type": "text/event-stream" },
        }),
        scope,
        new AbortController().signal,
        () => {},
      ),
    ).rejects.toThrow();
  });

  it("bounds pending frames, delta size, answer size and excerpts", async () => {
    const parser = createSseParser(() => {});

    expect(() => parser.push("x".repeat(MAX_FRAME_BYTES + 1))).toThrow();
    await expect(
      consume(frame("delta", { text: "x".repeat(4097) })),
    ).rejects.toThrow();
    await expect(
      consume(frame("delta", { text: "x".repeat(4096) }).repeat(65)),
    ).rejects.toThrow();
    await expect(
      consume(completed("[S1]", [{ ...citation, excerpt: "x".repeat(65537) }])),
    ).rejects.toThrow();
  });

  it("requires closure after terminal success and releases the reader on timeout", async () => {
    vi.useFakeTimers();
    const cancel = vi.fn();
    const response = new Response(
      new ReadableStream({
        start: (controller) =>
          controller.enqueue(new TextEncoder().encode(successFrames())),
        cancel,
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    );
    const result = ragService.consume(
      response,
      scope,
      new AbortController().signal,
      () => {},
    );
    const assertion = expect(result).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });

    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(response.body?.locked).toBe(false);
  });

  it("abort cancels/releases a pending reader", async () => {
    const cancel = vi.fn();
    const response = new Response(new ReadableStream({ cancel }), {
      headers: { "Content-Type": "text/event-stream" },
    });
    const controller = new AbortController();
    const result = ragService.consume(
      response,
      scope,
      controller.signal,
      () => {},
    );

    controller.abort();

    await expect(result).rejects.toMatchObject({ code: "ABORTED" });
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(response.body?.locked).toBe(false);
  });

  it("Ask never reconnects or replays after expiry or stream EOF", async () => {
    const { client, fetcher } = setupClient(async (url) =>
      String(url).endsWith("/auth/refresh")
        ? json({ ...auth, accessToken: "synthetic-new" })
        : failure("ACCESS_TOKEN_EXPIRED"),
    );

    await expect(
      fileService.ask(client.request, scope, "why", () => {}),
    ).rejects.toMatchObject({ code: "ACCESS_TOKEN_EXPIRED" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    fetcher.mockResolvedValueOnce(
      stream(frame("delta", { text: "incomplete" })),
    );

    await expect(
      fileService.ask(client.request, scope, "why", () => {}),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
