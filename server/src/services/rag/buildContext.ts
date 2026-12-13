import { gemini } from "@config/gemini.config";

import {
  MAX_CONTEXT_BYTES,
  SYSTEM_INSTRUCTION,
  GENERATION_INPUT_TOKENS,
} from "@constants/rag";

import env from "@constants/environment";

import type {
  Citation,
  RetrievedChunk,
  AuthorizedScope,
  PreparedContext,
} from "@type/rag";

import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import { recheckScope } from "./resolveScope.ts";

/**
 * Counts every input text with conservative framing headroom and removes only
 * whole lowest-ranked chunks. Developer API counting cannot take systemInstruction.
 *
 * @param scope - Canonical active-pair snapshot, rechecked before evidence dispatch.
 * @param question - Validated current question.
 * @param chunks - Runtime-validated hits in relevance order.
 * @param operation - Request-owned deadline and cancellation.
 * @returns Matching serialized data and trusted request-local source identifiers.
 * @throws A safe provider, sizing, lifecycle or timeout error.
 */
const buildContext = async (
  scope: AuthorizedScope,
  question: string,
  chunks: readonly RetrievedChunk[],
  operation: Operation,
): Promise<PreparedContext> => {
  for (let length = chunks.length; length >= 0; length--) {
    operation.check();

    const sources: Citation[] = chunks.slice(0, length).map((chunk, index) => ({
      sourceId: `S${index + 1}`,
      fileId: chunk.file.id,
      fileName: chunk.file.name,
      revisionId: chunk.file.revisionId,
      chunkId: chunk.chunkId,
      pageStart: chunk.pageStart,
      pageEnd: chunk.pageEnd,
      excerpt: chunk.text,
    }));

    const contents = JSON.stringify({
      question,
      sources: sources.map((source) => ({
        sourceId: source.sourceId,
        fileName: source.fileName,
        pageStart: source.pageStart,
        pageEnd: source.pageEnd,
        text: source.excerpt,
      })),
    });

    if (
      Buffer.byteLength(contents) + Buffer.byteLength(SYSTEM_INSTRUCTION) >
      MAX_CONTEXT_BYTES
    ) {
      throw new ApiError(
        "Evidence exceeds the safe input limit",
        "SERVICE_UNAVAILABLE",
      );
    }

    await recheckScope(scope, operation);

    operation.check();

    const timeout = Math.min(
      operation.remaining(),
      env.INGESTION.AI_TIMEOUT_MS,
    );

    const signal = AbortSignal.any([
      operation.signal,
      AbortSignal.timeout(timeout),
    ]);

    try {
      const count = await gemini().models.countTokens({
        model: env.AI.GENERATION_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: SYSTEM_INSTRUCTION,
              },
              {
                text: contents,
              },
            ],
          },
        ],
        config: {
          abortSignal: signal,
          httpOptions: {
            timeout,
            retryOptions: {
              attempts: 1,
            },
          },
        },
      });

      operation.check();

      const tokens = count.totalTokens;

      if (!Number.isSafeInteger(tokens) || !tokens || tokens < 1) {
        throw new ApiError(
          "Provider input sizing unavailable",
          "AI_PROVIDER_UNAVAILABLE",
        );
      }

      const margin = Math.max(512, Math.ceil(tokens * 0.05));

      if (tokens + margin <= GENERATION_INPUT_TOKENS && sources.length) {
        return {
          contents,
          sources,
        };
      }

      if (!sources.length) {
        throw new ApiError(
          "Question and evidence exceed the input budget",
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
        signal.aborted ? "OPERATION_TIMEOUT" : "AI_PROVIDER_UNAVAILABLE",
      );
    }
  }

  throw new ApiError(
    "Evidence cannot fit the input budget",
    "VALIDATION_ERROR",
  );
};

export default buildContext;
