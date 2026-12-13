import { describe, expect, it, vi } from "vitest";

import qdrant, { pingQdrant } from "@config/qdrant.config";

import {
  vectorMetadata,
  textIndexParams,
} from "@services/vector/compatibility";

describe("bounded vector readiness", () => {
  it("uses one bounded metadata read for connectivity and required collection compatibility", async () => {
    const all = vi.spyOn(qdrant, "getCollections");
    const collection = vi.spyOn(qdrant, "getCollection").mockResolvedValue({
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
    } as never);
    await pingQdrant();

    expect(collection).toHaveBeenCalledExactlyOnceWith("document_chunks");
    expect(all).not.toHaveBeenCalled();
  });
});
