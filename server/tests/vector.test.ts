import { beforeEach, describe, expect, it, vi } from "vitest";

import qdrant from "@config/qdrant.config";

import {
  setupVectorCollection,
  verifyVectorCollection,
  vectorMetadata,
  textIndexParams,
} from "@services/vector/compatibility";
import {
  createVectorPoints,
  deletePoints,
  confirmFileAbsent,
  fileVectorFilter,
  upsertPoints,
} from "@services/vector/persistence";

vi.mock("@config/qdrant.config", () => ({
  default: {
    getCollection: vi.fn(),
    collectionExists: vi.fn(),
    createCollection: vi.fn(),
    createPayloadIndex: vi.fn(),
    upsert: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
}));

const scope = {
  userId: "507f1f77bcf86cd799439011",
  fileId: "507f1f77bcf86cd799439012",
  revisionId: "507f1f77bcf86cd799439013",
};

const collection = () => ({
  config: {
    params: { vectors: { size: 768, distance: "Cosine" } },
    metadata: vectorMetadata,
  },
  payload_schema: {
    ...Object.fromEntries(
      ["user_id", "file_id", "revision_id"].map((key) => [
        key,
        { data_type: "keyword" },
      ]),
    ),
    text: { data_type: "text", params: textIndexParams, points: 0 },
  },
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(qdrant.getCollection).mockResolvedValue(collection() as never);
  vi.mocked(qdrant.collectionExists).mockResolvedValue({ exists: true });
  vi.mocked(qdrant.upsert).mockResolvedValue({ status: "completed" });
  vi.mocked(qdrant.delete).mockResolvedValue({ status: "completed" });
  vi.mocked(qdrant.count).mockResolvedValue({ count: 0 });
});

describe("vector schema, explicit setup and acknowledgement", () => {
  it("checks compatible metadata and keyword indexes without writes", async () => {
    await verifyVectorCollection();

    expect(qdrant.createCollection).not.toHaveBeenCalled();
    expect(qdrant.createPayloadIndex).not.toHaveBeenCalled();
  });
  it.each([
    {
      params: { vectors: { size: 42, distance: "Cosine" } },
      metadata: vectorMetadata,
    },
    {
      params: { vectors: { size: 768, distance: "Dot" } },
      metadata: vectorMetadata,
    },
    { params: { vectors: { size: 768, distance: "Cosine" } }, metadata: {} },
    {
      params: { vectors: { other: { size: 768, distance: "Cosine" } } },
      metadata: vectorMetadata,
    },
  ])("rejects incompatible or unlabeled embedding spaces", async (config) => {
    vi.mocked(qdrant.getCollection).mockResolvedValue({
      ...collection(),
      config,
    } as never);

    await expect(setupVectorCollection()).rejects.toThrow("Incompatible");
    expect(qdrant.createCollection).not.toHaveBeenCalled();
    expect(qdrant.createPayloadIndex).not.toHaveBeenCalled();
  });
  it("requires all keyword indexes", async () => {
    vi.mocked(qdrant.getCollection).mockResolvedValue({
      ...collection(),
      payload_schema: {},
    } as never);

    await expect(verifyVectorCollection()).rejects.toThrow("keyword indexes");
  });
  it("explicit setup only creates missing compatible resources", async () => {
    vi.mocked(qdrant.collectionExists).mockResolvedValue({ exists: false });
    vi.mocked(qdrant.createCollection).mockResolvedValue(true);
    vi.mocked(qdrant.getCollection).mockResolvedValueOnce({
      ...collection(),
      payload_schema: {},
    } as never);
    vi.mocked(qdrant.createPayloadIndex).mockResolvedValue({
      status: "completed",
    });
    await setupVectorCollection();

    expect(qdrant.createCollection).toHaveBeenCalledWith("document_chunks", {
      vectors: { size: 768, distance: "Cosine" },
      metadata: vectorMetadata,
    });
    expect(qdrant.createPayloadIndex).toHaveBeenCalledTimes(4);
    expect(qdrant.createPayloadIndex).toHaveBeenCalledWith("document_chunks", {
      field_name: "text",
      field_schema: textIndexParams,
      wait: true,
    });
  });
  it("requires explicit setup for a missing BM25 index and preserves dense resources", async () => {
    const existing = collection();
    const { text, ...keywords } = existing.payload_schema;
    vi.mocked(qdrant.getCollection).mockResolvedValue({
      ...existing,
      payload_schema: keywords,
    } as never);

    await expect(verifyVectorCollection()).rejects.toThrow("BM25 text index");
    expect(qdrant.createPayloadIndex).not.toHaveBeenCalled();
    vi.mocked(qdrant.getCollection)
      .mockResolvedValueOnce({
        ...existing,
        payload_schema: keywords,
      } as never)
      .mockResolvedValueOnce(existing as never);
    vi.mocked(qdrant.createPayloadIndex).mockResolvedValue({
      status: "completed",
    });

    await setupVectorCollection();

    expect(qdrant.createCollection).not.toHaveBeenCalled();
    expect(qdrant.createPayloadIndex).toHaveBeenCalledExactlyOnceWith(
      "document_chunks",
      {
        field_name: "text",
        field_schema: textIndexParams,
        wait: true,
      },
    );
  });
  it.each([
    { tokenizer: "prefix" },
    { lowercase: false },
    { min_token_len: 2 },
    { max_token_len: 40 },
    { scoring: false },
    { scoring: undefined },
    { ascii_folding: true },
    { stemmer: { type: "snowball", language: "english" } },
    { stopwords: "english" },
  ])(
    "never rebuilds an incompatible existing text index %j",
    async (change) => {
      vi.mocked(qdrant.getCollection).mockResolvedValue({
        ...collection(),
        payload_schema: {
          ...collection().payload_schema,
          text: {
            data_type: "text",
            params: { ...textIndexParams, ...change },
            points: 0,
          },
        },
      } as never);

      await expect(setupVectorCollection()).rejects.toThrow(
        "Incompatible vector text index",
      );
      expect(qdrant.createPayloadIndex).not.toHaveBeenCalled();
      expect(qdrant.createCollection).not.toHaveBeenCalled();
    },
  );
  it("rejects an unconfirmed additive text index creation", async () => {
    const { text, ...keywords } = collection().payload_schema;
    vi.mocked(qdrant.getCollection).mockResolvedValue({
      ...collection(),
      payload_schema: keywords,
    } as never);
    vi.mocked(qdrant.createPayloadIndex).mockResolvedValue({
      status: "acknowledged",
    });

    await expect(setupVectorCollection()).rejects.toThrow(
      "text index setup not completed",
    );
  });
  it("allocates UUID point identities with exactly eight trusted payload fields", async () => {
    const chunks = [
      {
        chunkIndex: 0,
        pageStart: null,
        pageEnd: null,
        contentType: "text" as const,
        text: "Source",
      },
    ];
    const points = createVectorPoints(scope, chunks, [Array(768).fill(1)]);

    expect(points[0]?.id).toMatch(/^[a-f0-9-]{36}$/);
    expect(points[0]?.payload).toEqual({
      user_id: scope.userId,
      file_id: scope.fileId,
      revision_id: scope.revisionId,
      chunk_index: 0,
      page_start: null,
      page_end: null,
      content_type: "text",
      text: "Source",
    });

    await upsertPoints(points);

    await upsertPoints(points);

    expect(vi.mocked(qdrant.upsert).mock.calls[0]?.[1]).toEqual(
      vi.mocked(qdrant.upsert).mock.calls[1]?.[1],
    );
    expect(qdrant.upsert).toHaveBeenCalledWith("document_chunks", {
      points,
      wait: true,
      ordering: "strong",
    });
  });
  it.each(["acknowledged", "clock_rejected"])(
    "refuses incomplete upsert status %s",
    async (status) => {
      vi.mocked(qdrant.upsert).mockResolvedValue({ status } as never);

      await expect(
        upsertPoints([{ id: "synthetic", vector: [1] }]),
      ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    },
  );
  it("deletes only exact owner/file/revision and confirms absence", async () => {
    await deletePoints(scope);

    expect(qdrant.delete).toHaveBeenCalledWith("document_chunks", {
      filter: fileVectorFilter(scope),
      wait: true,
      ordering: "strong",
    });
    expect(qdrant.count).toHaveBeenCalledWith("document_chunks", {
      filter: fileVectorFilter(scope),
      exact: true,
    });
    expect(
      fileVectorFilter({ userId: scope.userId, fileId: scope.fileId }).must,
    ).toHaveLength(2);
  });
  it("never accepts invalid scope or reports cleanup success while points remain", async () => {
    await expect(deletePoints({ ...scope, userId: "" })).rejects.toThrow();
    expect(qdrant.delete).not.toHaveBeenCalled();

    vi.mocked(qdrant.count).mockResolvedValue({ count: 1 });

    await expect(deletePoints(scope)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
  });
});

describe("replacement all-file absence is read-only", () => {
  it("requires exact zero across all revisions without deletion or marker writes", async () => {
    await confirmFileAbsent(scope);
    expect(qdrant.count).toHaveBeenCalledWith(expect.any(String), {
      filter: fileVectorFilter({ userId: scope.userId, fileId: scope.fileId }),
      exact: true,
    });
    expect(qdrant.delete).not.toHaveBeenCalled();
    expect(qdrant.upsert).not.toHaveBeenCalled();
  });
  it.each([1, 2, -1, undefined, NaN])(
    "rejects unconfirmed absence %s",
    async (count) => {
      vi.mocked(qdrant.count).mockResolvedValue({ count } as never);
      await expect(confirmFileAbsent(scope)).rejects.toMatchObject({
        code: "FILE_CLEANUP_FAILED",
      });
      expect(qdrant.delete).not.toHaveBeenCalled();
    },
  );
  it("maps count transport errors and validates identities before dispatch", async () => {
    vi.mocked(qdrant.count).mockRejectedValueOnce(new Error("unavailable"));
    await expect(confirmFileAbsent(scope)).rejects.toMatchObject({
      code: "FILE_CLEANUP_FAILED",
    });
    vi.mocked(qdrant.count).mockClear();
    await expect(
      confirmFileAbsent({ userId: "invalid", fileId: scope.fileId }),
    ).rejects.toThrow();
    expect(qdrant.count).not.toHaveBeenCalled();
  });
});
