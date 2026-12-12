import { vi } from "vitest";

import { createClient } from "@services/http/client";

export const user = {
  id: "111111111111111111111111",
  name: "Test User",
  email: "test@example.com",
};
export const auth = { user, accessToken: "synthetic-access-one" };
export const file = {
  id: "222222222222222222222222",
  projectId: null,
  name: "Handbook.pdf",
  description: "",
  status: "ready" as const,
  revisionId: "333333333333333333333333",
  mimeType: "application/pdf" as const,
  sizeBytes: 1024,
  createdAt: "2026-12-12T08:00:00.000Z",
  updatedAt: "2026-12-12T08:00:00.000Z",
};
export const citation = {
  sourceId: "S1",
  fileId: file.id,
  fileName: file.name,
  revisionId: file.revisionId,
  chunkId: "bb120537-9987-41ef-9b9e-ea1e92c41ad3",
  pageStart: 1,
  pageEnd: 2,
  excerpt: "Supported evidence.",
};

export const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
export const failure = (code: string, status = 401) =>
  json({ error: "Safe failure", code }, status);
export const frame = (event: string, payload: unknown) =>
  "event: " + event + "\ndata: " + JSON.stringify(payload) + "\n\n";
export const successFrames = () =>
  frame("delta", { text: "Supported café [S1]." }) +
  frame("citations", { citations: [citation] }) +
  frame("done", { status: "answered" });

export const stream = (text: string, fragmentBytes?: number) => {
  const bytes = new TextEncoder().encode(text);
  let offset = 0;

  return new Response(
    new ReadableStream<Uint8Array>({
      pull: (controller) => {
        if (offset >= bytes.length) {
          controller.close();
          return;
        }

        const end = Math.min(
          bytes.length,
          offset + (fragmentBytes ?? bytes.length),
        );

        controller.enqueue(bytes.slice(offset, end));
        offset = end;
      },
    }),
    { headers: { "Content-Type": "text/event-stream" } },
  );
};

export const deferred = <T>() => {
  let resolve: (value: T) => void = () => {
    throw new Error("Not initialized");
  };
  let reject: (error: unknown) => void = () => {
    throw new Error("Not initialized");
  };
  const promise = new Promise<T>((success, failure) => {
    resolve = success;
    reject = failure;
  });

  return { promise, resolve, reject };
};

export const setupClient = (handler: typeof fetch = async () => json(file)) => {
  const fetcher = vi.fn<typeof fetch>(handler);
  const client = createClient("http://localhost:8080/api", fetcher);

  client.store.getState().publish(0, auth);

  return { client, fetcher };
};
