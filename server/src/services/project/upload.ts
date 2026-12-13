import ingestionService from "@services/ingestion.service";

import type { DocumentUpload } from "@type/file";
import type { Operation } from "@utils/operation";

/**
 * Delegates validated member bytes to the shared ingestion pipeline.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Server-owned selector, separate from multipart metadata.
 * @param input - Validated bounded in-memory bytes and metadata.
 * @param operation - Existing server-owned deadline and cancellation.
 * @returns The confirmed ready public File DTO.
 */
const upload = (
  userId: string,
  projectId: string,
  input: DocumentUpload,
  operation: Operation,
) => ingestionService.ingest(userId, input, operation, projectId);

export default upload;
