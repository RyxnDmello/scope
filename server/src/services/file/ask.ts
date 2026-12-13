import rag from "@services/rag.service";

import { FILE_TOP_K } from "@constants/rag";

import type { Operation } from "@utils/operation";

/**
 * Selects File Ask scope and policy without accepting client policy overrides.
 *
 * @param userId - Authenticated owner.
 * @param fileId - Validated route identifier.
 * @param question - Validated question only.
 * @param operation - Request-owned cancellation and total deadline.
 * @returns The prepared shared RAG event iterator.
 */
const ask = (
  userId: string,
  fileId: string,
  question: string,
  operation: Operation,
) =>
  rag.ask({
    userId,
    question,
    topK: FILE_TOP_K,
    thinkingLevel: "MEDIUM",
    operation,
    selector: {
      kind: "file",
      fileId,
    },
  });

export default ask;
