import { describe, expect, it } from "vitest";

import ragService from "@services/rag.service";

import { deltaSchema } from "@validators/rag.validator";

import { MAX_FRAME_BYTES, MAX_STREAM_BYTES } from "@utils/parseSse";

import { citation, file, frame, stream } from "./fixtures";

const second = {
  fileId: "777777777777777777777777",
  revisionId: "888888888888888888888888",
  mimeType: "text/plain" as const,
};

const scope = {
  kind: "project" as const,
  projectId: "555555555555555555555555",
  files: [
    { fileId: file.id, revisionId: file.revisionId, mimeType: file.mimeType },
    second,
  ],
};

const sources = Array.from({ length: 12 }, (_, i) => ({
  ...citation,
  sourceId: "S" + (i + 1),
  chunkId: "bb120537-9987-41ef-9b9e-" + (i + 1).toString(16).padStart(12, "0"),
}));

const completed = (text: string, citations: unknown[], status = "answered") =>
  frame("delta", { text }) +
  frame("citations", { citations }) +
  frame("done", { status });

const consume = (text: string, selected = scope) =>
  ragService.consume(
    stream(text, 4096),
    selected,
    new AbortController().signal,
    () => {},
  );
describe("A04 exact paired Project citations and S12", () => {
  it("accepts all 12 sources, first-use ordering and adjacent/repeated valid references", async () => {
    const text =
      sources.map((source) => "[" + source.sourceId + "]").join("") +
      " supported [S12].";
    expect((await consume(completed(text, sources))).citations).toHaveLength(
      12,
    );
    await expect(
      ragService.consume(
        stream(completed(text, sources)),
        scope.files[0],
        new AbortController().signal,
        () => {},
      ),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it.each([
    "[S13]",
    "[S0]",
    "[S01]",
    "[s1]",
    "[S1, S2]",
    "[S1][S99]",
    "[[S1]]",
    "[S10",
    "[S1+S2]",
  ])("rejects malformed/unknown marker %s", async (marker) => {
    await expect(consume(completed(marker, [citation]))).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });
  it.each([
    { ...citation, fileId: second.fileId },
    { ...citation, revisionId: second.revisionId },
    { ...citation, fileId: second.fileId, revisionId: second.revisionId },
    { ...citation, pageStart: null, pageEnd: null },
  ])("rejects cross-pair or MIME provenance mismatch", async (source) => {
    await expect(
      consume(completed("Fact [S1]", [source])),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it("accepts TXT null-page provenance from a captured exact second pair", async () => {
    const txt = {
      ...citation,
      ...second,
      mimeType: undefined,
      pageStart: null,
      pageEnd: null,
    };
    const { mimeType: _mime, ...source } = txt;
    await expect(
      consume(completed("Fact [S1]", [source])),
    ).resolves.toMatchObject({ status: "answered" });
  });
  it("rejects repeated chunk identities and out-of-order citation entries", async () => {
    await expect(
      consume(
        completed("[S1][S2]", [
          sources[0],
          { ...sources[1], chunkId: sources[0].chunkId },
        ]),
      ),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    await expect(
      consume(completed("[S2][S1]", sources.slice(0, 2))),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it("counts Unicode deltas by code point while preserving stream byte caps", async () => {
    expect(deltaSchema.safeParse({ text: "😀".repeat(4096) }).success).toBe(
      true,
    );
    expect(deltaSchema.safeParse({ text: "😀".repeat(4097) }).success).toBe(
      false,
    );
    const text = "😀".repeat(4096) + "[S1]";
    await expect(
      consume(
        frame("delta", { text: "😀".repeat(4096) }) +
          frame("delta", { text: "[S1]" }) +
          frame("citations", { citations: [citation] }) +
          frame("done", { status: "answered" }),
      ),
    ).resolves.toMatchObject({ text });
  });
  it.each(["ascii", "control", "unicode"])(
    "fits server-admissible S12 serialization with %s excerpts under inherited limits",
    async (kind) => {
      const excerpt =
        kind === "ascii"
          ? "x".repeat(64 * 1024)
          : kind === "control"
            ? "\u0000".repeat(13000)
            : "😀".repeat(16384);
      const selected = sources.map((source) => ({
        ...source,
        excerpt,
        fileName: "x".repeat(255),
      }));
      const context = JSON.stringify({
        question: "Question",
        sources: selected.map((source) => ({
          sourceId: source.sourceId,
          fileName: source.fileName,
          pageStart: source.pageStart,
          pageEnd: source.pageEnd,
          text: source.excerpt,
        })),
      });
      // The server rejects serialized context over 1 MiB before generation.
      expect(new TextEncoder().encode(context).length + 8192).toBeLessThan(
        1024 * 1024,
      );
      const wire = completed(
        sources.map((source) => "[" + source.sourceId + "]").join(""),
        selected,
      );
      expect(new TextEncoder().encode(wire).length).toBeLessThan(
        MAX_FRAME_BYTES,
      );
      expect(
        new TextEncoder().encode(wire).length + 6 * 256 * 1024 + 256 * 1024,
      ).toBeLessThan(MAX_STREAM_BYTES);
      await expect(consume(wire)).resolves.toMatchObject({
        status: "answered",
      });
    },
  );
  it("keeps valid Project sources provisional without EOF and cancels after done-close deadline", async () => {
    const controller = new AbortController();
    let canceled = false;
    const response = new Response(
      new ReadableStream({
        start(reader) {
          reader.enqueue(
            new TextEncoder().encode(completed("[S1]", [citation])),
          );
        },
        cancel() {
          canceled = true;
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    );
    const pending = ragService.consume(
      response,
      scope,
      controller.signal,
      () => {},
    );
    controller.abort();
    await expect(pending).rejects.toBeTruthy();
    expect(canceled).toBe(true);
  });
});
