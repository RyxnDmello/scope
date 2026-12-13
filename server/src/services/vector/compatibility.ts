import type { Schemas } from "@qdrant/js-client-rest";

import qdrant from "@config/qdrant.config";

import env from "@constants/environment";

export const keywordFields = ["user_id", "file_id", "revision_id"] as const;

/** Native lexical index over retained evidence; no additional embedding space. */
export const textIndexParams = {
  type: "text",
  tokenizer: "word",
  lowercase: true,
  min_token_len: 1,
  max_token_len: 64,
  scoring: {
    type: "bm25",
  },
} satisfies Schemas["TextIndexParams"];

export const vectorMetadata = {
  embedding_model: env.AI.EMBEDDING_MODEL,
  embedding_dimensions: env.AI.EMBEDDING_DIMENSIONS,
};

/** Rejects incompatible lexical semantics without rebuilding an existing index. */
const isCompatibleTextIndex = (index: Schemas["PayloadIndexInfo"]) => {
  const params = index.params;

  if (index.data_type !== "text" || !params || params.type !== "text") {
    return false;
  }

  const scoring = params.scoring;

  return (
    params.tokenizer === "word" &&
    params.lowercase === true &&
    params.min_token_len === 1 &&
    params.max_token_len === 64 &&
    !params.ascii_folding &&
    !params.stemmer &&
    !params.stopwords &&
    (scoring === true ||
      (typeof scoring === "object" &&
        scoring !== null &&
        "type" in scoring &&
        scoring.type === "bm25"))
  );
};

/**
 * Rejects ambiguous embedding spaces even when dimensions happen to match.
 *
 * @param requireIndexes - Whether identity and BM25 indexes must already exist.
 * @returns The compatible collection metadata without writing resources.
 * @throws An error on incompatible vectors, model metadata or required indexes.
 */
export const verifyVectorCollection = async (requireIndexes = true) => {
  const collection = await qdrant.getCollection(env.QDRANT.QDRANT_COLLECTION);

  const vectors = collection.config.params.vectors;

  if (
    !vectors ||
    !("size" in vectors) ||
    vectors.size !== 768 ||
    vectors.distance !== "Cosine" ||
    collection.config.metadata?.embedding_model !==
      vectorMetadata.embedding_model ||
    collection.config.metadata?.embedding_dimensions !==
      vectorMetadata.embedding_dimensions
  ) {
    throw new Error(
      "Incompatible vector collection; explicit setup or migration required",
    );
  }

  if (
    requireIndexes &&
    keywordFields.some(
      (field) => collection.payload_schema?.[field]?.data_type !== "keyword",
    )
  ) {
    throw new Error("Required vector keyword indexes unavailable");
  }

  const textIndex = collection.payload_schema?.text;

  if (textIndex && !isCompatibleTextIndex(textIndex)) {
    throw new Error(
      "Incompatible vector text index; explicit migration required",
    );
  }

  if (requireIndexes && !textIndex) {
    throw new Error(
      "Required vector BM25 text index unavailable; run explicit setup",
    );
  }

  return collection;
};

/**
 * Explicitly creates missing compatible resources without relabeling old data.
 *
 * @returns A promise that resolves after collection and required-index verification.
 * @throws An error on incompatible resources or unconfirmed setup acknowledgements.
 */
export const setupVectorCollection = async () => {
  const existing = await qdrant.collectionExists(env.QDRANT.QDRANT_COLLECTION);

  if (!existing.exists) {
    const created = await qdrant.createCollection(
      env.QDRANT.QDRANT_COLLECTION,
      {
        vectors: {
          size: 768,
          distance: "Cosine",
        },
        metadata: vectorMetadata,
      },
    );

    if (!created) {
      throw new Error("Vector collection setup not acknowledged");
    }
  }

  const collection = await verifyVectorCollection(false);

  for (const field of keywordFields) {
    const index = collection.payload_schema?.[field];

    if (index && index.data_type !== "keyword") {
      throw new Error("Incompatible vector keyword index");
    }

    if (!index) {
      const result = await qdrant.createPayloadIndex(
        env.QDRANT.QDRANT_COLLECTION,
        {
          field_name: field,
          field_schema: "keyword",
          wait: true,
        },
      );

      if (result.status !== "completed") {
        throw new Error("Vector index setup not completed");
      }
    }
  }

  if (!collection.payload_schema?.text) {
    const result = await qdrant.createPayloadIndex(
      env.QDRANT.QDRANT_COLLECTION,
      {
        field_name: "text",
        field_schema: textIndexParams,
        wait: true,
      },
    );

    if (result.status !== "completed") {
      throw new Error("Vector text index setup not completed");
    }
  }

  await verifyVectorCollection();
};
