import vector from "@services/vector.service";
import embedding from "@services/embedding.service";

import {
  FILE_TOP_K,
  PROJECT_TOP_K,
  ABSTENTION_TEXT,
  PROJECT_ABSTENTION_TEXT,
} from "@constants/rag";

import { askSchema } from "@validators/rag/ask.validator";

import type { AskEvent, AskInput } from "@type/rag";

import ApiError from "@errors/ApiError";

import generate from "./generate.ts";
import buildContext from "./buildContext.ts";
import resolveScope, { recheckScope } from "./resolveScope.ts";

/**
 * Prepares canonical evidence before transport commits headers.
 *
 * @param input - Server-owned scope, policy, validated question and operation.
 * @returns A request-owned event iterator; core services know nothing of Express.
 * @throws Safe request, lifecycle, provider or vector errors before streaming.
 */
const ask = async (input: AskInput): Promise<AsyncGenerator<AskEvent>> => {
  const { userId, selector, topK, thinkingLevel, operation } = input;

  const request = askSchema.safeParse({
    question: input.question,
  });

  if (
    !request.success ||
    (selector?.kind !== "file" && selector?.kind !== "project") ||
    topK !== (selector.kind === "file" ? FILE_TOP_K : PROJECT_TOP_K) ||
    thinkingLevel !== (selector.kind === "file" ? "MEDIUM" : "HIGH") ||
    Object.keys(input).some(
      (key) =>
        ![
          "userId",
          "selector",
          "question",
          "topK",
          "thinkingLevel",
          "operation",
        ].includes(key),
    )
  ) {
    throw new ApiError("Invalid Ask input", "VALIDATION_ERROR");
  }

  const scope = await resolveScope(userId, selector, operation);

  const abstentionText =
    scope.kind === "file" ? ABSTENTION_TEXT : PROJECT_ABSTENTION_TEXT;

  const query = await embedding.embedQuery(request.data.question, operation);

  await recheckScope(scope, operation);
  operation.check();

  const chunks = await vector.retrieve(
    scope,
    query,
    request.data.question,
    topK,
    operation,
  );

  const context = chunks.length
    ? await buildContext(scope, request.data.question, chunks, operation)
    : null;

  operation.check();

  return (async function* (): AsyncGenerator<AskEvent> {
    await recheckScope(scope, operation);

    if (context) {
      for await (const event of generate(
        context,
        thinkingLevel,
        operation,
        abstentionText,
      )) {
        operation.check();

        if (event.type === "complete") {
          await recheckScope(scope, operation);
        }

        yield event;
      }
    } else {
      yield {
        type: "delta",
        text: abstentionText,
      };

      await recheckScope(scope, operation);

      yield {
        type: "complete",
        outcome: {
          status: "abstained",
          citations: [],
        },
      };
    }
  })();
};

export default ask;
