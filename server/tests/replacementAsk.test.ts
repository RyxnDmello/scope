import request from "supertest";
import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "@/app";

import File, { type FileSchema } from "@models/file.model";
import Session from "@models/session.model";
import User from "@models/user.model";

import replace from "@services/file/replace";
import embedding from "@services/embedding.service";
import vectors from "@services/vector.service";
import { createAccessToken } from "@services/session/utils/token";

import { askLimiter } from "@middlewares/ask.middleware";

import { createOperation } from "@utils/operation";

import env from "@constants/environment";

import { fileStore } from "./fixtures/fileStore.ts";
import { projectStore, deferred } from "./fixtures/projectStore.ts";
import {
  candidate,
  fileId,
  revisionId,
  owner,
  hit,
  vector,
  jsonResponse,
  providerStream,
  mockWire,
} from "./fixtures/rag.ts";

let store: ReturnType<typeof fileStore>;
let projects: ReturnType<typeof projectStore>;
let member: FileSchema;
let token: string;
let reply: Parameters<typeof mockWire>[0];
let wire: ReturnType<typeof mockWire>;

const replacement = async () => {
  const op = createOperation(30000);

  try {
    return await replace(
      owner,
      fileId,
      {
        bytes: Buffer.from("Notice is 60 days."),
        mimeType: "text/plain",
        name: "Ignored",
        description: "",
      },
      op,
    );
  } finally {
    op.dispose();
  }
};

const ask = (path: string) =>
  request(app)
    .post(path)
    .auth(token, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
    .send({ question: "What is the notice period?" });

beforeEach(async () => {
  store = fileStore();
  projects = projectStore(store);
  const parent = projects.seed(owner);
  member = store.seed(owner, {
    _id: new Types.ObjectId(fileId),
    revisionId: new Types.ObjectId(revisionId),
    project: parent._id,
  });
  token = await createAccessToken(owner, new Types.ObjectId().toHexString());
  askLimiter.resetKey(owner);
  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(embedding, "embedDocuments").mockImplementation(async (texts) =>
    texts.map(() => vector()),
  );
  vi.spyOn(vectors, "upsertPoints").mockResolvedValue(undefined);
  vi.spyOn(vectors, "deletePoints").mockResolvedValue(undefined);
  vi.spyOn(vectors, "confirmFileAbsent").mockResolvedValue(undefined);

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
      return providerStream([candidate("Notice is 30 days [S1].", "STOP")]);
    }

    throw new Error("Unexpected external dispatch");
  };

  wire = mockWire((...args) => reply(...args));
});

afterEach(() => vi.unstubAllGlobals());

describe("native controlled HTTP/SSE across actual replacement orchestration", () => {
  it.each(["file", "project"])(
    "captured R1 %s scope cannot successfully finish after R2 replacement",
    async (kind) => {
      const entered = deferred();
      const release = deferred();
      const original = reply;

      reply = async (url, body, init) => {
        if (url.includes("streamGenerateContent")) {
          entered.resolve();
          await release.promise;
        }

        return original(url, body, init);
      };

      const path =
        kind === "file"
          ? "/api/files/" + fileId + "/ask"
          : "/api/projects/" + member.project + "/ask";
      const pending = ask(path).then((response) => response);
      await entered.promise;

      try {
        expect((await replacement()).status).toBe("ready");
      } finally {
        release.resolve();
      }

      const response = await pending;

      expect(response.status).toBe(200);
      expect(response.text).toContain("event: error");
      expect(response.text).not.toContain("event: done");
      expect(
        wire.calls.filter((call) => call.url.includes("streamGenerateContent")),
      ).toHaveLength(1);
      expect(
        wire.calls.filter((call) => call.url.includes("batchEmbedContents")),
      ).toHaveLength(1);
    },
  );

  it("replacement after query embedding rejects before retrieval or generation", async () => {
    const entered = deferred();
    const release = deferred();
    const original = reply;

    reply = async (url, body, init) => {
      if (url.includes("batchEmbedContents")) {
        entered.resolve();
        await release.promise;
      }

      return original(url, body, init);
    };

    const pending = ask("/api/files/" + fileId + "/ask").then(
      (response) => response,
    );
    await entered.promise;

    try {
      await replacement();
    } finally {
      release.resolve();
    }

    const response = await pending;

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("FILE_NOT_READY");
    expect(
      wire.calls.some(
        (call) =>
          call.url.includes("points/query") ||
          call.url.includes("streamGenerateContent"),
      ),
    ).toBe(false);
  });

  it("new R2 query filters both candidate branches and fusion; injected old hit fails closed", async () => {
    const result = await replacement();
    // This is a controlled returned-hit adversary, not real physical Qdrant evidence.
    const response = await ask("/api/files/" + fileId + "/ask");

    expect(response.status).toBe(503);

    const query = wire.calls.find((call) =>
      call.url.includes("points/query"),
    )!.body;
    const filters = [
      query.filter,
      ...(query.prefetch as { filter: unknown }[]).map(
        (prefetch) => prefetch.filter,
      ),
    ];

    for (const filter of filters) {
      expect(JSON.stringify(filter)).toContain(result.revisionId);
      expect(JSON.stringify(filter)).not.toContain(revisionId);
    }

    expect(
      wire.calls.some((call) => call.url.includes("streamGenerateContent")),
    ).toBe(false);
  });

  it("new R2 answer uses only trusted current identity and TXT null pages", async () => {
    const result = await replacement();
    const original = reply;

    reply = (url, body, init) => {
      if (url.includes("points/query")) {
        const point = hit();
        point.payload.revision_id = result.revisionId;
        point.payload.text = "Notice is 60 days.";

        return jsonResponse({
          result: { points: [point] },
          status: "ok",
          time: 0,
        });
      }

      if (url.includes("streamGenerateContent")) {
        return providerStream([candidate("Notice is 60 days [S1].", "STOP")]);
      }

      return original(url, body, init);
    };

    const response = await ask("/api/files/" + fileId + "/ask");

    expect(response.text).toContain('event: done\ndata: {"status":"answered"}');
    expect(response.text).toContain('"revisionId":"' + result.revisionId + '"');
    expect(response.text).toContain('"pageStart":null');
    expect(response.text).not.toContain(revisionId);
    expect(File.create).not.toHaveBeenCalled();
  });
});
