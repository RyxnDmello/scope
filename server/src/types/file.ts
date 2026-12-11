import type { FileSchema, FileMimeType } from "@models/file.model";

/**
 * Serializes explicit public metadata without owner, bytes or recovery internals.
 *
 * @param file - Canonical metadata with ObjectId identities and timestamps.
 * @returns The public document metadata DTO.
 */
export const toPublicFile = (file: FileSchema) => ({
  id: file._id.toHexString(),
  projectId: file.project,
  name: file.name,
  description: file.description,
  status: file.status,
  revisionId: file.revisionId.toHexString(),
  mimeType: file.mimeType,
  sizeBytes: file.sizeBytes,
  createdAt: file.createdAt.toISOString(),
  updatedAt: file.updatedAt.toISOString(),
});

/**
 * Represents the public metadata serialization result.
 */
export type FileDto = ReturnType<typeof toPublicFile>;

/**
 * Represents ordered evidence with physical PDF pages or null TXT provenance.
 */
export interface DocumentChunk {
  chunkIndex: number;
  text: string;
  pageEnd: number | null;
  pageStart: number | null;
  contentType: "text" | "table";
}

/**
 * Identifies an authorized owner/file scope with an optional exact revision.
 */
export interface FileScope {
  userId: string;
  fileId: string;
  revisionId?: string;
}

/**
 * Request-owned buffer; never serialize or retain after the operation.
 */
export interface DocumentUpload {
  name: string;
  bytes: Buffer;
  description: string;
  mimeType: FileMimeType;
}
