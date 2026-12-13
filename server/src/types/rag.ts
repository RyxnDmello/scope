import type { FileMimeType } from "@models/file.model";

import type { DocumentChunk } from "@type/file";
import type { Operation } from "@utils/operation";

/** Exactly one server-selected resource; never supplied by a public body. */
export type AskSelector =
  | {
      readonly kind: "file";
      readonly fileId: string;
    }
  | {
      readonly kind: "project";
      readonly projectId: string;
    };

/** Server-owned policy and scope; never accepted from a public request body. */
export interface AskInput {
  userId: string;
  selector: AskSelector;
  question: string;
  topK: number;
  thinkingLevel: "MEDIUM" | "HIGH";
  operation: Operation;
}

/** Canonical request-start metadata, independent of vector payload authority. */
export interface AuthorizedFile {
  readonly id: string;
  readonly projectId: string | null;
  readonly revisionId: string;
  readonly name: string;
  readonly mimeType: FileMimeType;
}

/** Exact authorized pairs shared by retrieval and canonical rechecks. */
export interface AuthorizedScope {
  readonly userId: string;
  readonly kind: "file" | "project";
  readonly projectId: string | null;
  readonly files: readonly AuthorizedFile[];
}

/** Runtime-validated evidence in global fusion order; score is not confidence. */
export interface RetrievedChunk extends DocumentChunk {
  chunkId: string;
  file: AuthorizedFile;
  score: number;
}

/** Eight-field public provenance, constructed only from trusted evidence. */
export interface Citation {
  sourceId: string;
  fileId: string;
  fileName: string;
  revisionId: string;
  chunkId: string;
  pageStart: number | null;
  pageEnd: number | null;
  excerpt: string;
}

/** Selected input and matching source map, after whole-chunk reduction. */
export interface PreparedContext {
  contents: string;
  sources: readonly Citation[];
}

/** Validated successful outcome; streaming deltas remain provisional. */
export interface AskOutcome {
  status: "answered" | "abstained";
  citations: Citation[];
}

/** Core service events independent of Express and SSE framing. */
export type AskEvent =
  | {
      type: "delta";
      text: string;
    }
  | {
      type: "complete";
      outcome: AskOutcome;
    };
