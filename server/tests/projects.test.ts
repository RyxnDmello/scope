import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import mongoose, { Types } from "mongoose";

import app from "@/app";

import Project from "@models/project.model";
import File from "@models/file.model";
import User from "@models/user.model";
import Session from "@models/session.model";

import projects from "@services/project.service";
import reserve from "@services/project/reserve";
import files from "@services/file.service";
import ingest from "@services/ingestion/ingest";
import reconcile from "@services/ingestion/reconcile";
import embedding from "@services/embedding.service";
import vector from "@services/vector.service";
import { createAccessToken } from "@services/session/utils/token";

import { toPublicFile } from "@type/file";
import { toPublicProject } from "@type/project";

import { uploadLimiter } from "@middlewares/upload.middleware";

import env from "@constants/environment";
import { createOperation } from "@utils/operation";

import { fileStore } from "./fixtures/fileStore.ts";
import { projectStore, deferred } from "./fixtures/projectStore.ts";
import { syntheticPdf } from "./fixtures/pdf.ts";

const owner = "507f1f77bcf86cd799439011";
const foreign = "507f1f77bcf86cd799439012";
const input = {
  name: "Evidence",
  description: "",
  bytes: Buffer.from("Synthetic source: entitlement is 24 days."),
  mimeType: "text/plain" as const,
};
let store: ReturnType<typeof fileStore>;
let parents: ReturnType<typeof projectStore>;
let operation: ReturnType<typeof createOperation>;
let tokens: Record<string, string>;

beforeEach(async () => {
  store = fileStore();
  parents = projectStore(store);
  operation = createOperation(30000);
  tokens = Object.fromEntries(
    await Promise.all(
      [owner, foreign].map(async (id) => [
        id,
        await createAccessToken(id, new Types.ObjectId().toHexString()),
      ]),
    ),
  );
  for (const uid of [owner, foreign]) uploadLimiter.resetKey(uid);
  vi.spyOn(User, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(Session, "exists").mockResolvedValue({ _id: new Types.ObjectId() });
  vi.spyOn(embedding, "embedDocuments").mockImplementation(async (texts) =>
    texts.map(() => Array(768).fill(1)),
  );
  vi.spyOn(vector, "upsertPoints").mockResolvedValue(undefined);
  vi.spyOn(vector, "deletePoints").mockResolvedValue(undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new Error("Unexpected network dispatch");
    }),
  );
});

afterEach(() => {
  operation.dispose();
  vi.unstubAllGlobals();
});

const http = (
  method: "get" | "post" | "patch" | "delete",
  path: string,
  uid = owner,
) =>
  request(app)
    [method](path)
    .auth(tokens[uid]!, { type: "bearer" })
    .set("Origin", env.GLOBAL.CLIENT_ORIGIN);
const memberUpload = (id: string, uid = owner) =>
  http("post", "/api/projects/" + id + "/files", uid);
const reserveOne = (id: string) =>
  reserve(
    owner,
    id,
    new Types.ObjectId(),
    new Types.ObjectId(),
    input,
    operation,
  );
const noExternal = () => {
  expect(embedding.embedDocuments).not.toHaveBeenCalled();
  expect(vector.upsertPoints).not.toHaveBeenCalled();
  expect(vector.deletePoints).not.toHaveBeenCalled();
};

describe("T01/T02 project schema and private metadata API", () => {
  it("validates bounds/defaults and declares immutable owner/manual indexes", async () => {
    const parent = new Project({ user: owner, name: " Name " });
    await expect(parent.validate()).resolves.toBeUndefined();
    expect(parent.name).toBe("Name");
    expect(parent.description).toBe("");
    expect(Project.schema.path("user").options.immutable).toBe(true);
    expect(Project.schema.options.autoCreate).toBe(false);
    expect(Project.schema.options.autoIndex).toBe(false);
    expect(Project.schema.indexes()).toEqual([
      [{ user: 1, createdAt: -1, _id: -1 }, {}],
    ]);
    expect(File.schema.path("project").options.immutable).toBe(true);
    expect(File.schema.path("project").options.ref).toBe("project");
    expect(
      () => new Project({ name: "Safe", user: owner, files: [] }),
    ).toThrow();
    for (const fields of [
      { name: " " },
      { name: "x".repeat(256) },
      { description: "x".repeat(1001) },
    ]) {
      await expect(
        new Project({ user: owner, name: "Valid", ...fields }).validate(),
      ).rejects.toThrow();
    }
    const member = new File({
      user: owner,
      project: new Types.ObjectId(),
      revisionId: new Types.ObjectId(),
      name: "Member",
      status: "processing",
      mimeType: "text/plain",
      sizeBytes: 1,
    });
    await expect(member.validate()).resolves.toBeUndefined();
    expect(
      toPublicFile(store.seed(owner, { project: member.project })).projectId,
    ).toBe(String(member.project));
  });

  it("creates duplicate names and returns exactly the public DTO", async () => {
    for (let i = 0; i < 2; i++) {
      const response = await http("post", "/api/projects").send({
        name: "  Duplicate  ",
        description: " keep ",
      });
      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        name: "Duplicate",
        description: " keep ",
      });
      expect(Object.keys(response.body).sort()).toEqual(
        ["id", "name", "description", "createdAt", "updatedAt"].sort(),
      );
    }
    expect(parents.records.size).toBe(2);
    noExternal();
  });

  it("lists deterministically with a tie-break, owner count and out-of-range empty page", async () => {
    const createdAt = new Date("2026-01-01");
    const low = parents.seed(owner, {
      _id: new Types.ObjectId("507f1f77bcf86cd799439021"),
      createdAt,
    });
    const high = parents.seed(owner, {
      _id: new Types.ObjectId("507f1f77bcf86cd799439022"),
      createdAt,
    });
    parents.seed(foreign);
    const page = await http("get", "/api/projects?limit=1&offset=0");
    expect(page.status).toBe(200);
    expect(page.body).toEqual({
      projects: [toPublicProject(high)],
      total: 2,
      limit: 1,
      offset: 0,
    });
    expect(
      (await http("get", "/api/projects?offset=1")).body.projects[0].id,
    ).toBe(String(low._id));
    expect((await http("get", "/api/projects?offset=99")).body).toMatchObject({
      projects: [],
      total: 2,
    });
    noExternal();
  });

  it("gets, renames and deletes an empty project", async () => {
    const parent = parents.seed(owner);
    const path = "/api/projects/" + parent._id;
    expect((await http("get", path)).body.id).toBe(String(parent._id));
    expect(
      (await http("patch", path).send({ name: " Renamed " })).body.name,
    ).toBe("Renamed");
    expect((await http("delete", path)).status).toBe(204);
    expect(parents.records.size).toBe(0);
    noExternal();
  });

  it.each([
    {},
    { name: null },
    { name: 12 },
    { name: " " },
    { name: "x", user: foreign },
    { name: "x", projectId: owner },
    { name: "x", $set: { user: foreign } },
  ])("rejects invalid create metadata %j", async (body) => {
    expect((await http("post", "/api/projects").send(body)).status).toBe(422);
    expect(Project.create).not.toHaveBeenCalled();
    noExternal();
  });

  it("rejects missing auth, bad Origin, invalid IDs, extra queries and empty/immutable PATCH", async () => {
    const parent = parents.seed(owner);
    const path = "/api/projects/" + parent._id;
    expect((await request(app).get("/api/projects")).status).toBe(401);
    expect(
      (
        await http("post", "/api/projects")
          .set("Origin", "http://foreign.invalid")
          .send({ name: "x" })
      ).status,
    ).toBe(403);
    expect((await http("get", "/api/projects/invalid")).status).toBe(422);
    expect((await http("get", path + "?owner=" + owner)).status).toBe(422);
    expect((await http("get", "/api/projects?limit=101")).status).toBe(422);
    for (const body of [
      {},
      { user: owner },
      { projectId: null },
      { description: null },
    ]) {
      expect((await http("patch", path).send(body)).status).toBe(422);
    }
    noExternal();
  });
});

describe("T03/T04 exact ownership, root/member separation and individual management", () => {
  it("makes missing/foreign parents indistinguishable across member and metadata entry points", async () => {
    const parent = parents.seed(foreign);
    const missing = new Types.ObjectId();
    for (const suffix of ["", "/files"]) {
      const first = await http("get", "/api/projects/" + parent._id + suffix);
      const second = await http("get", "/api/projects/" + missing + suffix);
      expect(first.status).toBe(404);
      expect(first.body).toEqual(second.body);
    }
    for (const id of [String(parent._id), String(missing)]) {
      expect(
        (await memberUpload(id).attach("file", input.bytes, "e.txt")).body.code,
      ).toBe("PROJECT_NOT_FOUND");
    }
    expect(File.create).not.toHaveBeenCalled();
    noExternal();
  });

  it("separates root, other-project and other-owner lists; retains all member states", async () => {
    const parent = parents.seed(owner),
      other = parents.seed(owner);
    const root = store.seed(owner);
    for (const status of ["processing", "ready", "failed", "deleting"] as const)
      store.seed(owner, { project: parent._id, status });
    store.seed(owner, { project: other._id });
    store.seed(foreign, { project: parent._id });
    const malformed = store.seed(owner);
    delete (malformed as Partial<typeof malformed>).project;
    const rootPage = await http("get", "/api/files");
    expect(rootPage.body.files.map((file: { id: string }) => file.id)).toEqual([
      String(root._id),
    ]);
    const members = await http(
      "get",
      "/api/projects/" + parent._id + "/files?limit=2",
    );
    expect(members.body).toMatchObject({ total: 4, limit: 2 });
    expect(
      members.body.files.every(
        (file: { projectId: string }) => file.projectId === String(parent._id),
      ),
    ).toBe(true);
    expect(
      (await http("get", "/api/files?projectId=" + parent._id)).status,
    ).toBe(422);
    noExternal();
  });

  it("uses direct member GET/PATCH/DELETE with immutable content identity and all-revision cleanup", async () => {
    const parent = parents.seed(owner);
    const file = store.seed(owner, { project: parent._id });
    const path = "/api/files/" + file._id;
    expect((await http("get", path)).body.projectId).toBe(String(parent._id));
    const patched = await http("patch", path).send({
      name: " Renamed ",
      description: " preserved ",
    });
    expect(patched.status).toBe(200);
    expect(patched.body).toMatchObject({
      name: "Renamed",
      projectId: String(parent._id),
      revisionId: String(file.revisionId),
      description: " preserved ",
    });
    expect((await http("patch", path).send({ projectId: null })).status).toBe(
      422,
    );
    expect((await http("delete", path)).status).toBe(204);
    expect(vector.deletePoints).toHaveBeenCalledWith({
      userId: owner,
      fileId: String(file._id),
    });
    expect(File.deleteOne).toHaveBeenCalledWith(
      expect.objectContaining({
        user: owner,
        project: parent._id,
        revisionId: file.revisionId,
        status: "deleting",
        recoveryRequired: false,
      }),
    );
    expect(parents.records.has(String(parent._id))).toBe(true);
    expect(embedding.embedDocuments).not.toHaveBeenCalled();
  });

  it.each([
    "foreign-file",
    "foreign-parent",
    "orphan",
    "missing-membership",
    "invalid-membership",
  ])("denies %s before mutation or cleanup", async (kind) => {
    const parent = parents.seed(kind === "foreign-parent" ? foreign : owner);
    const file = store.seed(kind === "foreign-file" ? foreign : owner, {
      project: parent._id,
    });
    if (kind === "orphan") parents.records.clear();
    if (kind === "missing-membership")
      delete (file as Partial<typeof file>).project;
    if (kind === "invalid-membership")
      Object.assign(file, { project: String(parent._id) });
    for (const method of ["get", "patch", "delete"] as const) {
      const response =
        method === "patch"
          ? await http(method, "/api/files/" + file._id).send({ name: "x" })
          : await http(method, "/api/files/" + file._id);
      expect([404, 503]).toContain(response.status);
    }
    expect(File.updateOne).not.toHaveBeenCalled();
    expect(File.deleteOne).not.toHaveBeenCalled();
    noExternal();
  });
});

describe("T05/T08 direct shared ingestion and durable fault behavior", () => {
  it.each(["txt", "pdf"])(
    "parses actual local %s bytes and indexes exact member scope",
    async (format) => {
      const parent = parents.seed(owner);
      const response = await memberUpload(String(parent._id)).attach(
        "file",
        format === "pdf"
          ? syntheticPdf([["Synthetic PDF evidence."]])
          : input.bytes,
        "e." + format,
      );
      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        projectId: String(parent._id),
        status: "ready",
      });
      const created = store.calls.find((call) => call.method === "create")!;
      expect(created.filter).toMatchObject({
        project: String(parent._id),
        status: "processing",
      });
      expect(vector.upsertPoints).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            payload: expect.objectContaining({
              user_id: owner,
              file_id: response.body.id,
              revision_id: response.body.revisionId,
            }),
          }),
        ]),
      );
      expect(
        vi.mocked(vector.upsertPoints).mock.invocationCallOrder[0]!,
      ).toBeGreaterThan(
        vi.mocked(Project.updateOne).mock.invocationCallOrder[0]!,
      );
      const point = vi.mocked(vector.upsertPoints).mock.calls[0]![0][0]!;
      expect(point.payload).not.toHaveProperty("project_id");
    },
    30000,
  );

  it.each(["projectId", "owner", "revisionId", "status"])(
    "rejects multipart %s without reserving",
    async (field) => {
      const parent = parents.seed(owner);
      expect(
        (
          await memberUpload(String(parent._id))
            .field(field, owner)
            .attach("file", input.bytes, "e.txt")
        ).status,
      ).toBe(422);
      expect(store.records.size).toBe(0);
      noExternal();
    },
  );

  it("retains failed member capacity after settled provider failure", async () => {
    const parent = parents.seed(owner);
    vi.mocked(embedding.embedDocuments).mockRejectedValue(
      new Error("synthetic-private"),
    );
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect([...store.records.values()][0]).toMatchObject({
      project: parent._id,
      status: "failed",
      recoveryRequired: false,
    });
  });

  it("quarantines unknown upsert completion and blocks restart/deletion", async () => {
    const parent = parents.seed(owner);
    vi.mocked(vector.upsertPoints).mockRejectedValue(
      new Error("unknown completion"),
    );
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "FILE_CLEANUP_FAILED" });
    const file = [...store.records.values()][0]!;
    expect(file).toMatchObject({
      status: "failed",
      recoveryRequired: true,
      project: parent._id,
    });
    await expect(reconcile()).rejects.toThrow("Uncertain ingestion");
    await expect(files.remove(owner, String(file._id))).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });

  it("confirms ready after lost activation acknowledgement even after deadline", async () => {
    const parent = parents.seed(owner);
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      const result = await Reflect.apply(original, File, args);
      if ((args[1] as { $set: { status?: string } }).$set.status === "ready") {
        operation.abort();
        throw new Error("lost ack");
      }
      return result;
    }) as never);
    expect(
      await ingest(owner, input, operation, String(parent._id)),
    ).toMatchObject({ status: "ready", projectId: String(parent._id) });
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });
});

describe("T06/T07 capacity, parent write conflicts and ambiguous outcomes", () => {
  it("reserves 19 to 20 and rejects the 21st before provider work", async () => {
    const parent = parents.seed(owner);
    for (let index = 0; index < 19; index++)
      store.seed(owner, {
        project: parent._id,
        status: (["processing", "ready", "failed", "deleting"] as const)[
          index % 4
        ]!,
        recoveryRequired: index % 2 === 0,
      });
    await reserveOne(String(parent._id));
    expect(store.records.size).toBe(20);
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_CAPACITY_REACHED",
    });
    expect(store.records.size).toBe(20);
    noExternal();
    expect(Project.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        user: owner,
        _id: String(parent._id),
        updatedAt: expect.any(Date),
      }),
      { $set: { updatedAt: expect.any(Date) } },
      expect.objectContaining({ timestamps: false, runValidators: true }),
    );
  });

  it.each(["processing", "ready", "failed", "deleting"] as const)(
    "rejects project deletion with a %s member",
    async (status) => {
      const parent = parents.seed(owner);
      store.seed(owner, {
        project: parent._id,
        status,
        recoveryRequired: true,
      });
      await expect(
        projects.remove(owner, String(parent._id)),
      ).rejects.toMatchObject({ code: "PROJECT_NOT_EMPTY" });
      expect(Project.deleteOne).not.toHaveBeenCalled();
      noExternal();
    },
  );

  it("rejects inconsistent foreign-owned references for both reservation and deletion", async () => {
    const parent = parents.seed(owner);
    store.seed(foreign, { project: parent._id });
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(File.create).not.toHaveBeenCalled();
    expect(Project.deleteOne).not.toHaveBeenCalled();
    noExternal();
  });

  it("serializes racing reservations at the service guard and releases after settlement", async () => {
    const parent = parents.seed(owner);
    for (let index = 0; index < 19; index++)
      store.seed(owner, { project: parent._id });
    const entered = deferred(),
      release = deferred();
    const original = vi.mocked(Project.updateOne).getMockImplementation()!;
    vi.mocked(Project.updateOne).mockImplementationOnce((async (
      ...args: unknown[]
    ) => {
      entered.resolve();
      await release.promise;
      return Reflect.apply(original, Project, args);
    }) as never);
    const first = reserveOne(String(parent._id));
    await entered.promise;
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_BUSY",
    });
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_BUSY" });
    release.resolve();
    await first;
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_CAPACITY_REACHED",
    });
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_NOT_EMPTY" });
    expect(store.records.size).toBe(20);
    noExternal();
  });

  it("deletion winning prevents reservation and never leaves an orphan", async () => {
    const parent = parents.seed(owner);
    const entered = deferred(),
      release = deferred();
    const original = vi.mocked(Project.deleteOne).getMockImplementation()!;
    vi.mocked(Project.deleteOne).mockImplementationOnce((async (
      ...args: unknown[]
    ) => {
      entered.resolve();
      await release.promise;
      return Reflect.apply(original, Project, args);
    }) as never);
    const deleting = projects.remove(owner, String(parent._id));
    await entered.promise;
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_BUSY",
    });
    release.resolve();
    await deleting;
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_NOT_FOUND",
    });
    expect(store.records.size).toBe(0);
    noExternal();
  });

  it("releases the parent lock before external ingestion and deletion sees the reservation", async () => {
    const parent = parents.seed(owner);
    const entered = deferred(),
      release = deferred();
    vi.mocked(embedding.embedDocuments).mockImplementationOnce(
      async (texts) => {
        entered.resolve();
        await release.promise;
        return texts.map(() => Array(768).fill(1));
      },
    );
    const work = ingest(owner, input, operation, String(parent._id));
    await entered.promise;
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_NOT_EMPTY" });
    release.resolve();
    expect(await work).toMatchObject({ status: "ready" });
  });

  it("rolls back a failed child create and releases lock without provider dispatch", async () => {
    const parent = parents.seed(owner),
      previous = parent.updatedAt;
    vi.mocked(File.create).mockRejectedValueOnce(new Error("create failed"));
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect(store.records.size).toBe(0);
    expect(parents.records.get(String(parent._id))!.updatedAt).toEqual(
      previous,
    );
    await projects.remove(owner, String(parent._id));
    noExternal();
  });

  it("never dispatches on an unknown commit with no confirmed child", async () => {
    const parent = parents.seed(owner);
    parents.transaction.mockRejectedValueOnce(new Error("unknown commit"));
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(File.create).not.toHaveBeenCalled();
    noExternal();
  });

  it("accepts exact committed readback after simulated lost commit acknowledgement", async () => {
    const parent = parents.seed(owner);
    const original = parents.transaction.getMockImplementation()!;
    parents.transaction.mockImplementationOnce((async (...args: unknown[]) => {
      await Reflect.apply(original, mongoose.connection, args);
      throw new Error("lost commit ack");
    }) as never);
    expect(
      await ingest(owner, input, operation, String(parent._id)),
    ).toMatchObject({ status: "ready" });
    expect(File.create).toHaveBeenCalledOnce();
  });

  it("uses identical IDs when the transaction callback is retried", async () => {
    const parent = parents.seed(owner);
    const original = parents.transaction.getMockImplementation()!;
    parents.transaction.mockImplementationOnce((async (
      callback: () => Promise<unknown>,
    ) => {
      const before = { ...parent };
      await callback();
      const first = [...store.records.values()][0]!;
      store.records.clear();
      parents.records.set(String(parent._id), before);
      await callback();
      expect([...store.records.values()][0]!._id).toEqual(first._id);
      expect([...store.records.values()][0]!.revisionId).toEqual(
        first.revisionId,
      );
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
      return undefined;
    }) as never);
    await reserveOne(String(parent._id));
    expect(store.records.size).toBe(1);
    expect(original).toBeDefined();
    noExternal();
  });

  it("rejects a no-op parent guard and preserves both records on unconfirmed deletion", async () => {
    const parent = parents.seed(owner);
    vi.mocked(Project.updateOne).mockResolvedValueOnce({
      acknowledged: true,
      matchedCount: 1,
      modifiedCount: 0,
      upsertedCount: 0,
      upsertedId: null,
    });
    await expect(reserveOne(String(parent._id))).rejects.toMatchObject({
      code: "PROJECT_BUSY",
    });
    vi.mocked(Project.deleteOne).mockResolvedValueOnce({
      acknowledged: true,
      deletedCount: 0,
    });
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_BUSY" });
    expect(parents.records.size).toBe(1);
    expect(store.records.size).toBe(0);
    noExternal();
  });
});

describe("T09/T10 mixed recovery and standalone Ask compatibility", () => {
  it("recovers mixed processing records with exact membership/revision cleanup", async () => {
    const parent = parents.seed(owner);
    const root = store.seed(owner, { status: "processing" });
    const member = store.seed(owner, {
      status: "processing",
      project: parent._id,
    });
    await reconcile();
    expect(root.status).toBe("failed");
    expect(member.status).toBe("failed");
    expect(vector.deletePoints).toHaveBeenCalledWith({
      userId: owner,
      fileId: String(member._id),
      revisionId: String(member.revisionId),
    });
    expect(File.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: member._id,
        project: parent._id,
        revisionId: member.revisionId,
        status: "processing",
        recoveryRequired: false,
      }),
      expect.anything(),
      expect.anything(),
    );
  });

  it("keeps the global recovery bound at 100 across projects and root", async () => {
    const parent = parents.seed(owner);
    for (let index = 0; index < 101; index++)
      store.seed(owner, {
        status: "processing",
        project: index % 2 === 0 ? parent._id : null,
      });
    await expect(reconcile()).rejects.toThrow("operator review");
    expect(File.updateOne).not.toHaveBeenCalled();
    noExternal();
  });

  it("refuses orphan recovery before canonical mutation or vectors", async () => {
    store.seed(owner, { status: "processing", project: new Types.ObjectId() });
    await expect(reconcile()).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
    expect(File.updateOne).not.toHaveBeenCalled();
    noExternal();
  });

  it("keeps member Ask to one owned file and rejects an inaccessible parent before AI", async () => {
    const parent = parents.seed(owner),
      member = store.seed(owner, { project: parent._id });
    store.seed(owner, { project: parent._id });
    vi.spyOn(embedding, "embedQuery").mockResolvedValue(Array(768).fill(1));
    vi.spyOn(vector, "retrieve").mockResolvedValue([]);

    const events = await files.ask(
      owner,
      String(member._id),
      "What is stated?",
      operation,
    );
    for await (const event of events) void event;

    expect(vector.retrieve).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "file",
        projectId: String(parent._id),
        files: [expect.objectContaining({ id: String(member._id) })],
      }),
      expect.any(Array),
      "What is stated?",
      8,
      operation,
    );
    vi.mocked(embedding.embedQuery).mockClear();
    vi.mocked(vector.retrieve).mockClear();
    parent.user = new Types.ObjectId(foreign);

    await expect(
      files.ask(owner, String(member._id), "What is stated?", operation),
    ).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
    expect(embedding.embedQuery).not.toHaveBeenCalled();
    expect(vector.retrieve).not.toHaveBeenCalled();
    noExternal();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("Additional admission, confirmation and recovery fault boundaries", () => {
  it("shares per-user admission between root and member upload and releases after settlement", async () => {
    const parent = parents.seed(owner);
    const entered = deferred(),
      release = deferred();
    vi.mocked(embedding.embedDocuments).mockImplementationOnce(
      async (texts) => {
        entered.resolve();
        await release.promise;
        return texts.map(() => Array(768).fill(1));
      },
    );
    const pending = memberUpload(String(parent._id))
      .attach("file", input.bytes, "member.txt")
      .then((response) => response);
    await entered.promise;

    try {
      expect(
        (
          await http("post", "/api/files").attach(
            "file",
            input.bytes,
            "root.txt",
          )
        ).status,
      ).toBe(429);
      expect(
        (
          await memberUpload(String(parent._id)).attach(
            "file",
            input.bytes,
            "second.txt",
          )
        ).status,
      ).toBe(429);
    } finally {
      release.resolve();
    }

    expect((await pending).status).toBe(201);
    expect(
      (await http("post", "/api/files").attach("file", input.bytes, "root.txt"))
        .status,
    ).toBe(201);
  });

  it("shares the ten-attempt limiter between root and member routes", async () => {
    const parent = parents.seed(owner);
    for (let index = 0; index < 10; index++) {
      const response =
        index % 2 === 0
          ? await http("post", "/api/files").attach(
              "file",
              Buffer.from([0xff]),
              "invalid.txt",
            )
          : await memberUpload(String(parent._id)).attach(
              "file",
              Buffer.from([0xff]),
              "invalid.txt",
            );
      expect(response.status).toBe(422);
    }
    expect(
      (
        await memberUpload(String(parent._id)).attach(
          "file",
          input.bytes,
          "valid.txt",
        )
      ).status,
    ).toBe(429);
    expect(store.records.size).toBe(0);
    noExternal();
  });

  it("rejects full project upload without parsing/AI/vector work", async () => {
    const parent = parents.seed(owner);
    for (let index = 0; index < 20; index++)
      store.seed(owner, { project: parent._id, status: "failed" });
    const response = await memberUpload(String(parent._id)).attach(
      "file",
      input.bytes,
      "valid.txt",
    );
    expect(response.status).toBe(409);
    expect(response.body.code).toBe("PROJECT_CAPACITY_REACHED");
    expect(File.create).not.toHaveBeenCalled();
    noExternal();
  });

  it("holds the canonical member until failed vector cleanup can be retried", async () => {
    const parent = parents.seed(owner),
      file = store.seed(owner, { project: parent._id });
    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new Error("cleanup unavailable"),
    );
    await expect(files.remove(owner, String(file._id))).rejects.toThrow();
    expect(file.status).toBe("deleting");
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_NOT_EMPTY" });
    await files.remove(owner, String(file._id));
    await projects.remove(owner, String(parent._id));
    expect(store.records.size).toBe(0);
    expect(parents.records.size).toBe(0);
  });

  it("refuses a changed canonical membership before parser/provider work", async () => {
    const parent = parents.seed(owner);
    const original = parents.transaction.getMockImplementation()!;
    parents.transaction.mockImplementationOnce((async (...args: unknown[]) => {
      await Reflect.apply(original, mongoose.connection, args);
      Object.assign([...store.records.values()][0]!, {
        project: new Types.ObjectId(),
      });
    }) as never);
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    noExternal();
  });

  it("never compensates after a parent validation failure during ingestion", async () => {
    const parent = parents.seed(owner);
    vi.mocked(embedding.embedDocuments).mockImplementationOnce(
      async (texts) => {
        parents.records.clear();
        return texts.map(() => Array(768).fill(1));
      },
    );
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
    expect(vector.upsertPoints).not.toHaveBeenCalled();
    expect(vector.deletePoints).not.toHaveBeenCalled();
    expect([...store.records.values()][0]!.recoveryRequired).toBe(true);
  });

  it("retains failed member state if the deadline expires immediately after reservation", async () => {
    const parent = parents.seed(owner);
    const original = parents.transaction.getMockImplementation()!;
    parents.transaction.mockImplementationOnce((async (...args: unknown[]) => {
      await Reflect.apply(original, mongoose.connection, args);
      operation.abort();
    }) as never);
    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
    expect([...store.records.values()][0]!.status).toBe("failed");
    noExternal();
  });

  it("confirms deletion after simulated lost commit acknowledgement", async () => {
    const parent = parents.seed(owner);
    const original = parents.transaction.getMockImplementation()!;
    parents.transaction.mockImplementationOnce((async (...args: unknown[]) => {
      await Reflect.apply(original, mongoose.connection, args);
      throw new Error("lost deletion acknowledgement");
    }) as never);
    await projects.remove(owner, String(parent._id));
    expect(parents.records.size).toBe(0);
    noExternal();
  });

  it("does not report deletion success when a transaction failed before deleting", async () => {
    const parent = parents.seed(owner);
    parents.transaction.mockRejectedValueOnce(
      new Error("unconfirmed transaction"),
    );
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(parents.records.size).toBe(1);
    await projects.remove(owner, String(parent._id));
    noExternal();
  });

  it("preserves recovery quarantine when interrupted cleanup fails", async () => {
    const parent = parents.seed(owner);
    const file = store.seed(owner, {
      project: parent._id,
      status: "processing",
    });
    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new Error("cleanup failed"),
    );
    await expect(reconcile()).rejects.toThrow("cleanup failed");
    expect(file.status).toBe("failed");
    expect(store.records.size).toBe(1);
    await expect(
      projects.remove(owner, String(parent._id)),
    ).rejects.toMatchObject({ code: "PROJECT_NOT_EMPTY" });
  });

  it("rejects malformed interrupted membership before canonical cleanup", async () => {
    const file = store.seed(owner, { status: "processing" });
    delete (file as Partial<typeof file>).project;
    await expect(reconcile()).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect(File.updateOne).not.toHaveBeenCalled();
    noExternal();
  });
});

describe("Member upload transport ownership", () => {
  it.each([false, true])(
    "settles complete member bytes after disconnect (failure: %s)",
    async (fails) => {
      const parent = parents.seed(owner);
      const entered = deferred(),
        release = deferred();
      let signal: AbortSignal | undefined;
      vi.mocked(embedding.embedDocuments).mockImplementationOnce(
        async (texts, current) => {
          signal = current.signal;
          entered.resolve();
          await release.promise;
          current.check();

          if (fails) {
            throw new Error("synthetic provider failure");
          }

          return texts.map(() => Array(768).fill(1));
        },
      );
      const pending = memberUpload(String(parent._id)).attach(
        "file",
        input.bytes,
        "owned.txt",
      );
      pending.end(() => {});

      try {
        await entered.promise;
        const closed = new Promise<void>((resolve) => {
          pending.req.once("close", resolve);
        });
        pending.abort();
        await closed;
        expect(signal?.aborted).toBe(false);
        expect(
          (
            await http("post", "/api/files").attach(
              "file",
              input.bytes,
              "busy.txt",
            )
          ).status,
        ).toBe(429);
        release.resolve();
        await vi.waitFor(() =>
          expect([...store.records.values()][0]?.status).toBe(
            fails ? "failed" : "ready",
          ),
        );
        const page = await http(
          "get",
          "/api/projects/" + parent._id + "/files",
        );
        expect(page.body.files).toMatchObject([
          { projectId: String(parent._id), status: fails ? "failed" : "ready" },
        ]);
        expect(
          (
            await http("post", "/api/files").attach(
              "file",
              input.bytes,
              "released.txt",
            )
          ).status,
        ).toBe(201);
      } finally {
        release.resolve();
        pending.abort();
      }
    },
  );
});

describe("Deadline checks after canonical parent reads", () => {
  it("does not dispatch indexing if the deadline expires during parent revalidation", async () => {
    const parent = parents.seed(owner);
    const original = vi.mocked(Project.findOne).getMockImplementation()!;
    vi.mocked(Project.findOne).mockImplementation(((...args: unknown[]) => {
      if ([...store.records.values()].some((file) => file.recoveryRequired)) {
        operation.abort();
      }

      return Reflect.apply(original, Project, args);
    }) as never);

    await expect(
      ingest(owner, input, operation, String(parent._id)),
    ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
    expect(vector.upsertPoints).not.toHaveBeenCalled();
    expect([...store.records.values()][0]).toMatchObject({
      status: "failed",
      recoveryRequired: false,
    });
  });
});

describe("Standalone creation compatibility", () => {
  it("preserves the safe ingestion error when standalone creation fails", async () => {
    vi.mocked(File.create).mockRejectedValueOnce(
      new Error("synthetic private create error"),
    );
    await expect(ingest(owner, input, operation)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect(store.records.size).toBe(0);
    noExternal();
  });

  it("retains a failed standalone row after lost create acknowledgement without dispatch", async () => {
    const original = vi.mocked(File.create).getMockImplementation()!;
    vi.mocked(File.create).mockImplementationOnce((async (
      ...args: unknown[]
    ) => {
      await Reflect.apply(original, File, args);
      throw new Error("lost standalone create acknowledgement");
    }) as never);
    await expect(ingest(owner, input, operation)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect([...store.records.values()][0]).toMatchObject({
      project: null,
      status: "failed",
      recoveryRequired: false,
    });
    noExternal();
  });
});
