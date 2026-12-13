import { ThinkingLevel, type GenerateContentResponse } from "@google/genai";

import { gemini } from "@config/gemini.config";

import {
  ABSTENTION_TEXT,
  MAX_ANSWER_BYTES,
  SYSTEM_INSTRUCTION,
  ABSTENTION_SENTINEL,
  MAX_DELTA_CHARACTERS,
  GENERATION_OUTPUT_TOKENS,
} from "@constants/rag";

import env from "@constants/environment";

import type { AskEvent, PreparedContext } from "@type/rag";
import { createOperation, type Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import resolveCitations from "./resolveCitations.ts";

/**
 * Consumes one native stream, withholding reserved sentinel prefixes and
 * validating normal completion before exposing a terminal domain outcome.
 *
 * @param context - Bounded data and trusted selected source map.
 * @param thinkingLevel - Explicit server policy, independent of file count.
 * @param operation - The total request deadline and cancellation signal.
 * @param abstentionText - Server-selected friendly wording for this scope.
 * @yields Provisional visible text and one validated successful outcome.
 * @throws A safe error for malformed, blocked, truncated or incomplete generation.
 */
const generate = async function* (
  context: PreparedContext,
  thinkingLevel: "MEDIUM" | "HIGH",
  operation: Operation,
  abstentionText = ABSTENTION_TEXT,
): AsyncGenerator<AskEvent> {
  operation.check();

  const generation = createOperation(operation.remaining(), operation.signal);

  let stream: AsyncGenerator<GenerateContentResponse> | undefined;
  let answer = "";
  let pending = "";
  let ordinary = false;
  let stopped = false;

  try {
    stream = await gemini().models.generateContentStream({
      model: env.AI.GENERATION_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: context.contents,
            },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        thinkingConfig: {
          thinkingLevel:
            thinkingLevel === "MEDIUM"
              ? ThinkingLevel.MEDIUM
              : ThinkingLevel.HIGH,
          includeThoughts: false,
        },
        candidateCount: 1,
        maxOutputTokens: GENERATION_OUTPUT_TOKENS,
        automaticContinuation: false,
        abortSignal: generation.signal,
        httpOptions: {
          timeout: generation.remaining(),
          retryOptions: {
            attempts: 1,
          },
        },
      },
    });

    generation.check();

    for await (const chunk of stream) {
      generation.check();

      if (
        !chunk ||
        chunk.promptFeedback?.blockReason ||
        (chunk.candidates && chunk.candidates.length > 1)
      ) {
        throw new Error("Invalid provider response");
      }

      const candidate = chunk.candidates?.[0];

      if (!candidate) {
        continue;
      }

      if (
        (candidate.index !== undefined && candidate.index !== 0) ||
        stopped ||
        (candidate.content?.role !== undefined &&
          candidate.content.role !== "model")
      ) {
        throw new Error("Invalid candidate");
      }

      for (const part of candidate.content?.parts ?? []) {
        if (
          typeof part.text !== "string" ||
          Object.keys(part).some(
            (key) => !["text", "thought", "thoughtSignature"].includes(key),
          )
        ) {
          throw new Error("Unexpected nontext output");
        }

        if (part.thought) {
          continue;
        }

        answer += part.text;

        if (Buffer.byteLength(answer) > MAX_ANSWER_BYTES) {
          throw new Error("Output overflow");
        }

        pending += part.text;
        const leading = pending.trimStart();

        if (
          !ordinary &&
          (ABSTENTION_SENTINEL.startsWith(leading) ||
            (leading.startsWith(ABSTENTION_SENTINEL) &&
              !leading.slice(ABSTENTION_SENTINEL.length).trim()))
        ) {
          continue;
        }

        ordinary = true;

        if (
          pending.includes(ABSTENTION_SENTINEL) ||
          /\[\[\s*INSUFFICIENT/i.test(pending)
        ) {
          throw new Error("Mixed or malformed sentinel");
        }

        let held = 0;

        for (let length = 1; length < ABSTENTION_SENTINEL.length; length++) {
          if (pending.endsWith(ABSTENTION_SENTINEL.slice(0, length))) {
            held = length;
          }
        }

        const visible = pending.slice(0, pending.length - held);
        pending = pending.slice(pending.length - held);
        const characters = [...visible];

        for (
          let index = 0;
          index < characters.length;
          index += MAX_DELTA_CHARACTERS
        ) {
          generation.check();
          yield {
            type: "delta",
            text: characters
              .slice(index, index + MAX_DELTA_CHARACTERS)
              .join(""),
          };
        }
      }

      if (candidate.finishReason !== undefined) {
        if (candidate.finishReason !== "STOP") {
          throw new Error("Abnormal finish");
        }

        stopped = true;
      }
    }

    generation.check();

    if (!stopped) {
      throw new Error("Incomplete stream");
    }

    if (ordinary && pending.startsWith("[[") && pending.length > 2) {
      throw new Error("Incomplete reserved sentinel");
    }

    const outcome = resolveCitations(answer, context.sources);

    if (outcome.status === "abstained") {
      yield {
        type: "delta",
        text: abstentionText,
      };
    } else if (pending) {
      yield {
        type: "delta",
        text: pending,
      };
    }

    yield {
      type: "complete",
      outcome,
    };
  } catch (error) {
    operation.check();

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      "Answer generation unavailable",
      generation.signal.aborted
        ? "OPERATION_TIMEOUT"
        : "AI_PROVIDER_UNAVAILABLE",
    );
  } finally {
    generation.abort();

    try {
      await stream?.return(undefined);
    } finally {
      generation.dispose();
    }
  }
};

export default generate;
