import { createServer, type Server } from "node:http";

import request from "supertest";
import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "@/app";

import Session from "@models/session.model";
import User from "@models/user.model";

import { createAccessToken } from "@services/session/utils/token";
import rag from "@services/rag.service";

import { askLimiter } from "@middlewares/ask.middleware";

import env from "@constants/environment";

import { createOperation } from "@utils/operation";

import {
  canonicalStore,
  candidate,
  fileId,
  hit,
  jsonResponse,
  mockWire,
  owner,
  secondId,
  secondRevision,
  providerStream,
  vector,
} from "./fixtures/rag.ts";

const nativeFetch = globalThis.fetch;
let store: ReturnType<typeof canonicalStore>;
let token: string;
let server: Server | undefined;
let reply: (
  url: string,
  body: Record<string, unknown>,
  init?: RequestInit,
) => Response | Promise<Response>;
let wire: ReturnType<typeof mockWire>;

beforeEach(async () => {
  store = canonicalStore();
  store.seed();
  token = await createAccessToken(owner, new Types.ObjectId().toHexString());
  askLimiter.resetKey(owner);
  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  reply = (url) => {
    if (url.includes("countTokens")) {
      return jsonResponse({ totalTokens: 100 });
    }

    if (url.includes("batchEmbedContents")) {
      return jsonResponse({ embeddings: [{ values: vector() }] });
    }

    if (url.includes("points/query")) {
      return jsonResponse({
        result: { points: [hit()] },
        status: "ok",
        time: 0,
      });
    }

    if (url.includes("streamGenerateContent")) {
      return providerStream([
        candidate("Notice is "),
        candidate("30 days. [S1]", "STOP"),
      ]);
    }

    throw new Error("Unexpected external request");
  };
  wire = mockWire((url, body, init) => reply(url, body, init));
});

afterEach(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server!.close(() => resolve()));
    server = undefined;
  }

  vi.unstubAllGlobals();
});

const ask = (path = `/api/files/${fileId}/ask`) =>
  request(app)
    .post(path)
    .auth(token, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

const listen = async () => {
  server = createServer(app);
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Missing owned listener address");
  }

  return `http://127.0.0.1:${address.port}/api/files/${fileId}/ask`;
};

const events = (text: string) =>
  text
    .trim()
    .split("\n\n")
    .map((frame) => {
      const lines = frame.split("\n");

      return {
        event: lines[0]!.slice(7),
        data: JSON.parse(lines[1]!.slice(6)),
      };
    });

describe("File Ask through actual auth, middleware, shared service and native SDKs", () => {
  it("returns trusted eight-field citations in the successful SSE sequence", async () => {
    const response = await ask().send({ question: "  What is notice?  " });
    const frames = events(response.text);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/event-stream");
    expect(response.headers["cache-control"]).toBe("no-cache, no-transform");
    expect(frames.map((frame) => frame.event)).toEqual([
      "delta",
      "delta",
      "citations",
      "done",
    ]);
    expect(frames.at(-1)?.data).toEqual({ status: "answered" });
    expect(frames[2]?.data.citations[0].fileId).toBe(fileId);
    expect(Object.keys(frames[2]?.data.citations[0])).toHaveLength(8);
    expect(wire.calls).toHaveLength(5);
  });

  it("reuses the full pipeline for canonical project K=12/HIGH", async () => {
    const parent = store.seedProject();
    store.files[0]!.project = parent._id;
    store.seed({
      _id: new Types.ObjectId(secondId),
      revisionId: new Types.ObjectId(secondRevision),
      name: "Second.txt",
      project: parent._id,
    });
    const standard = reply;
    reply = (url, body, init) => {
      if (url.includes("points/query")) {
        const second = {
          ...hit(),
          id: "9b139f5b-65ce-47d9-b970-7cdcc2f70002",
          score: 0.95,
          payload: {
            ...hit().payload,
            file_id: secondId,
            revision_id: secondRevision,
            text: "Conflicting notice is 45 days.",
          },
        };

        return jsonResponse({
          result: { points: [second, hit()] },
          status: "ok",
          time: 0,
        });
      }

      if (url.includes("streamGenerateContent")) {
        return providerStream([
          candidate("Sources disagree: 45 days [S1] and 30 days [S2].", "STOP"),
        ]);
      }

      return standard(url, body, init);
    };
    const operation = createOperation(10000);

    try {
      const iterator = await rag.ask({
        userId: owner,
        selector: { kind: "project", projectId: String(parent._id) },
        question: "Do these agree?",
        topK: 12,
        thinkingLevel: "HIGH",
        operation,
      });
      const result = [];

      for await (const event of iterator) {
        result.push(event);
      }

      expect(
        wire.calls.filter((call) => call.url.includes("points/query")),
      ).toHaveLength(1);
      expect(
        wire.calls.find((call) => call.url.includes("points/query"))?.body
          .limit,
      ).toBe(12);
      const generation = wire.calls.find((call) =>
        call.url.includes("streamGenerateContent"),
      );
      expect(generation?.body.generationConfig).toMatchObject({
        thinkingConfig: { thinkingLevel: "HIGH" },
      });
      const terminal = result.at(-1);
      expect(terminal?.type).toBe("complete");

      if (terminal?.type === "complete") {
        expect(
          terminal.outcome.citations.map((source) => source.fileName),
        ).toEqual(["Second.txt", "Agreement.txt"]);
      }
    } finally {
      operation.dispose();
    }
  });

  it.each([
    {},
    { question: "" },
    { question: " \n " },
    { question: 12 },
    { question: "x".repeat(2001) },
    ...["userId", "fileIds", "topK", "thinkingLevel", "history"].map((key) => ({
      question: "Notice?",
      [key]: "unsafe",
    })),
  ])(
    "rejects invalid question-only bodies %# before expensive work",
    async (body) => {
      const response = await ask().send(body);

      expect(response.status).toBe(422);
      expect(response.headers["content-type"]).toContain("application/json");
      expect(store.predicates).toHaveLength(0);
      expect(wire.calls).toHaveLength(0);
    },
  );

  it("uses Unicode code points at the question boundary", async () => {
    expect((await ask().send({ question: "😀".repeat(2000) })).status).toBe(
      200,
    );
    expect((await ask().send({ question: "😀".repeat(2001) })).status).toBe(
      422,
    );
  });

  it.each([`/api/files/invalid/ask`, `/api/files/${fileId}/ask?topK=12`])(
    "rejects invalid path/query %s",
    async (path) => {
      expect((await ask(path).send({ question: "Notice?" })).status).toBe(422);
      expect(wire.calls).toHaveLength(0);
    },
  );

  it("retains authentication, active session, origin, JSON and body-size protections", async () => {
    expect(
      (
        await request(app)
          .post(`/api/files/${fileId}/ask`)
          .send({ question: "Notice?" })
      ).status,
    ).toBe(401);
    expect(
      (
        await ask()
          .set("Origin", "https://foreign.test")
          .send({ question: "Notice?" })
      ).status,
    ).toBe(403);
    expect((await ask().type("text").send("Notice?")).status).toBe(400);
    expect((await ask().send({ question: "x".repeat(17000) })).status).toBe(
      400,
    );
    vi.mocked(Session.exists).mockResolvedValue(null);
    expect((await ask().send({ question: "Notice?" })).status).toBe(401);
    expect(wire.calls).toHaveLength(0);
  });

  it("returns canonical rejection as JSON and performs no AI/vector work", async () => {
    store.files[0]!.recoveryRequired = true;
    expect((await ask().send({ question: "Notice?" })).status).toBe(409);
    store.files.length = 0;
    expect((await ask().send({ question: "Notice?" })).status).toBe(404);
    expect(wire.calls).toHaveLength(0);
  });

  it("enforces an independent 60-attempt budget even for rejected bodies", async () => {
    for (let index = 0; index < 60; index++) {
      expect((await ask().send({ question: "" })).status).toBe(422);
    }

    expect((await ask().send({ question: "Notice?" })).status).toBe(429);
    expect(wire.calls).toHaveLength(0);
  });

  it("abstains on empty retrieval without generation or evidence counting", async () => {
    const standard = reply;
    reply = (url, body, init) =>
      url.includes("points/query")
        ? jsonResponse({ result: { points: [] }, status: "ok", time: 0 })
        : standard(url, body, init);
    const response = await ask().send({ question: "Unknown?" });

    expect(events(response.text).map((frame) => frame.event)).toEqual([
      "delta",
      "citations",
      "done",
    ]);
    expect(events(response.text).at(-1)?.data).toEqual({ status: "abstained" });
    expect(wire.calls).toHaveLength(3);
  });

  it("maps preparation failures to JSON and post-header failures to terminal SSE error", async () => {
    const standard = reply;
    reply = (url, body, init) =>
      url.includes("points/query")
        ? jsonResponse({
            result: {
              points: [
                {
                  ...hit(),
                  payload: { ...hit().payload, revision_id: "f".repeat(24) },
                },
              ],
            },
          })
        : standard(url, body, init);
    const preparation = await ask().send({ question: "Notice?" });
    expect(preparation.status).toBe(503);
    expect(preparation.body.code).toBe("SERVICE_UNAVAILABLE");
    reply = (url, body, init) =>
      url.includes("streamGenerateContent")
        ? providerStream([
            candidate("Partial [S1]"),
            candidate("", "MAX_TOKENS"),
          ])
        : standard(url, body, init);
    const failure = await ask().send({ question: "Notice?" });

    expect(events(failure.text).map((frame) => frame.event)).toEqual([
      "delta",
      "error",
    ]);
    expect(failure.text).not.toContain("event: done");
  });

  it("suppresses successful completion if deletion invalidates the canonical snapshot", async () => {
    const standard = reply;
    reply = (url, body, init) => {
      if (url.includes("streamGenerateContent")) {
        store.files[0]!.status = "deleting";
      }

      return standard(url, body, init);
    };
    const response = await ask().send({ question: "Notice?" });

    expect(events(response.text).at(-1)?.data.code).toBe("FILE_NOT_READY");
    expect(response.text).not.toContain("event: done");
  });

  it("delivers a native HTTP delta before the provider finishes", async () => {
    const standard = reply;
    let producer!: ReadableStreamDefaultController<Uint8Array>;
    reply = (url, body, init) =>
      url.includes("streamGenerateContent")
        ? new Response(
            new ReadableStream<Uint8Array>({
              start(controller) {
                producer = controller;
                controller.enqueue(
                  new TextEncoder().encode(
                    `data: ${JSON.stringify(candidate("First "))}\n\n`,
                  ),
                );
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          )
        : standard(url, body, init);
    const response = await nativeFetch(await listen(), {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        Origin: env.GLOBAL.CLIENT_ORIGIN,
      },
      body: JSON.stringify({ question: "Notice?" }),
    });
    const reader = response.body!.getReader();
    const first = new TextDecoder().decode((await reader.read()).value);

    expect(first).toContain('"text":"First "');
    expect(first).not.toContain("event: done");
    producer.enqueue(
      new TextEncoder().encode(
        `data: ${JSON.stringify(candidate("answer [S1]", "STOP"))}\n\n`,
      ),
    );
    producer.close();
    let remaining = "";

    for (;;) {
      const next = await reader.read();

      if (next.done) {
        break;
      }

      remaining += new TextDecoder().decode(next.value);
    }

    reader.releaseLock();
    expect(remaining).toContain('"status":"answered"');
  });

  it("propagates a real HTTP disconnect and retires the active provider stream", async () => {
    const standard = reply;
    let aborted = false;
    reply = (url, body, init) => {
      if (!url.includes("streamGenerateContent")) {
        return standard(url, body, init);
      }

      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify(candidate("Provisional "))}\n\n`,
              ),
            );
            init?.signal?.addEventListener(
              "abort",
              () => {
                aborted = true;
                controller.error(new DOMException("synthetic", "AbortError"));
              },
              { once: true },
            );
          },
        }),
        { headers: { "content-type": "text/event-stream" } },
      );
    };
    const client = new AbortController();
    const response = await nativeFetch(await listen(), {
      method: "POST",
      signal: client.signal,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        Origin: env.GLOBAL.CLIENT_ORIGIN,
      },
      body: JSON.stringify({ question: "Notice?" }),
    });
    const reader = response.body!.getReader();
    const first = await reader.read();
    expect(new TextDecoder().decode(first.value)).toContain("Provisional");
    client.abort();
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();

    await vi.waitFor(() => expect(aborted).toBe(true));
    expect(
      wire.calls.filter((call) => call.url.includes("streamGenerateContent")),
    ).toHaveLength(1);
  });

  it("discards late preparation results after the total Ask deadline", async () => {
    const standard = reply;
    const started = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(started);
    reply = (url, body, init) => {
      if (url.includes("points/query")) {
        clock.mockReturnValue(started + 120001);
      }

      return standard(url, body, init);
    };
    const response = await ask().send({ question: "Notice?" });

    expect(response.status).toBe(504);
    expect(response.body.code).toBe("OPERATION_TIMEOUT");
    expect(wire.calls).toHaveLength(3);
    clock.mockRestore();
  });
});
