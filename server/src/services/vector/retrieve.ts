import { z } from "zod";
import type { Schemas } from "@qdrant/js-client-rest";

import qdrant from "@config/qdrant.config";

import env from "@constants/environment";
import { MAX_CHUNK_BYTES, MAX_TOP_K } from "@constants/rag";

import { objectIdSchema } from "@validators/file/fields";
import { askSchema } from "@validators/rag/ask.validator";

import type { Operation } from "@utils/operation";
import type { AuthorizedScope, RetrievedChunk } from "@type/rag";

import ApiError from "@errors/ApiError";

const hitSchema = z.object({
  id: z.uuid(),
  score: z.number().finite(),
  payload: z.object({
    user_id: z.string().regex(/^[a-f0-9]{24}$/),
    file_id: z.string().regex(/^[a-f0-9]{24}$/),
    revision_id: z.string().regex(/^[a-f0-9]{24}$/),
    chunk_index: z
      .number()
      .int()
      .min(0)
      .max(env.INGESTION.MAX_DOCUMENT_CHUNKS - 1),
    page_start: z
      .number()
      .int()
      .min(1)
      .max(env.INGESTION.MAX_PDF_PAGES)
      .nullable(),
    page_end: z
      .number()
      .int()
      .min(1)
      .max(env.INGESTION.MAX_PDF_PAGES)
      .nullable(),
    content_type: z.enum(["text", "table"]),
    text: z
      .string()
      .min(1)
      .refine(
        (text) =>
          Boolean(text.trim()) && Buffer.byteLength(text) <= MAX_CHUNK_BYTES,
      ),
  }),
});

/**
 * Builds owner AND OR-of-complete-pairs; independent ID sets are unsafe.
 *
 * @param scope - Canonically authorized owner and exact active revisions.
 * @returns The native Qdrant pre-ranking filter.
 * @throws A safe error before dispatch for malformed or empty scope.
 */
export const retrievalFilter = (scope: AuthorizedScope): Schemas["Filter"] => {
  const canonicalId = (id: string) =>
    /^[a-f0-9]{24}$/.test(id) && objectIdSchema.safeParse(id).success;

  if (
    !scope.files.length ||
    !canonicalId(scope.userId) ||
    scope.files.some(
      (file) => !canonicalId(file.id) || !canonicalId(file.revisionId),
    )
  ) {
    throw new ApiError("Invalid Ask scope", "VALIDATION_ERROR");
  }

  return {
    must: [
      {
        key: "user_id",
        match: {
          value: scope.userId,
        },
      },
      {
        should: scope.files.map((file) => ({
          must: [
            {
              key: "file_id",
              match: {
                value: file.id,
              },
            },
            {
              key: "revision_id",
              match: {
                value: file.revisionId,
              },
            },
          ],
        })),
      },
    ],
  };
};

/**
 * Fuses globally scoped dense and native BM25 rankings in one Qdrant request.
 *
 * @param scope - Canonical authorization snapshot.
 * @param vector - Validated query embedding in the approved space.
 * @param question - Validated current question for the native lexical branch.
 * @param topK - Bounded server-selected global ranking limit.
 * @param operation - Request-owned deadline; late bounded reads are discarded.
 * @returns Validated hits in fusion order; scores are not cosine or confidence.
 * @throws A safe validation, timeout or index-unavailable error.
 */
const retrieve = async (
  scope: AuthorizedScope,
  vector: readonly number[],
  question: string,
  topK: number,
  operation: Operation,
): Promise<RetrievedChunk[]> => {
  operation.check();
  const filter = retrievalFilter(scope);
  const request = askSchema.safeParse({
    question,
  });

  if (
    !request.success ||
    !Number.isSafeInteger(topK) ||
    topK < 1 ||
    topK > MAX_TOP_K ||
    vector.length !== 768 ||
    vector.some(
      (value) => typeof value !== "number" || !Number.isFinite(value),
    ) ||
    !vector.some((value) => value !== 0)
  ) {
    throw new ApiError("Invalid retrieval input", "VALIDATION_ERROR");
  }

  try {
    const result = await qdrant.query(env.QDRANT.QDRANT_COLLECTION, {
      prefetch: [
        {
          query: [...vector],
          filter,
          limit: topK * 4,
        },
        {
          query: {
            text: {
              query: request.data.question,
              scoring: {
                bm25: {
                  k: 1.2,
                  b: 0.75,
                },
              },
            },
          },
          using: "text",
          filter,
          limit: topK * 4,
        },
      ],
      query: {
        rrf: {
          k: 2,
          weights: [1, 1],
        },
      },
      filter,
      limit: topK,
      with_vector: false,
      with_payload: [
        "user_id",
        "file_id",
        "revision_id",
        "chunk_index",
        "page_start",
        "page_end",
        "content_type",
        "text",
      ],
      timeout: Math.max(
        1,
        Math.min(5, Math.floor(operation.remaining() / 1000)),
      ),
    });

    operation.check();

    if (!Array.isArray(result.points) || result.points.length > topK) {
      throw new Error("Invalid result count");
    }

    const seen = new Map<string, string>();
    const chunks: RetrievedChunk[] = [];

    for (const value of result.points) {
      const hit = hitSchema.parse(value);

      const payload = hit.payload;

      const file = scope.files.find(
        (file) =>
          file.id === payload.file_id &&
          file.revisionId === payload.revision_id,
      );

      if (
        !file ||
        payload.user_id !== scope.userId ||
        (file.mimeType === "text/plain"
          ? payload.page_start !== null || payload.page_end !== null
          : payload.page_start === null ||
            payload.page_end === null ||
            payload.page_end < payload.page_start)
      ) {
        throw new Error("Invalid result membership or pages");
      }

      const identity = hit.id.toLowerCase();
      const signature = JSON.stringify(payload);

      if (seen.has(identity)) {
        if (seen.get(identity) !== signature) {
          throw new Error("Conflicting point identity");
        }

        continue;
      }

      seen.set(identity, signature);

      chunks.push({
        chunkId: identity,
        file,
        score: hit.score,
        chunkIndex: payload.chunk_index,
        pageStart: payload.page_start,
        pageEnd: payload.page_end,
        contentType: payload.content_type,
        text: payload.text,
      });
    }

    return chunks;
  } catch {
    operation.check();

    throw new ApiError("Document index unavailable", "SERVICE_UNAVAILABLE");
  }
};

export default retrieve;
