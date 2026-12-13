import { Types } from "mongoose";

import ApiError from "@errors/ApiError";

import type { FileSchema, FileMimeType } from "@models/file.model";

/**
 * Serializes explicit public metadata without owner, bytes or recovery internals.
 *
 * @param file - Canonical metadata with ObjectId identities and timestamps.
 * @returns The public document metadata DTO.
 */
export const toPublicFile = (file: FileSchema) => {
  if (file.project !== null && !(file.project instanceof Types.ObjectId)) {
    throw new ApiError("File state unavailable", "SERVICE_UNAVAILABLE");
  }

  return {
    id: file._id.toHexString(),
    projectId: file.project === null ? null : file.project.toHexString(),
    name: file.name,
    status: file.status,
    mimeType: file.mimeType,
    sizeBytes: file.sizeBytes,
    description: file.description,
    createdAt: file.createdAt.toISOString(),
    updatedAt: file.updatedAt.toISOString(),
    revisionId: file.revisionId.toHexString(),
  };
};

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
