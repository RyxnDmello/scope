import { ABSTENTION_SENTINEL, MAX_TOP_K } from "@constants/rag";

import type { AskOutcome, Citation } from "@type/rag";

import ApiError from "@errors/ApiError";

/**
 * Resolves reserved markers in first-use order against server-owned provenance.
 *
 * @param text - Complete bounded answer, after normal provider termination.
 * @param sources - Sources assigned only after final context selection.
 * @returns An answered or exact-sentinel abstained outcome.
 * @throws A safe provider error for absent, malformed or unknown reserved markers.
 */
const resolveCitations = (
  text: string,
  sources: readonly Citation[],
): AskOutcome => {
  if (
    sources.length > MAX_TOP_K ||
    sources.some((source, index) => source.sourceId !== `S${index + 1}`) ||
    new Set(sources.map((source) => source.chunkId)).size !== sources.length
  ) {
    throw new ApiError(
      "Answer could not be validated",
      "AI_PROVIDER_UNAVAILABLE",
    );
  }

  if (text.trim() === ABSTENTION_SENTINEL) {
    return {
      status: "abstained",
      citations: [],
    };
  }

  if (!text.trim() || /\[\[\s*INSUFFICIENT/i.test(text)) {
    throw new ApiError(
      "Answer could not be validated",
      "AI_PROVIDER_UNAVAILABLE",
    );
  }

  const citations: Citation[] = [];

  for (const match of text.matchAll(
    /\[\s*[sS](?=[\d\s+\-\]])[^\]]*(?:\]|$)/g,
  )) {
    const marker = match[0];
    const sourceId = marker.slice(1, -1);
    const source = sources.find((source) => source.sourceId === sourceId);

    if (
      !/^\[S[1-9]\d*\]$/.test(marker) ||
      !source ||
      text[match.index - 1] === "[" ||
      text[match.index + marker.length] === "]"
    ) {
      throw new ApiError(
        "Answer could not be validated",
        "AI_PROVIDER_UNAVAILABLE",
      );
    }

    if (!citations.some((citation) => citation.sourceId === sourceId)) {
      citations.push(source);
    }
  }

  if (!citations.length) {
    throw new ApiError(
      "Answer could not be validated",
      "AI_PROVIDER_UNAVAILABLE",
    );
  }

  return {
    status: "answered",
    citations,
  };
};

export default resolveCitations;
