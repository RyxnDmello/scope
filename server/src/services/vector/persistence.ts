import { randomUUID } from "node:crypto";

import type { Schemas } from "@qdrant/js-client-rest";

import qdrant from "@config/qdrant.config";

import env from "@constants/environment";
import { VECTOR_BATCH_SIZE } from "@constants/ingestion";

import ApiError from "@errors/ApiError";

import type { DocumentChunk, FileScope } from "@type/file";

import { objectIdSchema } from "@validators/file/fields";

export type VectorPoint = Schemas["PointStruct"];

/**
 * Builds a vector filter from already-authorized canonical identities.
 *
 * @param scope - Trusted owner/file identities and optional exact revision.
 * @returns A filter requiring every supplied identity.
 * @throws A ZodError if an identity is invalid.
 */
export const fileVectorFilter = (scope: FileScope): Schemas["Filter"] => {
  const must: Schemas["FieldCondition"][] = [
    {
      key: "user_id",
      match: {
        value: objectIdSchema.parse(scope.userId),
      },
    },
    {
      key: "file_id",
      match: {
        value: objectIdSchema.parse(scope.fileId),
      },
    },
  ];

  if (scope.revisionId !== undefined) {
    must.push({
      key: "revision_id",
      match: {
        value: objectIdSchema.parse(scope.revisionId),
      },
    });
  }

  return {
    must,
  };
};

/**
 * Allocates stable point UUIDs and exactly eight trusted payload fields.
 *
 * @param scope - The authorized owner, file and revision identities.
 * @param chunks - Ordered evidence with validated physical page provenance.
 * @param vectors - One finite nonzero 768-dimensional vector per chunk.
 * @returns Points whose identities must remain unchanged across retries.
 * @throws An error on invalid identities, provenance or vectors.
 */
export const createVectorPoints = (
  scope: Required<FileScope>,
  chunks: readonly DocumentChunk[],
  vectors: readonly number[][],
): VectorPoint[] => {
  const canonical = {
    userId: objectIdSchema.parse(scope.userId),
    fileId: objectIdSchema.parse(scope.fileId),
    revisionId: objectIdSchema.parse(scope.revisionId),
  };

  if (chunks.length !== vectors.length) {
    throw new Error("Embedding count mismatch");
  }

  return chunks.map((chunk, index) => {
    if (
      !Number.isSafeInteger(chunk.chunkIndex) ||
      chunk.chunkIndex < 0 ||
      !chunk.text.trim() ||
      !["text", "table"].includes(chunk.contentType) ||
      !(
        (chunk.pageStart === null && chunk.pageEnd === null) ||
        (Number.isSafeInteger(chunk.pageStart) &&
          Number.isSafeInteger(chunk.pageEnd) &&
          chunk.pageStart! >= 1 &&
          chunk.pageEnd! >= chunk.pageStart!)
      )
    ) {
      throw new Error("Invalid chunk provenance");
    }

    const vector = vectors[index];

    if (
      !vector ||
      vector.length !== 768 ||
      vector.some((value) => !Number.isFinite(value)) ||
      !vector.some((value) => value !== 0)
    ) {
      throw new Error("Invalid vector");
    }

    return {
      id: randomUUID(),
      vector,
      payload: {
        user_id: canonical.userId,
        file_id: canonical.fileId,
        revision_id: canonical.revisionId,
        chunk_index: chunk.chunkIndex,
        page_start: chunk.pageStart,
        page_end: chunk.pageEnd,
        content_type: chunk.contentType,
        text: chunk.text,
      },
    };
  });
};

/**
 * Writes a bounded batch and requires a completed acknowledgement.
 *
 * @param points - Previously allocated point identities and payloads.
 * @throws An error on an invalid batch or unconfirmed remote write.
 */
export const upsertPoints = async (points: readonly VectorPoint[]) => {
  if (!points.length || points.length > VECTOR_BATCH_SIZE) {
    throw new Error("Invalid vector batch");
  }

  const result = await qdrant.upsert(env.QDRANT.QDRANT_COLLECTION, {
    points: [...points],
    wait: true,
    ordering: "strong",
  });

  if (result.status !== "completed") {
    throw new ApiError("Index write not confirmed", "SERVICE_UNAVAILABLE");
  }
};

/**
 * Deletes exact trusted scope and confirms absence before returning.
 *
 * @param scope - Authorized owner/file identities and optional exact revision.
 * @throws An error if scope is invalid or cleanup cannot be confirmed.
 */
export const deletePoints = async (scope: FileScope) => {
  const filter = fileVectorFilter(scope);

  try {
    const result = await qdrant.delete(env.QDRANT.QDRANT_COLLECTION, {
      filter,
      wait: true,
      ordering: "strong",
    });

    if (result.status !== "completed") {
      throw new Error("Incomplete deletion");
    }

    const remaining = await qdrant.count(env.QDRANT.QDRANT_COLLECTION, {
      filter,
      exact: true,
    });

    if (remaining.count !== 0) {
      throw new Error("Incomplete cleanup");
    }
  } catch {
    throw new ApiError(
      "File cleanup could not be confirmed; retry later",
      "FILE_CLEANUP_FAILED",
    );
  }
};

/**
 * Checks all owned revisions without granting authority to clear uncertainty.
 *
 * @param scope - The trusted owner and canonical file identity.
 * @throws A FILE_CLEANUP_FAILED error if absence cannot be confirmed.
 */
export const confirmFileAbsent = async (
  scope: Omit<FileScope, "revisionId">,
) => {
  const filter = fileVectorFilter({
    userId: scope.userId,
    fileId: scope.fileId,
  });

  try {
    const remaining = await qdrant.count(env.QDRANT.QDRANT_COLLECTION, {
      filter,
      exact: true,
    });

    if (remaining.count !== 0) {
      throw new Error("Residual file content");
    }
  } catch {
    throw new ApiError(
      "File cleanup could not be confirmed",
      "FILE_CLEANUP_FAILED",
    );
  }
};
