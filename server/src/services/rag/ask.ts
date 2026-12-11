import vector from "@services/vector.service";
import embedding from "@services/embedding.service";

import { ABSTENTION_TEXT, MAX_TOP_K } from "@constants/rag";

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
  const { userId, fileIds, topK, thinkingLevel, operation } = input;

  const request = askSchema.safeParse({
    question: input.question,
  });

  if (
    !request.success ||
    !Number.isSafeInteger(topK) ||
    topK < 1 ||
    topK > MAX_TOP_K ||
    !["MEDIUM", "HIGH"].includes(thinkingLevel)
  ) {
    throw new ApiError("Invalid Ask input", "VALIDATION_ERROR");
  }

  const scope = await resolveScope(userId, fileIds, operation);
  const query = await embedding.embedQuery(request.data.question, operation);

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
      for await (const event of generate(context, thinkingLevel, operation)) {
        operation.check();

        if (event.type === "complete") {
          await recheckScope(scope, operation);
        }

        yield event;
      }
    } else {
      yield {
        type: "delta",
        text: ABSTENTION_TEXT,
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
