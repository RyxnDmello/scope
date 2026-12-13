import { Types } from "mongoose";

import File from "@models/file.model";

import reserve from "@services/project/reserve";

import type { DocumentUpload } from "@type/file";

import type { Operation } from "@utils/operation";

import processRevision, { failRevision } from "./processRevision.ts";

/**
 * Reserves a new identity before shared revision processing.
 *
 * @param userId - Authenticated owner.
 * @param upload - Validated memory-only document bytes and metadata.
 * @param operation - Existing server-owned upload deadline.
 * @param projectId - Server-owned member selector, or standalone null.
 * @returns Public metadata for the confirmed ready revision.
 * @throws Safe creation, reservation or processing failures.
 */
const ingest = async (
  userId: string,
  upload: DocumentUpload,
  operation: Operation,
  projectId: string | null = null,
) => {
  const fileId = new Types.ObjectId();
  const revisionId = new Types.ObjectId();
  const project = projectId === null ? null : new Types.ObjectId(projectId);
  const identity = { userId, fileId, revisionId, project };

  operation.check();

  if (projectId !== null) {
    await reserve(userId, projectId, fileId, revisionId, upload, operation);
  } else {
    try {
      operation.check();

      await File.create({
        _id: fileId,
        user: userId,
        project: null,
        revisionId,
        name: upload.name,
        status: "processing",
        recoveryRequired: false,
        mimeType: upload.mimeType,
        sizeBytes: upload.bytes.length,
        description: upload.description,
      });
    } catch (error) {
      return failRevision(identity, error);
    }
  }

  return processRevision(identity, upload, operation);
};

export default ingest;
