import { GoogleGenAI, ApiError as ProviderError } from "@google/genai";

import env from "@constants/environment";
import { EMBEDDING_BATCH_SIZE, EMBEDDING_RETRIES } from "@constants/ingestion";

import ApiError from "@errors/ApiError";

import { backoff, type Operation } from "@utils/operation";

let ai: GoogleGenAI | undefined;

/**
 * Embeds ordered evidence in the approved space; never pads or truncates vectors.
 *
 * @param texts - Non-empty local-token-bounded document chunks.
 * @param operation - The server-owned deadline and cancellation signal.
 * @returns Exactly one validated 768-dimensional vector for every input.
 * @throws An ApiError on invalid input, sizing, timeout or unusable provider results.
 */
const embedDocuments = async (
  texts: readonly string[],
  operation: Operation,
): Promise<number[][]> => {
  if (
    !texts.length ||
    texts.length > EMBEDDING_BATCH_SIZE ||
    texts.some((text) => !text.trim())
  ) {
    throw new ApiError("Invalid embedding input", "DOCUMENT_EXTRACTION_FAILED");
  }

  ai ??= new GoogleGenAI({
    apiKey: env.AI.GEMINI_API_KEY,
  });

  for (const text of texts) {
    operation.check();

    const timeout = AbortSignal.timeout(
      Math.min(operation.remaining(), env.INGESTION.AI_TIMEOUT_MS),
    );

    try {
      const count = await ai.models.countTokens({
        model: env.AI.EMBEDDING_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text,
              },
            ],
          },
        ],
        config: {
          abortSignal: AbortSignal.any([operation.signal, timeout]),
          httpOptions: {
            timeout: Math.min(
              operation.remaining(),
              env.INGESTION.AI_TIMEOUT_MS,
            ),
            retryOptions: {
              attempts: 1,
            },
          },
        },
      });

      operation.check();

      if (
        !Number.isSafeInteger(count.totalTokens) ||
        !count.totalTokens ||
        count.totalTokens <= 0 ||
        count.totalTokens > 2000
      ) {
        throw new ApiError(
          "Document chunk exceeds the provider input budget",
          "DOCUMENT_EXTRACTION_FAILED",
        );
      }
    } catch (error) {
      operation.check();

      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError(
        "Provider input sizing unavailable",
        timeout.aborted ? "OPERATION_TIMEOUT" : "AI_PROVIDER_UNAVAILABLE",
      );
    }
  }

  for (let attempt = 0; ; attempt++) {
    operation.check();
    const timeout = AbortSignal.timeout(
      Math.min(operation.remaining(), env.INGESTION.AI_TIMEOUT_MS),
    );

    try {
      const result = await ai.models.embedContent({
        model: env.AI.EMBEDDING_MODEL,
        contents: texts.map((text) => ({
          role: "user",
          parts: [
            {
              text,
            },
          ],
        })),
        config: {
          taskType: "RETRIEVAL_DOCUMENT",
          outputDimensionality: env.AI.EMBEDDING_DIMENSIONS,
          abortSignal: AbortSignal.any([operation.signal, timeout]),
          httpOptions: {
            timeout: Math.min(
              operation.remaining(),
              env.INGESTION.AI_TIMEOUT_MS,
            ),
            retryOptions: {
              attempts: 1,
            },
          },
        },
      });

      operation.check();
      const vectors = result.embeddings?.map((embedding) => embedding.values);

      if (
        !vectors ||
        vectors.length !== texts.length ||
        vectors.some(
          (vector) =>
            !vector ||
            vector.length !== 768 ||
            vector.some((value) => !Number.isFinite(value)) ||
            !vector.some((value) => value !== 0),
        )
      ) {
        throw new ApiError(
          "Embedding service returned invalid data",
          "AI_PROVIDER_UNAVAILABLE",
        );
      }

      return vectors as number[][];
    } catch (error) {
      operation.check();

      if (error instanceof ApiError) {
        throw error;
      }

      if (timeout.aborted) {
        throw new ApiError(
          "Embedding operation timed out",
          "OPERATION_TIMEOUT",
        );
      }

      const transient =
        error instanceof ProviderError &&
        [429, 500, 502, 503, 504].includes(error.status);

      if (!transient || attempt >= EMBEDDING_RETRIES) {
        throw new ApiError(
          "Embedding service unavailable",
          "AI_PROVIDER_UNAVAILABLE",
        );
      }

      await backoff(100 * 2 ** attempt, operation);
    }
  }
};

export default embedDocuments;
