import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { Types } from "mongoose";

import app from "@/app";

import Session from "@models/session.model";
import User from "@models/user.model";
import File from "@models/file.model";

import embedding from "@services/embedding.service";
import vector from "@services/vector.service";
import { createAccessToken } from "@services/session/utils/token";

import { uploadLimiter } from "@middlewares/upload.middleware";

import env from "@constants/environment";

import { fileStore } from "./fixtures/fileStore.ts";

const first = "507f1f77bcf86cd799439011",
  second = "507f1f77bcf86cd799439012",
  third = "507f1f77bcf86cd799439013";
let store: ReturnType<typeof fileStore>;
let tokens: Record<string, string>;

beforeEach(async () => {
  store = fileStore();
  tokens = Object.fromEntries(
    await Promise.all(
      [first, second, third].map(async (uid) => [
        uid,
        await createAccessToken(uid, new Types.ObjectId().toHexString()),
      ]),
    ),
  );

  for (const uid of [first, second, third]) {
    uploadLimiter.resetKey(uid);
  }

  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(embedding, "embedDocuments").mockImplementation(async (texts) =>
    texts.map(() => Array(768).fill(1)),
  );
  vi.spyOn(vector, "upsertPoints").mockResolvedValue(undefined);
  vi.spyOn(vector, "deletePoints").mockResolvedValue(undefined);
});

const upload = (uid = first) =>
  request(app)
    .post("/api/files")
    .auth(tokens[uid]!, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

const auth = (uid = first) => "Bearer " + tokens[uid];

describe("five protected file APIs with real JWT, Multer, validation and parser", () => {
  it("authenticates before admitting upload bytes or creating canonical state", async () => {
    const response = await request(app)
      .post("/api/files")
      .attach("file", Buffer.from("source"), "source.txt");

    expect(response.status).toBe(401);
    expect(File.create).not.toHaveBeenCalled();
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
  });
  it("uploads, lists, inspects, edits and deletes owner metadata", async () => {
    const created = await upload()
      .field("description", "Public synthetic fixture")
      .attach(
        "file",
        Buffer.from("Source fact: entitlement is 24 days."),
        "source.txt",
      );

    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      projectId: null,
      status: "ready",
      name: "source.txt",
    });
    expect(Object.keys(created.body).sort()).toEqual(
      [
        "id",
        "projectId",
        "name",
        "description",
        "status",
        "revisionId",
        "mimeType",
        "sizeBytes",
        "createdAt",
        "updatedAt",
      ].sort(),
    );

    const id = created.body.id as string;

    expect(
      (
        await request(app)
          .get("/api/files")
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).body,
    ).toMatchObject({ total: 1, limit: 50, offset: 0, files: [{ id }] });
    expect(
      (
        await request(app)
          .get("/api/files/" + id)
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).body.id,
    ).toBe(id);

    const revision = created.body.revisionId;
    vi.mocked(vector.upsertPoints).mockClear();
    vi.mocked(embedding.embedDocuments).mockClear();
    const edited = await request(app)
      .patch("/api/files/" + id)
      .set("Authorization", auth())
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send({ name: " Renamed ", description: "Updated" });

    expect(edited.status).toBe(200);
    expect(edited.body).toMatchObject({
      name: "Renamed",
      revisionId: revision,
    });
    expect(vector.upsertPoints).not.toHaveBeenCalled();
    expect(embedding.embedDocuments).not.toHaveBeenCalled();

    const deleted = await request(app)
      .delete("/api/files/" + id)
      .set("Authorization", auth())
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

    expect(deleted.status).toBe(204);
    expect(vector.deletePoints).toHaveBeenCalledWith({
      userId: first,
      fileId: id,
    });
    expect(store.records.size).toBe(0);
  });
  it("keeps foreign and missing resources indistinguishable and never calls vectors", async () => {
    const foreign = store.seed(second);
    const missing = new Types.ObjectId().toHexString();

    for (const method of ["get", "patch", "delete"] as const) {
      const send = async (id: string) => {
        const test = request(app)
          [method]("/api/files/" + id)
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

        return method === "patch" ? test.send({ name: "New" }) : test;
      };
      const a = await send(foreign._id.toHexString()),
        b = await send(missing);

      expect(a.status).toBe(404);
      expect(a.body).toEqual(b.body);
    }

    const list = await request(app)
      .get("/api/files")
      .set("Authorization", auth())
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

    expect(list.body.total).toBe(0);
    expect(vector.deletePoints).not.toHaveBeenCalled();
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
    for (const { method, filter } of store.calls) {
      expect(filter.user).toBe(first);

      if (method === "findOne") {
        expect(filter._id).toBeTypeOf("string");
        expect(filter).not.toHaveProperty("project");
      } else {
        expect(filter.project).toEqual({ $eq: null, $exists: true });
      }
    }
  });
  it.each([
    "?limit=0",
    "?limit=101",
    "?offset=-1",
    "?offset=1e3",
    "?limit=1&limit=2",
    "?userId=foreign",
    "?limit[$gt]=0",
  ])("rejects unsafe pagination %s before datastore access", async (query) => {
    const response = await request(app)
      .get("/api/files" + query)
      .set("Authorization", auth())
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

    expect(response.status).toBe(422);
    expect(File.find).not.toHaveBeenCalled();
  });
  it("rejects invalid IDs, update operators, internal fields, query and body injection", async () => {
    const id = store.seed(first)._id.toHexString();

    for (const body of [
      {},
      { $set: { name: "bad" } },
      { status: "ready" },
      { projectId: null },
      { revisionId: id },
      { name: [] },
    ]) {
      expect(
        (
          await request(app)
            .patch("/api/files/" + id)
            .set("Authorization", auth())
            .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
            .send(body)
        ).status,
      ).toBe(422);
    }

    expect(
      (
        await request(app)
          .get("/api/files/not-an-id")
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).status,
    ).toBe(422);
    expect(
      (
        await request(app)
          .get("/api/files/" + id + "?userId=x")
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).status,
    ).toBe(422);
    expect(
      (
        await request(app)
          .delete("/api/files/" + id)
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
          .send({ status: "ready" })
      ).status,
    ).toBe(422);
    expect(File.findOneAndUpdate).not.toHaveBeenCalled();
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });
  it.each(["owner", "projectId", "status", "revisionId"])(
    "rejects multipart internal field %s before provider work",
    async (field) => {
      const response = await upload()
        .field(field, "injected")
        .attach("file", Buffer.from("Source"), "source.txt");

      expect(response.status).toBe(422);
      expect(File.create).not.toHaveBeenCalled();
    },
  );
  it("rejects duplicate metadata, wrong file fields, multiple files and malformed multipart, then releases capacity", async () => {
    expect(
      (
        await upload()
          .field("name", "one")
          .field("name", "two")
          .attach("file", Buffer.from("source"), "source.txt")
      ).status,
    ).toBe(422);
    expect(
      (await upload().attach("other", Buffer.from("source"), "source.txt"))
        .status,
    ).toBe(400);
    expect(
      (
        await upload()
          .attach("file", Buffer.from("source"), "source.txt")
          .attach("file", Buffer.from("source"), "two.txt")
      ).status,
    ).toBe(400);
    expect(
      (
        await upload()
          .set("Content-Type", "multipart/form-data; boundary=synthetic")
          .send("invalid")
      ).status,
    ).toBe(400);
    expect(
      (await upload().attach("file", Buffer.from("source"), "source.txt"))
        .status,
    ).toBe(201);
  });
  it("enforces the independent upload attempt budget", async () => {
    for (let i = 0; i < 10; i++) {
      expect(
        (await upload().attach("wrong", Buffer.from("source"), "source.txt"))
          .status,
      ).toBe(400);
    }

    expect(
      (await upload().attach("file", Buffer.from("source"), "source.txt"))
        .status,
    ).toBe(429);
  });
  it("rejects oversize bytes before creating state and rejects disallowed origin", async () => {
    const oversized = await upload()
      .attach("file", Buffer.alloc(20 * 1024 * 1024 + 1, 65), "large.txt")
      .then(
        (response) => response.status,
        (error: NodeJS.ErrnoException) => {
          expect(["ECONNRESET", "EPIPE"]).toContain(error.code);

          return 413;
        },
      );

    expect(oversized).toBe(413);
    expect(
      (
        await upload()
          .set("Origin", "https://untrusted.example")
          .attach("file", Buffer.from("source"), "source.txt")
      ).status,
    ).toBe(403);
    expect(File.create).not.toHaveBeenCalled();
  });
  it("holds per-user/global slots until in-flight work settles and then recovers", async () => {
    let release: (() => void) | undefined;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    vi.mocked(embedding.embedDocuments).mockImplementation(async (texts) => {
      await wait;

      return texts.map(() => Array(768).fill(1));
    });

    const a = upload(first)
      .attach("file", Buffer.from("Source one"), "one.txt")
      .then((r) => r);
    await vi.waitFor(() =>
      expect(embedding.embedDocuments).toHaveBeenCalledTimes(1),
    );

    expect(
      (
        await upload(first).attach(
          "file",
          Buffer.from("source"),
          "competing.txt",
        )
      ).status,
    ).toBe(429);

    const b = upload(second)
      .attach("file", Buffer.from("Source two"), "two.txt")
      .then((r) => r);
    await vi.waitFor(() =>
      expect(embedding.embedDocuments).toHaveBeenCalledTimes(2),
    );

    expect(
      (await upload(third).attach("file", Buffer.from("source"), "three.txt"))
        .status,
    ).toBe(429);

    release!();

    expect((await a).status).toBe(201);
    expect((await b).status).toBe(201);
    expect(
      (
        await upload(first).attach(
          "file",
          Buffer.from("source"),
          "recovered.txt",
        )
      ).status,
    ).toBe(201);
  });
  it("has no original download endpoint", async () => {
    const id = store.seed(first)._id.toHexString();

    expect(
      (
        await request(app)
          .get("/api/files/" + id + "/download")
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).status,
    ).toBe(404);
  });

  it.each([false, true])(
    "settles server-owned ingestion after disconnect (provider failure: %s)",
    async (fails) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      let signal: AbortSignal | undefined;
      vi.mocked(embedding.embedDocuments).mockImplementation(
        async (texts, operation) => {
          signal = operation.signal;
          await gate;

          operation.check();

          if (fails) {
            throw new Error("Synthetic provider failure after disconnect");
          }

          return texts.map(() => Array(768).fill(1));
        },
      );

      const pending = upload().attach(
        "file",
        Buffer.from("Server owned source"),
        "owned.txt",
      );
      pending.end(() => {});

      try {
        await vi.waitFor(() =>
          expect(embedding.embedDocuments).toHaveBeenCalledOnce(),
        );

        const closed = new Promise<void>((resolve) => {
          pending.req.once("close", resolve);
        });
        pending.abort();
        await closed;

        expect(
          (await upload().attach("file", Buffer.from("competing"), "busy.txt"))
            .status,
        ).toBe(429);
        expect(signal?.aborted).toBe(false);

        release();
        await vi.waitFor(() =>
          expect([...store.records.values()][0]?.status).toBe(
            fails ? "failed" : "ready",
          ),
        );

        expect(vector.upsertPoints).toHaveBeenCalledTimes(fails ? 0 : 1);
        expect(vector.deletePoints).not.toHaveBeenCalled();

        const listed = await request(app)
          .get("/api/files")
          .set("Authorization", auth())
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

        expect(listed.body.files).toMatchObject([
          { name: "owned.txt", status: fails ? "failed" : "ready" },
        ]);

        vi.mocked(embedding.embedDocuments).mockImplementation(async (texts) =>
          texts.map(() => Array(768).fill(1)),
        );

        expect(
          (await upload().attach("file", Buffer.from("next"), "next.txt"))
            .status,
        ).toBe(201);
      } finally {
        release();
        pending.abort();
      }
    },
  );
});

describe("actual File schema", () => {
  it("declares only canonical metadata and the required listing index", async () => {
    const file = new File({
      user: first,
      project: null,
      name: " name ",
      revisionId: new Types.ObjectId(),
      status: "processing",
      mimeType: "text/plain",
      sizeBytes: 1,
    });

    await expect(file.validate()).resolves.toBeUndefined();
    expect(file.name).toBe("name");
    expect(file.project).toBeNull();
    expect(file.recoveryRequired).toBe(false);
    expect(File.schema.indexes()).toContainEqual([
      { user: 1, project: 1, createdAt: -1, _id: -1 },
      {},
    ]);
    expect(() => new File({ storageKey: "forbidden" })).toThrow();
  });
  it.each([
    { sizeBytes: 1.5 },
    { sizeBytes: 0 },
    { status: "active" },
    { mimeType: "text/html" },
    { name: " " },
  ])("rejects invalid canonical data", async (fields) => {
    const file = new File({
      user: first,
      project: null,
      name: "Valid",
      revisionId: new Types.ObjectId(),
      status: "processing",
      mimeType: "text/plain",
      sizeBytes: 1,
      ...fields,
    });

    await expect(file.validate()).rejects.toThrow();
  });
});
