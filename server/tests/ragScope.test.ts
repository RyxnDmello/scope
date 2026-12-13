import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import resolveScope, { recheckScope } from "@services/rag/resolveScope";
import rag from "@services/rag.service";

import type { AskSelector } from "@type/rag";
import type { FileSchema } from "@models/file.model";

import { createOperation } from "@utils/operation";

import {
  canonicalStore,
  fileId,
  otherOwner,
  owner,
  revisionId,
  secondId,
} from "./fixtures/rag.ts";

let store: ReturnType<typeof canonicalStore>;
let operation: ReturnType<typeof createOperation>;
const file: AskSelector = { kind: "file", fileId };
const project: AskSelector = { kind: "project", projectId: secondId };

beforeEach(() => {
  store = canonicalStore();
  operation = createOperation(5000);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new Error("Unexpected external work");
    }),
  );
});

afterEach(() => {
  operation.dispose();
  vi.unstubAllGlobals();
});

const ask = (
  selector: AskSelector = file,
  topK = selector?.kind === "file" ? 8 : 12,
  thinkingLevel: "MEDIUM" | "HIGH" = selector?.kind === "file"
    ? "MEDIUM"
    : "HIGH",
) =>
  rag.ask({
    userId: owner,
    selector,
    question: "Notice?",
    topK,
    thinkingLevel,
    operation,
  });

describe("canonical File and Project Ask scope", () => {
  it("normalizes one file identity and freezes explicit null membership", async () => {
    store.seed();
    const result = await resolveScope(
      owner.toUpperCase(),
      { kind: "file", fileId: fileId.toUpperCase() },
      operation,
    );
    expect(result.files).toEqual([
      {
        id: fileId,
        projectId: null,
        revisionId,
        name: "Agreement.txt",
        mimeType: "text/plain",
      },
    ]);
    expect(store.predicates[0]).toEqual({ user: owner, _id: fileId });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.files)).toBe(true);
    expect(Object.isFrozen(result.files[0])).toBe(true);
  });

  it.each([
    null,
    [],
    {},
    { kind: "other", fileId },
    { kind: "file", fileId: "invalid" },
    { kind: "file", fileId, projectId: secondId },
    { kind: "file", fileIds: [fileId] },
  ])("rejects invalid/mixed selector %j without dispatch", async (selector) => {
    await expect(ask(selector as AskSelector)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(store.find).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [7, "MEDIUM"],
    [12, "HIGH"],
    [8, "HIGH"],
  ] as const)("rejects File policy %s/%s", async (k, level) => {
    await expect(ask(file, k, level)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(store.find).not.toHaveBeenCalled();
  });

  it.each([
    [8, "MEDIUM"],
    [12, "MEDIUM"],
  ] as const)("rejects Project policy %s/%s", async (k, level) => {
    await expect(ask(project, k, level)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(store.find).not.toHaveBeenCalled();
  });

  it.each(["missing", "foreign"])(
    "rejects %s file without revealing ownership",
    async (kind) => {
      if (kind === "foreign")
        store.seed({ user: new Types.ObjectId(otherOwner) });
      await expect(ask()).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each(["processing", "failed", "deleting", "recovery"])(
    "rejects owned %s file before expensive work",
    async (state) => {
      store.seed(
        state === "recovery"
          ? { recoveryRequired: true }
          : { status: state as FileSchema["status"] },
      );
      await expect(ask()).rejects.toMatchObject({ code: "FILE_NOT_READY" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each([undefined, "507f1f77bcf86cd799439015"])(
    "rejects malformed membership %s",
    async (membership) => {
      const row = store.seed();
      Object.assign(row, { project: membership });
      await expect(ask()).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each(["missing", "foreign"])(
    "rejects member with %s parent",
    async (kind) => {
      store.seed({ project: new Types.ObjectId(secondId) });
      if (kind === "foreign")
        store.seedProject({ user: new Types.ObjectId(otherOwner) });
      await expect(ask()).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it("selects exactly one member without expanding to its siblings", async () => {
    const parent = store.seedProject();
    store.seed({ project: parent._id });
    store.seed({ _id: new Types.ObjectId(), project: parent._id });
    const result = await resolveScope(owner, file, operation);
    expect(result.kind).toBe("file");
    expect(result.projectId).toBe(secondId);
    expect(result.files.map((f) => f.id)).toEqual([fileId]);
  });

  it("selects all eligible project members across states without pagination", async () => {
    const parent = store.seedProject();
    const eligible = store.seed({ project: parent._id });
    for (const status of ["processing", "failed", "deleting"] as const)
      store.seed({ _id: new Types.ObjectId(), project: parent._id, status });
    store.seed({
      _id: new Types.ObjectId(),
      project: parent._id,
      recoveryRequired: true,
    });
    store.seed({ _id: new Types.ObjectId() });
    store.seed({ _id: new Types.ObjectId(), project: new Types.ObjectId() });
    const result = await resolveScope(owner, project, operation);
    expect(result.files.map((f) => f.id)).toEqual([String(eligible._id)]);
    expect(store.predicates).toEqual([{ user: owner, project: secondId }]);
    const chain = store.find.mock.results[0]!.value;
    expect(chain.maxTimeMS).toHaveBeenCalledWith(expect.any(Number));
  });

  it.each(["missing", "foreign"])(
    "rejects %s project before children or AI",
    async (kind) => {
      if (kind === "foreign")
        store.seedProject({ user: new Types.ObjectId(otherOwner) });
      await expect(ask(project)).rejects.toMatchObject({
        code: "PROJECT_NOT_FOUND",
      });
      expect(store.find).not.toHaveBeenCalled();
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each([false, true])(
    "rejects empty/unavailable-only project (%s) without AI",
    async (unavailable) => {
      const parent = store.seedProject();
      if (unavailable) store.seed({ project: parent._id, status: "failed" });
      await expect(ask(project)).rejects.toMatchObject({
        code: "PROJECT_NOT_READY",
      });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it("detects foreign references rather than silently omitting them", async () => {
    const parent = store.seedProject();
    store.seed({ project: parent._id });
    store.seed({
      _id: new Types.ObjectId(),
      project: parent._id,
      user: new Types.ObjectId(otherOwner),
    });
    await expect(ask(project)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([20, 21])(
    "checks complete %s-member canonical bound across all states",
    async (count) => {
      const parent = store.seedProject();
      for (let i = 0; i < count; i++)
        store.seed({
          _id: new Types.ObjectId(),
          project: parent._id,
          status: i === count - 1 ? "ready" : "failed",
        });
      if (count === 20)
        expect(
          (await resolveScope(owner, project, operation)).files,
        ).toHaveLength(1);
      else
        await expect(ask(project)).rejects.toMatchObject({
          code: "SERVICE_UNAVAILABLE",
        });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each([
    { status: "unknown" },
    { recoveryRequired: "false" },
    { revisionId: revisionId },
    { name: "" },
    { mimeType: "image/png" },
    { _id: fileId },
  ])("rejects corrupt canonical fields %j", async (fields) => {
    const parent = store.seedProject();
    Object.assign(store.seed({ project: parent._id }), fields);
    await expect(ask(project)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects duplicate canonical identities", async () => {
    const parent = store.seedProject();
    store.seed({ project: parent._id });
    store.seed({ project: parent._id });
    await expect(ask(project)).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
  });

  it("retains snapshot names and selected set through renames and new uploads", async () => {
    const parent = store.seedProject();
    const row = store.seed({ project: parent._id });
    const snapshot = await resolveScope(owner, project, operation);
    row.name = "Renamed.txt";
    parent.name = "Renamed project";
    store.seed({ _id: new Types.ObjectId(), project: parent._id });
    await expect(recheckScope(snapshot, operation)).resolves.toBeUndefined();
    expect(snapshot.files).toHaveLength(1);
    expect(snapshot.files[0]!.name).toBe("Agreement.txt");
  });

  it.each([
    "revision",
    "mime",
    "owner",
    "membership",
    "status",
    "recovery",
    "missing",
    "parent",
  ])("invalidates exact snapshot on %s change", async (change) => {
    const parent = store.seedProject();
    const row = store.seed({ project: parent._id });
    const snapshot = await resolveScope(owner, project, operation);
    if (change === "revision") row.revisionId = new Types.ObjectId();
    if (change === "mime") row.mimeType = "application/pdf";
    if (change === "owner") row.user = new Types.ObjectId(otherOwner);
    if (change === "membership") row.project = null;
    if (change === "status") row.status = "deleting";
    if (change === "recovery") row.recoveryRequired = true;
    if (change === "missing") store.files.length = 0;
    if (change === "parent") store.projects.length = 0;
    await expect(recheckScope(snapshot, operation)).rejects.toMatchObject({
      code: change === "parent" ? "PROJECT_NOT_FOUND" : "FILE_NOT_READY",
    });
  });

  it("rejects expired operations before canonical dispatch", async () => {
    operation.abort();
    await expect(ask()).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
    expect(store.find).not.toHaveBeenCalled();
  });
});
