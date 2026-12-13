import { beforeEach, describe, expect, it, vi } from "vitest";

import File from "@models/file.model";

import ingest from "@services/ingestion/ingest";
import reconcile from "@services/ingestion/reconcile";
import remove from "@services/file/remove";
import patch from "@services/file/patch";
import embedding from "@services/embedding.service";
import vector from "@services/vector.service";

import { createOperation } from "@utils/operation";

import { fileStore } from "./fixtures/fileStore.ts";
import { syntheticPdf } from "./fixtures/pdf.ts";

const uid = "507f1f77bcf86cd799439011";
const upload = {
  bytes: Buffer.from("Synthetic source evidence."),
  name: "Evidence",
  description: "",
  mimeType: "text/plain" as const,
};
let store: ReturnType<typeof fileStore>;

beforeEach(() => {
  store = fileStore();
  vi.spyOn(embedding, "embedDocuments").mockImplementation(async (texts) =>
    texts.map(() => Array(768).fill(1)),
  );
  vi.spyOn(vector, "upsertPoints").mockResolvedValue(undefined);
  vi.spyOn(vector, "deletePoints").mockResolvedValue(undefined);
});

const run = async (bytes = upload.bytes) => {
  const operation = createOperation(30000);

  try {
    return await ingest(uid, { ...upload, bytes }, operation);
  } finally {
    operation.dispose();
  }
};

describe("real parsing and guarded lifecycle with mocked external persistence", () => {
  it("indexes actual PDF evidence with physical pages through the unchanged pipeline", async () => {
    const operation = createOperation(30000);

    try {
      const result = await ingest(
        uid,
        {
          ...upload,
          bytes: syntheticPdf([
            ["First page evidence."],
            ["Second page evidence."],
          ]),
          mimeType: "application/pdf",
        },
        operation,
      );

      expect(result).toMatchObject({ status: "ready", projectId: null });
      expect(embedding.embedDocuments).toHaveBeenCalledWith(
        ["First page evidence.", "Second page evidence."],
        operation,
      );
      expect(vector.upsertPoints).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            payload: expect.objectContaining({
              chunk_index: 0,
              page_start: 1,
              page_end: 1,
            }),
          }),
          expect.objectContaining({
            payload: expect.objectContaining({
              chunk_index: 1,
              page_start: 2,
              page_end: 2,
            }),
          }),
        ]),
      );
    } finally {
      operation.dispose();
    }
  }, 30000);

  it("rejects malformed PDF before embedding or indexing", async () => {
    const operation = createOperation(30000);

    try {
      await expect(
        ingest(
          uid,
          {
            ...upload,
            bytes: Buffer.from("%PDF-1.7\ninvalid"),
            mimeType: "application/pdf",
          },
          operation,
        ),
      ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });
      expect(embedding.embedDocuments).not.toHaveBeenCalled();
      expect(vector.upsertPoints).not.toHaveBeenCalled();
      expect([...store.records.values()][0]?.status).toBe("failed");
    } finally {
      operation.dispose();
    }
  });

  it("activates only after completed writes and clears durable uncertainty", async () => {
    vi.mocked(vector.upsertPoints).mockImplementation(async () => {
      expect([...store.records.values()][0]).toMatchObject({
        status: "processing",
        recoveryRequired: true,
      });
    });
    const result = await run();

    expect(result).toMatchObject({ status: "ready", projectId: null });
    expect([...store.records.values()][0]).toMatchObject({
      status: "ready",
      recoveryRequired: false,
    });
    expect(
      store.calls
        .filter(({ method }) => method === "updateOne")
        .map(({ update }) => update?.$set),
    ).toEqual([
      { recoveryRequired: true, updatedAt: expect.any(Date) },
      { recoveryRequired: false, updatedAt: expect.any(Date) },
      { status: "ready", updatedAt: expect.any(Date) },
    ]);
    expect(JSON.stringify(store.calls)).not.toContain(
      "Synthetic source evidence",
    );
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });
  it("parser/provider failure stays failed with no vector write", async () => {
    vi.mocked(embedding.embedDocuments).mockRejectedValue(
      new Error("synthetic private provider error"),
    );

    await expect(run()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect([...store.records.values()][0]?.status).toBe("failed");
    expect(vector.upsertPoints).not.toHaveBeenCalled();
  });
  it("lost remote acknowledgement remains quarantined across restart and deletion", async () => {
    vi.mocked(vector.upsertPoints).mockRejectedValue(
      new Error("lost transport"),
    );

    await expect(run()).rejects.toMatchObject({ code: "FILE_CLEANUP_FAILED" });

    const record = [...store.records.values()][0]!;

    expect(record).toMatchObject({ status: "failed", recoveryRequired: true });
    expect(vector.deletePoints).not.toHaveBeenCalled();
    await expect(reconcile()).rejects.toThrow("operator recovery");
    await expect(remove(uid, record._id.toHexString())).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    expect(File.deleteOne).not.toHaveBeenCalled();
  });
  it("partial batches retain uncertainty and never activate", async () => {
    vi.mocked(vector.upsertPoints)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("lost second batch"));

    await expect(
      run(Buffer.from("Distinct evidence ".repeat(6500))),
    ).rejects.toMatchObject({ code: "FILE_CLEANUP_FAILED" });
    expect(vector.upsertPoints).toHaveBeenCalledTimes(2);
    expect([...store.records.values()][0]).toMatchObject({
      status: "failed",
      recoveryRequired: true,
    });
  }, 30000);
  it("awaits late writes after cancellation, then compensates exactly that revision", async () => {
    const operation = createOperation(30000);
    vi.mocked(vector.upsertPoints).mockImplementation(async () => {
      operation.abort();
    });

    try {
      await expect(ingest(uid, upload, operation)).rejects.toMatchObject({
        code: "OPERATION_TIMEOUT",
      });

      const record = [...store.records.values()][0]!;

      expect(record).toMatchObject({
        status: "failed",
        recoveryRequired: false,
      });
      expect(vector.deletePoints).toHaveBeenCalledWith({
        userId: uid,
        fileId: record._id.toHexString(),
        revisionId: record.revisionId.toHexString(),
      });
    } finally {
      operation.dispose();
    }
  });
  it("does not dispatch activation after the deadline expires", async () => {
    const started = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(started);
    const operation = createOperation(30000);
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      const result = await Reflect.apply(original, File, args);
      const update = args[1] as { $set: { recoveryRequired?: boolean } };

      if (update.$set.recoveryRequired === false) {
        clock.mockReturnValue(started + 30001);
      }

      return result;
    }) as never);

    try {
      await expect(ingest(uid, upload, operation)).rejects.toMatchObject({
        code: "OPERATION_TIMEOUT",
      });
      expect(
        store.calls.some(({ update }) => update?.$set?.status === "ready"),
      ).toBe(false);
      expect([...store.records.values()][0]).toMatchObject({
        status: "failed",
        recoveryRequired: false,
      });
      expect(vector.deletePoints).toHaveBeenCalledOnce();
    } finally {
      operation.dispose();
    }
  });

  it.each([false, true])(
    "resolves lost activation acknowledgement with deadline expiry=%s",
    async (expires) => {
      const started = Date.now();
      const clock = vi.spyOn(Date, "now").mockReturnValue(started);
      const operation = createOperation(30000);
      const original = vi.mocked(File.updateOne).getMockImplementation()!;
      vi.mocked(File.updateOne).mockImplementation((async (
        ...args: unknown[]
      ) => {
        const result = await Reflect.apply(original, File, args);
        const update = args[1] as { $set: { status?: string } };

        if (update.$set.status === "ready") {
          if (expires) {
            clock.mockReturnValue(started + 30001);
          }

          throw new Error("lost activation ack");
        }

        return result;
      }) as never);

      try {
        expect(await ingest(uid, upload, operation)).toMatchObject({
          status: "ready",
        });
        expect(vector.deletePoints).not.toHaveBeenCalled();
        expect(
          store.calls.filter(({ method }) => method === "findOne").at(-1)
            ?.filter,
        ).toMatchObject({
          _id: [...store.records.values()][0]!._id,
          user: uid,
          project: { $eq: null, $exists: true },
          revisionId: [...store.records.values()][0]!.revisionId,
        });
      } finally {
        operation.dispose();
      }
    },
  );

  it("returns confirmed ready when the deadline expires during activation acknowledgement", async () => {
    const started = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(started);
    const operation = createOperation(30000);
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      const result = await Reflect.apply(original, File, args);

      if ((args[1] as { $set: { status?: string } }).$set.status === "ready") {
        clock.mockReturnValue(started + 30001);
        operation.abort();
      }

      return result;
    }) as never);

    try {
      expect(await ingest(uid, upload, operation)).toMatchObject({
        status: "ready",
      });
      expect([...store.records.values()][0]).toMatchObject({
        status: "ready",
        recoveryRequired: false,
      });
      expect(operation.remaining()).toBe(0);
      expect(vector.deletePoints).not.toHaveBeenCalled();
    } finally {
      operation.dispose();
    }
  });

  it("returns a safe error when activation state cannot be confirmed after deadline expiry", async () => {
    const started = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(started);
    const operation = createOperation(30000);
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      const result = await Reflect.apply(original, File, args);

      if ((args[1] as { $set: { status?: string } }).$set.status === "ready") {
        clock.mockReturnValue(started + 30001);
        vi.mocked(File.findOne).mockImplementation(() => {
          throw new Error("synthetic canonical read unavailable");
        });
        throw new Error("lost activation ack");
      }

      return result;
    }) as never);

    try {
      await expect(ingest(uid, upload, operation)).rejects.toMatchObject({
        code: "SERVICE_UNAVAILABLE",
      });
      expect(vector.deletePoints).not.toHaveBeenCalled();
      expect([...store.records.values()][0]?.status).toBe("ready");
    } finally {
      operation.dispose();
    }
  });
  it("failed activation does not expose ready and cleans acknowledged points", async () => {
    const original = vi.mocked(File.updateOne).getMockImplementation()!;
    vi.mocked(File.updateOne).mockImplementation((async (
      ...args: unknown[]
    ) => {
      if ((args[1] as { $set: { status?: string } }).$set.status === "ready") {
        return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
      }

      return Reflect.apply(original, File, args);
    }) as never);

    await expect(run()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect([...store.records.values()][0]?.status).toBe("failed");
    expect(vector.deletePoints).toHaveBeenCalledOnce();
  });
  it("reconciles only interrupted exact revisions, preserving ready records", async () => {
    const ready = store.seed(uid);
    const interrupted = store.seed(uid, { status: "processing" });
    await reconcile();

    expect(ready.status).toBe("ready");
    expect(interrupted.status).toBe("failed");
    expect(vector.deletePoints).toHaveBeenCalledExactlyOnceWith({
      userId: uid,
      fileId: interrupted._id.toHexString(),
      revisionId: interrupted.revisionId.toHexString(),
    });
  });
  it("bounds startup recovery and leaves over-limit data untouched", async () => {
    for (let i = 0; i < 101; i++) {
      store.seed(uid, { status: "processing" });
    }

    await expect(reconcile()).rejects.toThrow("operator review");
    expect(File.updateOne).not.toHaveBeenCalled();
  });
  it("keeps failed deletion unavailable and retries before canonical removal", async () => {
    const record = store.seed(uid);
    vi.mocked(vector.deletePoints).mockRejectedValueOnce(
      new Error("unconfirmed delete"),
    );

    await expect(remove(uid, record._id.toHexString())).rejects.toThrow();
    expect(record.status).toBe("deleting");
    expect(File.deleteOne).not.toHaveBeenCalled();

    await remove(uid, record._id.toHexString());

    expect(vector.deletePoints).toHaveBeenLastCalledWith({
      userId: uid,
      fileId: record._id.toHexString(),
    });
    expect(store.records.size).toBe(0);
  });
  it("rejects conflicting processing mutations before any vector operation", async () => {
    const record = store.seed(uid, { status: "processing" });

    await expect(
      patch(uid, record._id.toHexString(), { name: "New" }),
    ).rejects.toMatchObject({ code: "FILE_BUSY" });
    await expect(remove(uid, record._id.toHexString())).rejects.toMatchObject({
      code: "FILE_BUSY",
    });
    expect(vector.deletePoints).not.toHaveBeenCalled();
  });
});
