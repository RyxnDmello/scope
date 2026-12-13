import { Types } from "mongoose";
import { vi } from "vitest";

import File, { type FileSchema } from "@models/file.model";

import type { AuthorizedScope, Citation, RetrievedChunk } from "@type/rag";

export const owner = "507f1f77bcf86cd799439011";
export const otherOwner = "507f1f77bcf86cd799439012";
export const fileId = "507f1f77bcf86cd799439013";
export const revisionId = "507f1f77bcf86cd799439014";
export const secondId = "507f1f77bcf86cd799439015";
export const secondRevision = "507f1f77bcf86cd799439016";
export const chunkId = "9b139f5b-65ce-47d9-b970-7cdcc2f70001";

export const scope: AuthorizedScope = {
  userId: owner,
  files: [
    { id: fileId, revisionId, name: "Agreement.txt", mimeType: "text/plain" },
  ],
};
export const vector = () =>
  Array.from({ length: 768 }, (_, index) => (index === 0 ? 1 : 0));
export const hit = () => ({
  id: chunkId,
  score: 0.9,
  payload: {
    user_id: owner,
    file_id: fileId,
    revision_id: revisionId,
    chunk_index: 0,
    page_start: null,
    page_end: null,
    content_type: "text",
    text: "Notice is 30 days.",
  },
});
export const citation: Citation = {
  sourceId: "S1",
  fileId,
  fileName: "Agreement.txt",
  revisionId,
  chunkId,
  pageStart: null,
  pageEnd: null,
  excerpt: "Notice is 30 days.",
};
export const evidence = (): RetrievedChunk => ({
  chunkId,
  score: 0.9,
  file: scope.files[0]!,
  chunkIndex: 0,
  pageStart: null,
  pageEnd: null,
  contentType: "text",
  text: "Notice is 30 days.",
});

/** Canonical I/O fixture evaluates the actual bulk predicates; no database opens. */
export const canonicalStore = () => {
  const files: FileSchema[] = [];
  const predicates: Record<string, unknown>[] = [];
  const find = vi.spyOn(File, "find").mockImplementation(((
    filter: Record<string, unknown>,
  ) => {
    predicates.push(filter);
    const chain = {
      maxTimeMS: vi.fn().mockReturnThis(),
      lean: async () =>
        files
          .filter((file) =>
            Object.entries(filter).every(([key, value]) => {
              if (
                key === "_id" &&
                value &&
                typeof value === "object" &&
                "$in" in value
              ) {
                return (value.$in as string[]).includes(file._id.toHexString());
              }

              return String(file[key as keyof FileSchema]) === String(value);
            }),
          )
          .map((file) => ({ ...file })),
    };

    return chain;
  }) as never);
  const seed = (fields: Partial<FileSchema> = {}) => {
    const file = {
      _id: new Types.ObjectId(fileId),
      user: new Types.ObjectId(owner),
      revisionId: new Types.ObjectId(revisionId),
      project: null,
      name: "Agreement.txt",
      mimeType: "text/plain",
      status: "ready",
      recoveryRequired: false,
      sizeBytes: 20,
      description: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      ...fields,
    } satisfies FileSchema;
    files.push(file);

    return file;
  };

  return { files, predicates, seed, find };
};

export const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });

/** Encodes actual provider HTTP-SSE, so the installed SDK does the decoding. */
export const providerStream = (chunks: unknown[]) =>
  new Response(
    chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join(""),
    { headers: { "content-type": "text/event-stream" } },
  );
export const candidate = (text: string, finishReason?: string) => ({
  candidates: [
    {
      index: 0,
      content: { role: "model", parts: [{ text }] },
      ...(finishReason ? { finishReason } : {}),
    },
  ],
});

/** Fails closed on unexpected dispatch; callers replace synthetic responses only. */
export const mockWire = (
  reply: (
    url: string,
    body: Record<string, unknown>,
    init?: RequestInit,
  ) => Response | Promise<Response>,
) => {
  const calls: {
    url: string;
    body: Record<string, unknown>;
    init: RequestInit | undefined;
  }[] = [];
  const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body ?? "{}")) as Record<
      string,
      unknown
    >;
    calls.push({ url, body, init });

    return reply(url, body, init);
  });
  vi.stubGlobal("fetch", fetch);

  return { calls, fetch };
};
