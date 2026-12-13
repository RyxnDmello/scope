import { Types } from "mongoose";

import File from "@models/file.model";

import reserve from "@services/project/reserve";
import { authorizeMembership, membershipFilter } from "@services/file/inspect";

import vectorService from "@services/vector.service";
import embeddingService from "@services/embedding.service";

import { EMBEDDING_BATCH_SIZE } from "@constants/ingestion";

import ApiError from "@errors/ApiError";

import { toPublicFile, type DocumentUpload } from "@type/file";

import type { Operation } from "@utils/operation";

import extractDocument from "./extractDocument.ts";

/**
 * Coordinates canonical state and derived writes without a cross-store transaction.
 *
 * A durable marker precedes each upsert; unknown remote completion stays quarantined.
 * The deadline gates activation dispatch; confirmed ready state completes successfully
 * even if the deadline expires while activation or its confirmation is in flight.
 *
 * @param userId - The authenticated owner.
 * @param upload - Validated memory-only document bytes and metadata.
 * @param operation - The server-owned deadline, independent of client disconnect.
 * @param projectId - Optional server-owned membership selector; null is standalone.
 * @returns Public metadata for the confirmed ready revision.
 * @throws An ApiError on extraction, indexing, activation or uncertain recovery.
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

  const scope = {
    userId,
    fileId: fileId.toHexString(),
    revisionId: revisionId.toHexString(),
  };

  const filter = {
    _id: fileId,
    user: userId,
    ...membershipFilter(project),
    revisionId,
  };

  let uncertainWrite = false;
  let attemptedPoints = false;

  operation.check();

  if (projectId !== null) {
    await reserve(userId, projectId, fileId, revisionId, upload, operation);
  }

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
  };

  try {
    operation.check();

    if (projectId === null) {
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
    }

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

      await confirmProcessing();
      operation.check();

      const vectors = await embeddingService.embedDocuments(
        batch.map((chunk) => chunk.text),
        operation,
      );

      operation.check();

      const points = vectorService.createVectorPoints(scope, batch, vectors);

      const marked = await File.updateOne(
        {
          ...filter,
          status: "processing",
          recoveryRequired: false,
        },
        {
          $set: {
            recoveryRequired: true,
          },
        },
        {
          runValidators: true,
        },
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

      const cleared = await File.updateOne(
        {
          ...filter,
          status: "processing",
          recoveryRequired: true,
        },
        {
          $set: {
            recoveryRequired: false,
          },
        },
        {
          runValidators: true,
        },
      );

      if (
        !cleared.acknowledged ||
        cleared.matchedCount !== 1 ||
        cleared.modifiedCount !== 1
      ) {
        throw new Error("Write completion unavailable");
      }

      operation.check();
    }

    await confirmProcessing();
    operation.check();
    const activated = await File.updateOne(
      {
        ...filter,
        status: "processing",
        recoveryRequired: false,
      },
      {
        $set: {
          status: "ready",
        },
      },
      {
        runValidators: true,
      },
    );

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
        const failed = await File.updateOne(
          {
            ...filter,
            status: "processing",
            recoveryRequired: current.recoveryRequired,
          },
          {
            $set: {
              status: "failed",
              recoveryRequired: uncertainWrite,
            },
          },
          {
            runValidators: true,
          },
        );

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

    throw new ApiError(
      "Ingestion could not be completed",
      "SERVICE_UNAVAILABLE",
    );
  }
};

export default ingest;
