import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import resolveScope, { recheckScope } from "@services/rag/resolveScope";
import rag from "@services/rag.service";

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

const ask = (fileIds: string[]) =>
  rag.ask({
    userId: owner,
    fileIds,
    question: "Notice?",
    topK: 8,
    thinkingLevel: "MEDIUM",
    operation,
  });

describe("canonical all-or-nothing scope", () => {
  it("normalizes and deduplicates while selecting explicit eligible owner predicates", async () => {
    store.seed();
    const result = await resolveScope(
      owner.toUpperCase(),
      [fileId.toUpperCase(), fileId],
      operation,
    );

    expect(result.files).toEqual([
      { id: fileId, revisionId, name: "Agreement.txt", mimeType: "text/plain" },
    ]);
    expect(store.predicates[0]).toEqual({
      user: owner,
      project: null,
      _id: { $in: [fileId] },
      status: "ready",
      recoveryRequired: false,
    });
    expect(Object.isFrozen(result.files)).toBe(true);
  });

  it.each(
    [[], ["invalid"], ["$ne"], [fileId, "invalid"]].map((ids) => ({ ids })),
  )("rejects malformed scope $ids without AI/vector", async ({ ids }) => {
    await expect(ask(ids)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(store.find).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(["missing", "foreign", "mixed"])(
    "rejects %s scope without revealing ownership",
    async (kind) => {
      if (kind === "foreign") {
        store.seed({ user: new Types.ObjectId(otherOwner) });
      } else if (kind === "mixed") {
        store.seed();
      }

      await expect(
        ask(kind === "mixed" ? [fileId, secondId] : [fileId]),
      ).rejects.toMatchObject({ code: "FILE_NOT_FOUND" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each(["processing", "failed", "deleting", "recovery"])(
    "rejects owned %s scope before expensive work",
    async (state) => {
      store.seed(
        state === "recovery"
          ? { recoveryRequired: true }
          : { status: state as "processing" | "failed" | "deleting" },
      );

      await expect(ask([fileId])).rejects.toMatchObject({
        code: "FILE_NOT_READY",
      });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it("rechecks exact revisions but permits names to change", async () => {
    const file = store.seed();
    const snapshot = await resolveScope(owner, [fileId], operation);
    file.name = "Renamed.txt";

    await expect(recheckScope(snapshot, operation)).resolves.toBeUndefined();
    expect(snapshot.files[0]?.name).toBe("Agreement.txt");
    file.revisionId = new Types.ObjectId();
    await expect(recheckScope(snapshot, operation)).rejects.toMatchObject({
      code: "FILE_NOT_READY",
    });
  });

  it("rejects expired operations before canonical dispatch", async () => {
    operation.abort();

    await expect(ask([fileId])).rejects.toMatchObject({
      code: "OPERATION_TIMEOUT",
    });
    expect(store.find).not.toHaveBeenCalled();
  });
});
