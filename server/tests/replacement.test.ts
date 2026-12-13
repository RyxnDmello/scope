import request from "supertest";
import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "@/app";

import File, { type FileSchema } from "@models/file.model";
import Project from "@models/project.model";
import Session from "@models/session.model";
import User from "@models/user.model";

import replace from "@services/file/replace";
import patch from "@services/file/patch";
import remove from "@services/file/remove";
import reconcile from "@services/ingestion/reconcile";
import ingest from "@services/ingestion/ingest";
import removeProject from "@services/project/remove";
import resolveScope, { recheckScope } from "@services/rag/resolveScope";
import embedding from "@services/embedding.service";
import vector from "@services/vector.service";
import { createAccessToken } from "@services/session/utils/token";

import { uploadLimiter } from "@middlewares/upload.middleware";

import { createOperation } from "@utils/operation";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

import { fileStore } from "./fixtures/fileStore.ts";
import { projectStore, deferred } from "./fixtures/projectStore.ts";
import { matchesFilter } from "./fixtures/query.ts";
import {
  replacementDocuments,
  replacementBytes,
} from "./fixtures/replacementDataset.ts";

const uid = "507f1f77bcf86cd799439011";
const other = "507f1f77bcf86cd799439012";
let store: ReturnType<typeof fileStore>;
let projects: ReturnType<typeof projectStore>;
let operation: ReturnType<typeof createOperation>;
let token: string;
const upload = {
  bytes: replacementBytes(replacementDocuments[3]),
  name: "ignored-new-name.txt",
  description: "ignored-new-description",
  mimeType: "text/plain" as const,
};

const run = (file: FileSchema, input = upload) =>
  replace(uid, String(file._id), input, operation);

const http = (fileId: string, ownerToken = token) =>
  request(app)
    .patch("/api/files/" + fileId + "/replace")
    .auth(ownerToken, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN);

beforeEach(async () => {
  store = fileStore();
  projects = projectStore(store);
  operation = createOperation(30000);
  token = await createAccessToken(uid, new Types.ObjectId().toHexString());
  uploadLimiter.resetKey(uid);
  uploadLimiter.resetKey(other);
  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(embedding, "embedDocuments").mockImplementation(async (texts) =>
    texts.map(() => Array(768).fill(1)),
  );
  vi.spyOn(vector, "upsertPoints").mockResolvedValue(undefined);
  vi.spyOn(vector, "deletePoints").mockResolvedValue(undefined);
  vi.spyOn(vector, "confirmFileAbsent").mockResolvedValue(undefined);
});

afterEach(() => operation.dispose());

describe("replacement request, model and authorization", () => {
  it("keeps only owner/membership immutable and retains validators/index", async () => {
    for (const key of ["user", "project"]) {
      expect(File.schema.path(key).options.immutable).toBe(true);
    }

    for (const key of ["revisionId", "mimeType", "sizeBytes"]) {
      expect(File.schema.path(key).options.immutable).toBeUndefined();
    }

    await expect(
      new File({
        user: uid,
        project: null,
        revisionId: new Types.ObjectId(),
        status: "processing",
        mimeType: "text/plain",
        sizeBytes: 1,
        name: "Valid",
      }).validate(),
    ).resolves.toBeUndefined();
    expect(File.schema.indexes()[0]?.[0]).toEqual({
      user: 1,
      project: 1,
      createdAt: -1,
      _id: -1,
    });
  });

  it.each([
    "name",
    "description",
    "user",
    "project",
    "revisionId",
    "status",
    "recoveryRequired",
    "sizeBytes",
    "mimeType",
    "unexpected",
  ])("rejects multipart %s before mutation", async (field) => {
    const file = store.seed(uid);
    const before = { ...file };
    const response = await http(String(file._id))
      .field(field, "override")
      .attach("file", upload.bytes, "new.txt");

    expect(response.status).toBe(422);
    expect(file).toEqual(before);
    expect(File.updateOne).not.toHaveBeenCalled();
    expect(vector.deletePoints).not.toHaveBeenCalled();
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
  });

  it.each(["extra-file", "wrong-field", "missing", "duplicate-field"])(
    "rejects multipart %s without side effects",
    async (kind) => {
      const file = store.seed(uid);
      let req = http(String(file._id));

      if (kind === "missing") {
        req = req.field("unexpected", "value");
      } else if (kind === "wrong-field") {
        req = req.attach("other", upload.bytes, "new.txt");
      } else if (kind === "duplicate-field") {
        req = req
          .field("name", "a")
          .field("name", "b")
          .attach("file", upload.bytes, "new.txt");
      } else {
        req = req
          .attach("file", upload.bytes, "new.txt")
          .attach("file", upload.bytes, "again.txt");
      }

      expect((await req).status).toBeGreaterThanOrEqual(400);
      expect(File.updateOne).not.toHaveBeenCalled();
      expect(vector.deletePoints).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["bad.txt", Buffer.from([0xff]), 422],
    ["bad.pdf", Buffer.from("not pdf"), 422],
    ["empty.txt", Buffer.alloc(0), 422],
    ["image.png", Buffer.from("source"), 415],
    ["big.txt", Buffer.alloc(20 * 1024 * 1024 + 1, 65), 413],
  ] as const)(
    "rejects bytes %s before destructive work",
    async (name, bytes, status) => {
      const file = store.seed(uid);
      const response = await http(String(file._id)).attach("file", bytes, name);

      expect(response.status).toBe(status);
      expect(file.status).toBe("ready");
      expect(File.updateOne).not.toHaveBeenCalled();
      expect(vector.deletePoints).not.toHaveBeenCalled();
    },
  );

  it("enforces path/query/auth/Origin before mutation and retains PATCH preflight", async () => {
    const file = store.seed(uid);
    const path = "/api/files/" + file._id + "/replace";

    expect((await request(app).patch(path)).status).toBe(401);
    expect(
      (
        await http(String(file._id))
          .set("Origin", "http://foreign.invalid")
          .attach("file", upload.bytes, "new.txt")
      ).status,
    ).toBe(403);
    expect(
      (await http("bad").attach("file", upload.bytes, "new.txt")).status,
    ).toBe(422);
    expect(
      (
        await http(String(file._id))
          .query({ revisionId: "override" })
          .attach("file", upload.bytes, "new.txt")
      ).status,
    ).toBe(422);

    const preflight = await request(app)
      .options(path)
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Access-Control-Request-Method", "PATCH");

    expect(preflight.status).toBe(204);
    expect(preflight.headers["access-control-allow-methods"]).toContain(
      "PATCH",
    );
    expect(File.updateOne).not.toHaveBeenCalled();
  });

  it.each(["foreign", "missing", "foreign-parent", "missing-parent"])(
    "hides %s identities",
    async (kind) => {
      const parent = projects.seed(kind === "foreign-parent" ? other : uid);
      const file = store.seed(kind === "foreign" ? other : uid, {
        project: kind.includes("parent") ? parent._id : null,
      });

      if (kind === "missing-parent") {
        projects.records.clear();
      }

      const response = await http(
        kind === "missing" ? String(new Types.ObjectId()) : String(file._id),
      ).attach("file", upload.bytes, "new.txt");

      expect(response.status).toBe(404);
      expect(response.body.code).toBe("FILE_NOT_FOUND");
      expect(File.updateOne).not.toHaveBeenCalled();
      expect(vector.deletePoints).not.toHaveBeenCalled();
    },
  );

  it.each([
    [{ status: "processing" }, "FILE_BUSY"],
    [{ status: "deleting" }, "FILE_NOT_READY"],
    [{ recoveryRequired: true }, "FILE_CLEANUP_FAILED"],
    [{ project: undefined }, "SERVICE_UNAVAILABLE"],
    [{ revisionId: "corrupt" }, "SERVICE_UNAVAILABLE"],
    [{ recoveryRequired: undefined }, "SERVICE_UNAVAILABLE"],
    [{ mimeType: "corrupt" }, "SERVICE_UNAVAILABLE"],
    [{ sizeBytes: -1 }, "SERVICE_UNAVAILABLE"],
    [{ updatedAt: undefined }, "SERVICE_UNAVAILABLE"],
    [{ user: "corrupt" }, "FILE_NOT_FOUND"],
  ])("rejects unavailable/malformed canonical %j", async (fields, code) => {
    const file = store.seed(uid, fields as Partial<FileSchema>);

    await expect(run(file)).rejects.toMatchObject({ code });
    expect(File.updateOne).not.toHaveBeenCalled();
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });

  it("leaves generic metadata PATCH content fields restricted", async () => {
    const file = store.seed(uid);
    const response = await request(app)
      .patch("/api/files/" + file._id)
      .auth(token, { type: "bearer" })
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send({
        mimeType: "application/pdf",
        revisionId: String(new Types.ObjectId()),
      });

    expect(response.status).toBe(422);
    expect(File.updateOne).not.toHaveBeenCalled();
  });
});

describe("destructive replacement and exact lifecycle failures", () => {
  it.each([false, true])(
    "preserves identity, shared parsing and physical provenance member=%s",
    async (member) => {
      const project = member ? projects.seed(uid)._id : null;
      const file = store.seed(uid, {
        project,
        name: "Original.pdf",
        description: "Keep description",
        mimeType: member ? "application/pdf" : "text/plain",
      });
      const before = { ...file };
      const doc = replacementDocuments[member ? 3 : 1];
      const result = await replace(
        uid,
        String(file._id),
        { ...upload, bytes: replacementBytes(doc), mimeType: doc.mimeType },
        operation,
      );

      expect(result).toMatchObject({
        id: String(before._id),
        projectId: project === null ? null : String(project),
        name: before.name,
        description: before.description,
        createdAt: before.createdAt.toISOString(),
        status: "ready",
        mimeType: doc.mimeType,
        sizeBytes: replacementBytes(doc).length,
      });
      expect(result.revisionId).not.toBe(String(before.revisionId));
      expect(file.user).toEqual(before.user);
      expect(file.updatedAt.getTime()).toBeGreaterThan(
        before.updatedAt.getTime(),
      );
      expect(Object.keys(result)).toHaveLength(10);
      expect(vector.upsertPoints).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            payload: expect.objectContaining({
              revision_id: result.revisionId,
              page_start: member ? null : 1,
              page_end: member ? null : 1,
            }),
          }),
        ]),
      );
      expect(File.create).not.toHaveBeenCalled();
      expect(Project.updateOne).not.toHaveBeenCalled();
    },
  );

  it("returns existing DTO through real JWT/Multer HTTP with 200", async () => {
    const file = store.seed(uid);
    const response = await http(String(file._id)).attach(
      "file",
      upload.bytes,
      "new.txt",
    );

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: String(file._id),
      name: "Synthetic",
      status: "ready",
      projectId: null,
    });
    expect(Object.keys(response.body)).toHaveLength(10);
  });

  it("orders confirmed processing, exact R1 deletion, all-file absence, rotation, embedding, marker, indexing, ready", async () => {
    const file = store.seed(uid);
    const r1 = String(file.revisionId);
    const events: string[] = [];
    vi.mocked(vector.deletePoints).mockImplementation(async (scope) => {
      expect(file.status).toBe("processing");
      expect(String(file.revisionId)).toBe(r1);
      expect(scope).toEqual({
        userId: uid,
        fileId: String(file._id),
        revisionId: r1,
      });

      events.push("delete R1");
    });
    vi.mocked(vector.confirmFileAbsent).mockImplementation(async (scope) => {
      expect(scope).toEqual({ userId: uid, fileId: String(file._id) });
      expect(String(file.revisionId)).toBe(r1);

      events.push("all absent");
    });
    vi.mocked(embedding.embedDocuments).mockImplementation(async (texts) => {
      expect(String(file.revisionId)).not.toBe(r1);

      events.push("embed R2");

      return texts.map(() => Array(768).fill(1));
    });
    vi.mocked(vector.upsertPoints).mockImplementation(async () => {
      expect(file.recoveryRequired).toBe(true);

      events.push("index R2");
    });
    await run(file);

    expect(events).toEqual(["delete R1", "all absent", "embed R2", "index R2"]);
    expect(file.status).toBe("ready");

    const transitions = store.calls.filter((c) => c.method === "updateOne");

    expect(transitions[0]?.filter).toMatchObject({
      revisionId: new Types.ObjectId(r1),
      status: "ready",
      recoveryRequired: false,
      updatedAt: expect.any(Date),
      project: { $eq: null, $exists: true },
    });
    expect(transitions[1]?.filter).toMatchObject({
      revisionId: new Types.ObjectId(r1),
      status: "processing",
      updatedAt: expect.any(Date),
    });
  });

  it.each(["delete", "residual"])(
    "preserves R1 on %s failure and prevents R2 work",
    async (boundary) => {
      const file = store.seed(uid);
      const before = { ...file };
      vi.mocked(
        boundary === "delete" ? vector.deletePoints : vector.confirmFileAbsent,
      ).mockRejectedValueOnce(
        new ApiError("unconfirmed", "FILE_CLEANUP_FAILED"),
      );

      await expect(run(file)).rejects.toMatchObject({
        code: "FILE_CLEANUP_FAILED",
      });
      expect(file).toMatchObject({
        revisionId: before.revisionId,
        mimeType: before.mimeType,
        sizeBytes: before.sizeBytes,
        status: "failed",
        recoveryRequired: false,
      });
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
      expect(vector.upsertPoints).not.toHaveBeenCalled();

      if (boundary === "delete") {
        expect(vector.confirmFileAbsent).not.toHaveBeenCalled();
      }
    },
  );

  it.each(["initial", "rotation"])(
    "resolves committed lost %s acknowledgement exactly once",
    async (boundary) => {
      const file = store.seed(uid);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const result = await Reflect.apply(original, File, args);
        const changes = (args[1] as { $set: Partial<FileSchema> }).$set;

        if (
          (boundary === "initial" && changes.status === "processing") ||
          (boundary === "rotation" && changes.revisionId)
        ) {
          throw new Error("lost acknowledgement");
        }

        return result;
      }) as never);

      expect((await run(file)).status).toBe("ready");
      expect(
        store.calls.filter((c) => c.update?.$set?.revisionId),
      ).toHaveLength(1);
    },
  );

  it.each(["initial", "rotation"])(
    "unconfirmed %s transition never authorizes later dispatch",
    async (boundary) => {
      const file = store.seed(uid);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const changes = (args[1] as { $set: Partial<FileSchema> }).$set;

        if (
          (boundary === "initial" && changes.status === "processing") ||
          (boundary === "rotation" && changes.revisionId)
        ) {
          return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
        }

        return Reflect.apply(original, File, args);
      }) as never);

      await expect(run(file)).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });

      if (boundary === "initial") {
        expect(vector.deletePoints).not.toHaveBeenCalled();
      }

      expect(embedding.embedDocuments).not.toHaveBeenCalled();
      expect(vector.upsertPoints).not.toHaveBeenCalled();
    },
  );

  it.each(["initial", "rotation"])(
    "unavailable readback at %s retains identity without guessing",
    async (boundary) => {
      const file = store.seed(uid);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const result = await Reflect.apply(original, File, args);
        const changes = (args[1] as { $set: Partial<FileSchema> }).$set;

        if (
          (boundary === "initial" && changes.status === "processing") ||
          (boundary === "rotation" && changes.revisionId)
        ) {
          vi.mocked(File.findOne).mockImplementation(() => {
            throw new ApiError("read unavailable", "SERVICE_UNAVAILABLE");
          });
        }

        return result;
      }) as never);

      await expect(run(file)).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
      expect(file.status).toBe("processing");
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
      expect(vector.upsertPoints).not.toHaveBeenCalled();

      if (boundary === "initial") {
        expect(vector.deletePoints).not.toHaveBeenCalled();
      }
    },
  );

  it.each(["delete", "absence"])(
    "deadline after %s settles unavailable with no rotation",
    async (boundary) => {
      const file = store.seed(uid);
      const r1 = file.revisionId;
      vi.mocked(
        boundary === "delete" ? vector.deletePoints : vector.confirmFileAbsent,
      ).mockImplementation(async () => operation.abort());

      await expect(run(file)).rejects.toMatchObject({
        code: "OPERATION_TIMEOUT",
      });
      expect(file).toMatchObject({ revisionId: r1, status: "failed" });
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
    },
  );

  it("failed compensation stays unavailable and never masks cleanup failure", async () => {
    const file = store.seed(uid);
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new Error("delete failure"),
    );
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      if ((args[1] as { $set: Partial<FileSchema> }).$set.status === "failed") {
        throw new Error("failed write unavailable");
      }

      return Reflect.apply(original, File, args);
    }) as never);

    await expect(run(file)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(file.status).toBe("processing");
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
  });

  it("post-delete parse failure retains failed R2 and retry safely rotates again", async () => {
    const file = store.seed(uid);
    const r1 = String(file.revisionId);

    await expect(
      replace(
        uid,
        String(file._id),
        {
          ...upload,
          mimeType: "application/pdf",
          bytes: Buffer.from("%PDF-1.7\ninvalid"),
        },
        operation,
      ),
    ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });

    const r2 = String(file.revisionId);

    expect(r2).not.toBe(r1);
    expect(file.status).toBe("failed");
    expect(vector.deletePoints).toHaveBeenCalledExactlyOnceWith({
      userId: uid,
      fileId: String(file._id),
      revisionId: r1,
    });

    const result = await run(file);

    expect(result.revisionId).not.toBe(r2);
    expect(result.status).toBe("ready");
    expect(vector.deletePoints).toHaveBeenLastCalledWith({
      userId: uid,
      fileId: String(file._id),
      revisionId: r2,
    });
    expect(vector.confirmFileAbsent).toHaveBeenCalledTimes(2);
  });

  it("unknown R2 upsert remains quarantined and blocks retry/removal/restart", async () => {
    const file = store.seed(uid);
    const r1 = String(file.revisionId);
    vi.mocked(vector.upsertPoints).mockRejectedValueOnce(
      new Error("unknown remote completion"),
    );

    await expect(run(file)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(file).toMatchObject({ status: "failed", recoveryRequired: true });
    expect(String(file.revisionId)).not.toBe(r1);
    await expect(run(file)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    await expect(remove(uid, String(file._id))).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    await expect(reconcile()).rejects.toThrow("operator recovery");
    expect(vector.deletePoints).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])(
    "startup uses current pointer before/after rotation=%s",
    async (afterRotation) => {
      const parent = projects.seed(uid);
      const file = store.seed(uid, { project: parent._id });
      const r1 = String(file.revisionId);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const changes = (args[1] as { $set: Partial<FileSchema> }).$set;
        const result = await Reflect.apply(original, File, args);

        if (
          (!afterRotation && changes.status === "processing") ||
          (afterRotation && changes.revisionId)
        ) {
          vi.mocked(File.findOne).mockImplementation(() => {
            throw new ApiError("read failed", "SERVICE_UNAVAILABLE");
          });
        }

        return result;
      }) as never);
      const findOne = vi.mocked(File.findOne).getMockImplementation()!;

      await expect(run(file)).rejects.toThrow();

      const managed = String(file.revisionId);

      expect(managed === r1).toBe(!afterRotation);

      vi.mocked(File.findOne).mockImplementation(findOne);
      await reconcile();

      expect(file.status).toBe("failed");
      expect(vector.deletePoints).toHaveBeenLastCalledWith({
        userId: uid,
        fileId: String(file._id),
        revisionId: managed,
      });
    },
  );

  it("late original transition cannot match a failed R1 retry cycle", async () => {
    const file = store.seed(uid, { status: "failed" });
    let late: unknown[] | undefined;
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      const changes = (args[1] as { $set: Partial<FileSchema> }).$set;

      if (!late && changes.status === "processing") {
        late = args;
        throw new Error("unresolved original");
      }

      return Reflect.apply(original, File, args);
    }) as never);

    await expect(run(file)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });

    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new ApiError("cleanup", "FILE_CLEANUP_FAILED"),
    );

    await expect(run(file)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(file.status).toBe("failed");
    expect(matchesFilter(file, late![0] as Record<string, unknown>)).toBe(
      false,
    );
    expect(await Reflect.apply(original, File, late!)).toMatchObject({
      matchedCount: 0,
    });
    expect((await run(file)).status).toBe("ready");
  });
});

describe("replacement concurrency, admission and frozen Ask scopes", () => {
  it("shares nonblocking lock with replace/PATCH/DELETE and holds through cleanup", async () => {
    const file = store.seed(uid);
    const entered = deferred();
    const release = deferred();
    vi.mocked(vector.deletePoints).mockImplementationOnce(async () => {
      entered.resolve();
      await release.promise;
    });
    const pending = run(file);
    await entered.promise;

    try {
      await expect(run(file)).rejects.toMatchObject({ code: "FILE_BUSY" });
      await expect(
        patch(uid, String(file._id), { name: "racing" }),
      ).rejects.toMatchObject({ code: "FILE_BUSY" });
      await expect(remove(uid, String(file._id))).rejects.toMatchObject({
        code: "FILE_BUSY",
      });
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
    } finally {
      release.resolve();
    }

    expect((await pending).status).toBe("ready");
  });

  it("replacement at 20 members consumes no slot and keeps parent nonempty", async () => {
    const parent = projects.seed(uid);
    const stamp = parent.updatedAt;
    const files = Array.from({ length: 20 }, () =>
      store.seed(uid, { project: parent._id }),
    );
    await run(files[0]!);

    await expect(removeProject(uid, String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_NOT_EMPTY",
    });
    expect(store.records.size).toBe(20);
    expect(parent.updatedAt).toEqual(stamp);
    expect(Project.updateOne).not.toHaveBeenCalled();
    expect(File.create).not.toHaveBeenCalled();
  });

  it("new File/Project scopes omit unavailable M, retain sibling and freeze old pairs", async () => {
    const parent = projects.seed(uid);
    const member = store.seed(uid, {
      project: parent._id,
      mimeType: "application/pdf",
    });
    const sibling = store.seed(uid, { project: parent._id });
    const before = await resolveScope(
      uid,
      { kind: "project", projectId: String(parent._id) },
      operation,
    );
    const entered = deferred();
    const release = deferred();
    vi.mocked(vector.deletePoints).mockImplementationOnce(async () => {
      entered.resolve();
      await release.promise;
    });
    const pending = run(member);
    await entered.promise;
    let during;

    try {
      await expect(
        resolveScope(
          uid,
          { kind: "file", fileId: String(member._id) },
          operation,
        ),
      ).rejects.toMatchObject({ code: "FILE_NOT_READY" });
      await expect(recheckScope(before, operation)).rejects.toMatchObject({
        code: "FILE_NOT_READY",
      });

      during = await resolveScope(
        uid,
        { kind: "project", projectId: String(parent._id) },
        operation,
      );

      expect(during.files.map((file) => file.id)).toEqual([
        String(sibling._id),
      ]);
    } finally {
      release.resolve();
    }

    const result = await pending;

    await expect(recheckScope(before, operation)).rejects.toMatchObject({
      code: "FILE_NOT_READY",
    });
    await expect(recheckScope(during!, operation)).resolves.toBeUndefined();
    expect(during!.files).toHaveLength(1);

    const after = await resolveScope(
      uid,
      { kind: "file", fileId: String(member._id) },
      operation,
    );

    expect(after.files[0]).toMatchObject({
      revisionId: result.revisionId,
      mimeType: "text/plain",
    });
  });

  it("empty eligible project stops without embedding/vector dispatch", async () => {
    const parent = projects.seed(uid);
    store.seed(uid, { project: parent._id, status: "failed" });

    await expect(
      resolveScope(
        uid,
        { kind: "project", projectId: String(parent._id) },
        operation,
      ),
    ).rejects.toMatchObject({ code: "PROJECT_NOT_READY" });
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
    expect(vector.upsertPoints).not.toHaveBeenCalled();
  });

  it("shares HTTP upload slots across root/member/replacement while processing", async () => {
    const file = store.seed(uid);
    const another = store.seed(uid);
    const parent = projects.seed(uid);
    const entered = deferred();
    const release = deferred();
    vi.mocked(embedding.embedDocuments).mockImplementationOnce(
      async (texts) => {
        entered.resolve();
        await release.promise;

        return texts.map(() => Array(768).fill(1));
      },
    );
    const pending = http(String(file._id))
      .attach("file", upload.bytes, "new.txt")
      .then((r) => r);
    await entered.promise;

    try {
      const paths = ["/api/files", "/api/projects/" + parent._id + "/files"];

      for (const path of paths) {
        const response = await request(app)
          .post(path)
          .auth(token, { type: "bearer" })
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
          .attach("file", upload.bytes, "new.txt");

        expect(response.status).toBe(429);
      }

      expect(
        (
          await http(String(another._id)).attach(
            "file",
            upload.bytes,
            "new.txt",
          )
        ).status,
      ).toBe(429);
    } finally {
      release.resolve();
    }

    expect((await pending).status).toBe(200);
    expect(
      (await http(String(another._id)).attach("file", upload.bytes, "new.txt"))
        .status,
    ).toBe(200);
  });

  it("shares attempt budget with ordinary upload and never resets it per route", async () => {
    const file = store.seed(uid);

    for (let i = 0; i < 10; i++) {
      const response =
        i % 2 === 0
          ? await http(String(file._id))
              .field("name", "rejected")
              .attach("file", upload.bytes, "new.txt")
          : await request(app)
              .post("/api/files")
              .auth(token, { type: "bearer" })
              .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
              .attach("wrong", upload.bytes, "new.txt");

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.status).not.toBe(429);
    }

    expect(
      (await http(String(file._id)).attach("file", upload.bytes, "new.txt"))
        .status,
    ).toBe(429);
    expect(File.updateOne).not.toHaveBeenCalled();
  });
});

describe("replacement settlement and shared processing faults", () => {
  it.each([false, true])(
    "complete-body disconnect preserves lease through settled success/failure=%s",
    async (fails) => {
      const file = store.seed(uid);
      const another = store.seed(uid);
      const entered = deferred();
      const release = deferred();
      let signal: AbortSignal | undefined;
      vi.mocked(embedding.embedDocuments).mockImplementationOnce(
        async (texts, op) => {
          signal = op.signal;
          entered.resolve();
          await release.promise;
          op.check();

          if (fails) {
            throw new Error("synthetic embed failure");
          }

          return texts.map(() => Array(768).fill(1));
        },
      );
      const pending = http(String(file._id)).attach(
        "file",
        upload.bytes,
        "new.txt",
      );
      pending.end(() => {});

      try {
        await entered.promise;
        const closed = new Promise<void>((done) =>
          pending.req.once("close", done),
        );
        pending.abort();
        await closed;

        expect(signal?.aborted).toBe(false);
        expect(
          (
            await http(String(another._id)).attach(
              "file",
              upload.bytes,
              "other.txt",
            )
          ).status,
        ).toBe(429);

        release.resolve();
        await vi.waitFor(() =>
          expect(file.status).toBe(fails ? "failed" : "ready"),
        );

        expect(vector.upsertPoints).toHaveBeenCalledTimes(fails ? 0 : 1);
        expect(
          (
            await http(String(another._id)).attach(
              "file",
              upload.bytes,
              "other.txt",
            )
          ).status,
        ).toBe(200);
      } finally {
        release.resolve();
        pending.abort();
      }
    },
  );

  it.each(["embed", "marker", "clear", "activation"])(
    "settled %s failure keeps R2 unavailable and compensates only its owned points",
    async (boundary) => {
      const file = store.seed(uid);
      const r1 = String(file.revisionId);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;

      if (boundary === "embed") {
        vi.mocked(embedding.embedDocuments).mockRejectedValueOnce(
          new Error("failed embed"),
        );
      } else {
        vi.mocked(File.updateOne).mockImplementation((async (
          ...args: unknown[]
        ) => {
          const changes = (args[1] as { $set: Partial<FileSchema> }).$set;

          if (
            (boundary === "marker" && changes.recoveryRequired === true) ||
            (boundary === "clear" &&
              changes.recoveryRequired === false &&
              changes.status === undefined) ||
            (boundary === "activation" && changes.status === "ready")
          ) {
            throw new Error("synthetic canonical fault");
          }

          return Reflect.apply(original, File, args);
        }) as never);
      }

      await expect(run(file)).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
      expect(file).toMatchObject({ status: "failed", recoveryRequired: false });

      const r2 = String(file.revisionId);

      expect(r2).not.toBe(r1);

      const deletes = vi
        .mocked(vector.deletePoints)
        .mock.calls.map(([scope]) => scope.revisionId);

      expect(deletes).toEqual(
        boundary === "clear" || boundary === "activation" ? [r1, r2] : [r1],
      );
      expect(vector.upsertPoints).toHaveBeenCalledTimes(
        boundary === "clear" || boundary === "activation" ? 1 : 0,
      );
    },
  );

  it("partial settled batches compensate R2 only; no old content restoration", async () => {
    const file = store.seed(uid);
    const r1 = String(file.revisionId);
    vi.mocked(embedding.embedDocuments)
      .mockImplementationOnce(async (texts) =>
        texts.map(() => Array(768).fill(1)),
      )
      .mockRejectedValueOnce(new Error("second embedding failed"));

    await expect(
      run(file, {
        ...upload,
        bytes: Buffer.from("Distinct evidence ".repeat(6500)),
      }),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(file.status).toBe("failed");
    expect(file.recoveryRequired).toBe(false);
    expect(vector.deletePoints).toHaveBeenNthCalledWith(1, {
      userId: uid,
      fileId: String(file._id),
      revisionId: r1,
    });
    expect(vector.deletePoints).toHaveBeenLastCalledWith({
      userId: uid,
      fileId: String(file._id),
      revisionId: String(file.revisionId),
    });
    expect(vector.upsertPoints).toHaveBeenCalledOnce();
  });

  it.each([false, true])(
    "confirmed ready survives lost activation ack, including expiry=%s",
    async (expires) => {
      const file = store.seed(uid);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const result = await Reflect.apply(original, File, args);

        if (
          (args[1] as { $set: Partial<FileSchema> }).$set.status === "ready"
        ) {
          if (expires) {
            operation.abort();
          }

          throw new Error("lost activation ack");
        }

        return result;
      }) as never);

      expect((await run(file)).status).toBe("ready");
      expect(vector.deletePoints).toHaveBeenCalledOnce();
    },
  );

  it("a pending upsert keeps lock/lease until completed, then expires without activation", async () => {
    const file = store.seed(uid);
    const entered = deferred();
    const release = deferred();
    vi.mocked(vector.upsertPoints).mockImplementationOnce(async () => {
      entered.resolve();
      await release.promise;
    });
    const pending = run(file);
    await entered.promise;

    try {
      operation.abort();

      await expect(remove(uid, String(file._id))).rejects.toMatchObject({
        code: "FILE_BUSY",
      });
      expect(file).toMatchObject({
        status: "processing",
        recoveryRequired: true,
      });
    } finally {
      release.resolve();
    }

    await expect(pending).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
    expect(file).toMatchObject({ status: "failed", recoveryRequired: false });
    expect(vector.deletePoints).toHaveBeenCalledTimes(2);
  });

  it.each([false, true])(
    "ordinary permanent deletion remains all-revision after replacement failed=%s",
    async (failed) => {
      const file = store.seed(uid);

      if (failed) {
        vi.mocked(embedding.embedDocuments).mockRejectedValueOnce(
          new Error("failure"),
        );

        await expect(run(file)).rejects.toThrow();
      } else {
        await run(file);
      }

      await remove(uid, String(file._id));

      expect(vector.deletePoints).toHaveBeenLastCalledWith({
        userId: uid,
        fileId: String(file._id),
      });
      expect(store.records.size).toBe(0);
    },
  );
});

describe("preserved creation acknowledgement boundary", () => {
  it.each([false, true])(
    "standalone creation failure after commit=%s retains exact compensation",
    async (committed) => {
      const original = vi.mocked(File.create).getMockImplementation()!;
      vi.mocked(File.create).mockImplementation((async (...args: unknown[]) => {
        if (committed) {
          await Reflect.apply(original, File, args);
        }

        throw new Error("creation acknowledgement lost");
      }) as never);

      await expect(ingest(uid, upload, operation)).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
      expect(store.records.size).toBe(committed ? 1 : 0);

      if (committed) {
        expect([...store.records.values()][0]).toMatchObject({
          status: "failed",
          recoveryRequired: false,
        });
      }

      expect(vector.deletePoints).not.toHaveBeenCalled();
      expect(vector.upsertPoints).not.toHaveBeenCalled();
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
    },
  );

  it("retry after old cleanup failure repeats R1 deletion before new revision", async () => {
    const file = store.seed(uid);
    const r1 = String(file.revisionId);
    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new ApiError("cleanup failed", "FILE_CLEANUP_FAILED"),
    );

    await expect(run(file)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(String(file.revisionId)).toBe(r1);
    expect((await run(file)).status).toBe("ready");
    expect(
      vi
        .mocked(vector.deletePoints)
        .mock.calls.map(([scope]) => scope.revisionId),
    ).toEqual([r1, r1]);
  });
});

describe("processing write replay fences across replacement retries", () => {
  it.each(["marker", "clear", "activation", "failure"])(
    "a delayed old %s write cannot match a later processing cycle",
    async (boundary) => {
      const file = store.seed(uid);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      let late: unknown[] | undefined;

      if (boundary === "failure") {
        vi.mocked(embedding.embedDocuments).mockRejectedValueOnce(
          new Error("settled failure"),
        );
      }

      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const changes = (args[1] as { $set: Partial<FileSchema> }).$set;
        const target =
          boundary === "marker"
            ? changes.recoveryRequired === true
            : boundary === "clear"
              ? changes.recoveryRequired === false &&
                changes.status === undefined
              : boundary === "activation"
                ? changes.status === "ready"
                : changes.status === "failed";

        if (!late && target) {
          late = args;
          throw new Error("unconfirmed delayed operation");
        }

        return Reflect.apply(original, File, args);
      }) as never);

      await expect(run(file)).rejects.toThrow();
      expect(late).toBeDefined();

      if (boundary === "failure") {
        // Failed write could still arrive; startup performs the guarded failure boundary.
        expect(file.status).toBe("processing");

        await reconcile();
      }

      expect(file.status).toBe("failed");

      const entered = deferred();
      const release = deferred();
      vi.mocked(vector.deletePoints).mockImplementationOnce(async () => {
        entered.resolve();
        await release.promise;
      });
      const retry = run(file);
      await entered.promise;

      try {
        expect(file.status).toBe("processing");
        expect(matchesFilter(file, late![0] as Record<string, unknown>)).toBe(
          false,
        );
        expect(await Reflect.apply(original, File, late!)).toMatchObject({
          matchedCount: 0,
        });
        expect(file.status).toBe("processing");
      } finally {
        release.resolve();
      }

      expect((await retry).status).toBe("ready");
    },
  );
});
