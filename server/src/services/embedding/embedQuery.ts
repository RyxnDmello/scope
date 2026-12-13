import { ApiError as ProviderError } from "@google/genai";

import { gemini } from "@config/gemini.config";

import { EMBEDDING_RETRIES } from "@constants/ingestion";

import { backoff, type Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import env from "@constants/environment";

/**
 * Counts and embeds one question in the unchanged document embedding space.
 *
 * @param question - Validated current question only.
 * @param operation - Request-owned deadline and cancellation.
 * @returns Exactly one finite, nonzero 768-dimensional query vector.
 * @throws A safe sizing, provider or timeout error; never truncates input.
 */
const embedQuery = async (
  question: string,
  operation: Operation,
): Promise<number[]> => {
  operation.check();

  if (!question.trim()) {
    throw new ApiError("Invalid question", "VALIDATION_ERROR");
  }

  const bounds = () => {
    operation.check();

    const timeout = Math.min(
      operation.remaining(),
      env.INGESTION.AI_TIMEOUT_MS,
    );

    return {
      abortSignal: AbortSignal.any([
        operation.signal,
        AbortSignal.timeout(timeout),
      ]),
      httpOptions: { timeout, retryOptions: { attempts: 1 } },
    };
  };

  const counting = bounds();

  try {
    const count = await gemini().models.countTokens({
      model: env.AI.EMBEDDING_MODEL,
      contents: question,
      config: counting,
    });

    operation.check();

    if (
      !Number.isSafeInteger(count.totalTokens) ||
      !count.totalTokens ||
      count.totalTokens < 1
    ) {
      throw new ApiError(
        "Provider input sizing unavailable",
        "AI_PROVIDER_UNAVAILABLE",
      );
    }

    if (count.totalTokens > 2000) {
      throw new ApiError(
        "Question exceeds the provider input budget",
        "VALIDATION_ERROR",
      );
    }
  } catch (error) {
    operation.check();

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      "Provider input sizing unavailable",
      counting.abortSignal.aborted
        ? "OPERATION_TIMEOUT"
        : "AI_PROVIDER_UNAVAILABLE",
    );
  }

  for (let attempt = 0; ; attempt++) {
    const config = bounds();

    try {
      const result = await gemini().models.embedContent({
        model: env.AI.EMBEDDING_MODEL,
        contents: question,
        config: {
          ...config,
          taskType: "RETRIEVAL_QUERY",
          outputDimensionality: 768,
        },
      });

      operation.check();
      const vector = result.embeddings?.[0]?.values;

      if (
        result.embeddings?.length !== 1 ||
        !vector ||
        vector.length !== 768 ||
        vector.some(
          (value) => typeof value !== "number" || !Number.isFinite(value),
        ) ||
        !vector.some((value) => value !== 0)
      ) {
        throw new ApiError(
          "Embedding service returned invalid data",
          "AI_PROVIDER_UNAVAILABLE",
        );
      }

      return vector;
    } catch (error) {
      operation.check();

      if (error instanceof ApiError) {
        throw error;
      }

      if (config.abortSignal.aborted) {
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

export default embedQuery;
