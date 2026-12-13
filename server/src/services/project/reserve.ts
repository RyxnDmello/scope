import mongoose, { type Types } from "mongoose";

import File from "@models/file.model";
import Project from "@models/project.model";

import type { DocumentUpload } from "@type/file";
import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import { countMembers } from "./members.ts";
import { withProjectLock } from "./lock.ts";
import inspect, { projectFilter } from "./inspect.ts";

/**
 * Reserves once-generated IDs with a real shared parent write.
 *
 * No parser, provider or vector work runs inside the transaction or lock.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Validated parent selector.
 * @param fileId - One identity retained across transaction callback retries.
 * @param revisionId - One revision retained across retries.
 * @param upload - Validated metadata and bounded request bytes.
 * @param operation - Existing ingestion deadline checked before dispatch.
 * @throws An ApiError if capacity, parent write or exact commit confirmation fails.
 */
const reserve = async (
  userId: string,
  projectId: string,
  fileId: Types.ObjectId,
  revisionId: Types.ObjectId,
  upload: DocumentUpload,
  operation: Operation,
) =>
  withProjectLock(userId, projectId, async () => {
    const filter = {
      _id: fileId,
      user: userId,
      project: projectId,
      revisionId,
      status: "processing" as const,
      recoveryRequired: false,
    };

    try {
      await mongoose.connection.transaction(
        async () => {
          operation.check();
          const parent = await inspect(userId, projectId);
          const count = await countMembers(userId, projectId);

          if (count >= 20) {
            throw new ApiError(
              "Project capacity reached",
              "PROJECT_CAPACITY_REACHED",
            );
          }

          operation.check();
          const touched = await Project.updateOne(
            {
              ...projectFilter(userId, projectId),
              updatedAt: parent.updatedAt,
            },
            {
              $set: {
                updatedAt: new Date(
                  Math.max(Date.now(), parent.updatedAt.getTime() + 1),
                ),
              },
            },
            {
              runValidators: true,
              timestamps: false,
              maxTimeMS: 5000,
            },
          );

          if (
            !touched.acknowledged ||
            touched.matchedCount !== 1 ||
            touched.modifiedCount !== 1
          ) {
            throw new ApiError("Project is busy", "PROJECT_BUSY");
          }

          operation.check();
          await File.create([
            {
              ...filter,
              name: upload.name,
              description: upload.description,
              mimeType: upload.mimeType,
              sizeBytes: upload.bytes.length,
            },
          ]);
        },
        {
          maxCommitTimeMS: 5000,
          readConcern: {
            level: "snapshot",
          },
          writeConcern: {
            w: "majority",
          },
        },
      );
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      // Resolve a driver/commit failure only through exact primary majority readback.
    }

    try {
      const file = await File.findOne(filter)
        .read("primary")
        .readConcern("majority")
        .maxTimeMS(5000)
        .lean();

      if (!file) {
        throw new Error("Reservation not confirmed");
      }

      await inspect(userId, projectId);
    } catch {
      throw new ApiError(
        "File reservation could not be confirmed",
        "SERVICE_UNAVAILABLE",
      );
    }
  });

export default reserve;
