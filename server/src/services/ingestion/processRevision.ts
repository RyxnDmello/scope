import { Types } from "mongoose";

import File, { type FileSchema } from "@models/file.model";

import { authorizeMembership, membershipFilter } from "@services/file/inspect";
import vectorService from "@services/vector.service";
import embeddingService from "@services/embedding.service";

import { EMBEDDING_BATCH_SIZE } from "@constants/ingestion";

import ApiError from "@errors/ApiError";

import { toPublicFile, type DocumentUpload } from "@type/file";

import type { Operation } from "@utils/operation";

import extractDocument from "./extractDocument.ts";

/** Trusted, already reserved canonical processing identity. */
export interface ProcessingIdentity {
  userId: string;
  fileId: Types.ObjectId;
  revisionId: Types.ObjectId;
  project: Types.ObjectId | null;
}

/** Builds the exact owner, membership and revision fence for reserved work. */
const processingFilter = (identity: ProcessingIdentity) => ({
  _id: identity.fileId,
  user: identity.userId,
  ...membershipFilter(identity.project),
  revisionId: identity.revisionId,
});

/**
 * Fences every processing write against later same-revision retry cycles.
 *
 * @param identity - The trusted reserved or rotated processing identity.
 * @param current - The observed snapshot supplying timestamp and recovery state.
 * @param changes - Lifecycle changes applied with a monotonic timestamp.
 * @returns The write acknowledgement and expected next canonical snapshot.
 */
const updateProcessing = async (
  identity: ProcessingIdentity,
  current: FileSchema,
  changes: Partial<FileSchema>,
) => {
  const updatedAt = new Date(
    Math.max(Date.now(), current.updatedAt.getTime() + 1),
  );
  const next = { ...current, ...changes, updatedAt };
  const result = await File.updateOne(
    {
      ...processingFilter(identity),
      status: "processing",
      recoveryRequired: current.recoveryRequired,
      updatedAt: current.updatedAt,
    },
    { $set: { ...changes, updatedAt } },
    { runValidators: true, timestamps: false },
  );

  return { result, next };
};

/**
 * Compensates only an owned revision; unknown upserts stay quarantined.
 *
 * @param identity - Creation-owned or confirmed processing identity.
 * @param error - The original processing/creation failure.
 * @param uncertainWrite - Whether remote upsert completion remains unknown.
 * @param attemptedPoints - Whether this operation dispatched any points.
 * @returns Confirmed ready metadata when activation actually committed.
 * @throws The safe original failure or a cleanup/state confirmation error.
 */
export const failRevision = async (
  identity: ProcessingIdentity,
  error: unknown,
  uncertainWrite = false,
  attemptedPoints = false,
) => {
  const filter = processingFilter(identity);
  const scope = {
    userId: identity.userId,
    fileId: identity.fileId.toHexString(),
    revisionId: identity.revisionId.toHexString(),
  };
  let current;

  try {
    current = await File.findOne(filter).lean({
      versionKey: false,
    });
  } catch {
    throw new ApiError(
      "Ingestion state could not be confirmed",
      "SERVICE_UNAVAILABLE",
    );
  }

  if (current) {
    await authorizeMembership(current);
  }

  if (current?.status === "ready" && current.recoveryRequired === false) {
    return toPublicFile(current);
  }

  if (current?.status === "ready") {
    throw new ApiError(
      "Ingestion requires confirmed recovery",
      "FILE_CLEANUP_FAILED",
    );
  }

  if (current) {
    try {
      const { result: failed } = await updateProcessing(identity, current, {
        status: "failed",
        recoveryRequired: uncertainWrite,
      });

      if (
        !failed.acknowledged ||
        (current.status === "processing" && failed.matchedCount !== 1)
      ) {
        throw new Error();
      }

      if (!uncertainWrite && attemptedPoints) {
        await vectorService.deletePoints(scope);
      }
    } catch {
      throw new ApiError(
        "Ingestion cleanup requires retry",
        "FILE_CLEANUP_FAILED",
      );
    }
  }

  if (uncertainWrite) {
    throw new ApiError(
      "Ingestion requires confirmed recovery before cleanup",
      "FILE_CLEANUP_FAILED",
    );
  }

  if (error instanceof ApiError) {
    throw error;
  }

  throw new ApiError("Ingestion could not be completed", "SERVICE_UNAVAILABLE");
};

/**
 * Processes one confirmed revision through the shared bounded ingestion path.
 *
 * @param identity - Trusted reserved/rotated canonical identity.
 * @param upload - Validated in-memory bytes; descriptive metadata is not written.
 * @param operation - Existing server-owned deadline, independent of disconnect.
 * @returns Public metadata after all writes and activation are confirmed.
 * @throws Safe extraction, provider, deadline or uncertain recovery failures.
 */
const processRevision = async (
  identity: ProcessingIdentity,
  upload: DocumentUpload,
  operation: Operation,
) => {
  const { userId, project } = identity;
  const filter = processingFilter(identity);
  const scope = {
    userId,
    fileId: identity.fileId.toHexString(),
    revisionId: identity.revisionId.toHexString(),
  };
  let uncertainWrite = false;
  let attemptedPoints = false;

  /**
   * Requires the reserved revision to remain processing with an owned parent.
   */
  const confirmProcessing = async () => {
    const current = await File.findOne({
      ...filter,
      status: "processing",
      recoveryRequired: false,
    }).lean();

    if (!current) {
      throw new ApiError(
        "Ingestion state could not be confirmed",
        "SERVICE_UNAVAILABLE",
      );
    }

    await authorizeMembership(current);

    return current;
  };

  try {
    operation.check();

    await confirmProcessing();

    operation.check();

    const chunks = await extractDocument(
      upload.bytes,
      upload.mimeType,
      operation,
    );

    for (
      let offset = 0;
      offset < chunks.length;
      offset += EMBEDDING_BATCH_SIZE
    ) {
      operation.check();

      const batch = chunks.slice(offset, offset + EMBEDDING_BATCH_SIZE);

      const current = await confirmProcessing();
      operation.check();

      const vectors = await embeddingService.embedDocuments(
        batch.map((chunk) => chunk.text),
        operation,
      );

      operation.check();

      const points = vectorService.createVectorPoints(scope, batch, vectors);

      const { result: marked, next: markedFile } = await updateProcessing(
        identity,
        current,
        { recoveryRequired: true },
      );

      if (
        !marked.acknowledged ||
        marked.matchedCount !== 1 ||
        marked.modifiedCount !== 1
      ) {
        throw new Error("Write ownership unavailable");
      }

      operation.check();

      await authorizeMembership({ user: new Types.ObjectId(userId), project });
      operation.check();

      uncertainWrite = true;
      attemptedPoints = true;

      await vectorService.upsertPoints(points);

      uncertainWrite = false;

      const { result: cleared } = await updateProcessing(identity, markedFile, {
        recoveryRequired: false,
      });

      if (
        !cleared.acknowledged ||
        cleared.matchedCount !== 1 ||
        cleared.modifiedCount !== 1
      ) {
        throw new Error("Write completion unavailable");
      }

      operation.check();
    }

    const current = await confirmProcessing();
    operation.check();
    const { result: activated } = await updateProcessing(identity, current, {
      status: "ready",
    });

    if (
      !activated.acknowledged ||
      activated.matchedCount !== 1 ||
      activated.modifiedCount !== 1
    ) {
      throw new Error("Activation not confirmed");
    }

    const dbFile = await File.findOne({
      ...filter,
      status: "ready",
      recoveryRequired: false,
    }).lean({
      versionKey: false,
    });

    if (!dbFile) {
      throw new Error("Activation not visible");
    }

    return toPublicFile(dbFile);
  } catch (error) {
    return failRevision(identity, error, uncertainWrite, attemptedPoints);
  }
};

export default processRevision;
