import ingestionService from "@services/ingestion.service";

import type { DocumentUpload } from "@type/file";

import type { Operation } from "@utils/operation";

/**
 * Delegates an owned upload to the shared synchronous ingestion implementation.
 *
 * @param userId - The authenticated owner.
 * @param input - Validated in-memory bytes and metadata.
 * @param operation - The server-owned processing deadline.
 * @returns Public metadata after complete indexing and activation.
 */
const upload = (userId: string, input: DocumentUpload, operation: Operation) =>
  ingestionService.ingest(userId, input, operation);

export default upload;
