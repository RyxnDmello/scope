import rag from "@services/rag.service";

import { PROJECT_TOP_K } from "@constants/rag";

import type { Operation } from "@utils/operation";

/**
 * Selects complete canonical project scope with fixed Project Ask policy.
 *
 * @param userId - Authenticated owner.
 * @param projectId - Validated route identifier, never a client member list.
 * @param question - Validated question only.
 * @param operation - Request-owned cancellation and total deadline.
 * @returns The shared prepared RAG event iterator.
 */
const ask = (
  userId: string,
  projectId: string,
  question: string,
  operation: Operation,
) =>
  rag.ask({
    userId,
    question,
    topK: PROJECT_TOP_K,
    thinkingLevel: "HIGH",
    operation,
    selector: {
      kind: "project",
      projectId,
    },
  });

export default ask;
