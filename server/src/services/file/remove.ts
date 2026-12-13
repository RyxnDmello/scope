import File from "@models/file.model";

import vectorService from "@services/vector.service";

import ApiError from "@errors/ApiError";

import inspect, { identityFilter, membershipFilter } from "./inspect.ts";
import { withFileLock } from "./lock.ts";

/**
 * Removes all owned revisions before conditionally removing canonical metadata.
 *
 * Unconfirmed remote writes remain unavailable for approved recovery.
 *
 * @param userId - The authenticated owner.
 * @param fileId - The canonical document identifier.
 * @throws An ApiError when ownership, lifecycle or cleanup cannot be confirmed.
 */
const remove = async (userId: string, fileId: string) =>
  withFileLock(userId + ":" + fileId, async () => {
    const file = await inspect(userId, fileId);

    if (file.status === "processing") {
      throw new ApiError("File is busy", "FILE_BUSY");
    }

    const filter = {
      ...identityFilter(userId, fileId),
      ...membershipFilter(file.project),
      revisionId: file.revisionId,
    };

    if (file.status !== "deleting") {
      const marked = await File.updateOne(
        {
          ...filter,
          status: file.status,
          recoveryRequired: file.recoveryRequired,
        },
        {
          $set: {
            status: "deleting",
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
        throw new ApiError("File is busy", "FILE_BUSY");
      }
    }

    if (file.recoveryRequired) {
      throw new ApiError(
        "File requires confirmed recovery before cleanup",
        "FILE_CLEANUP_FAILED",
      );
    }

    await vectorService.deletePoints({
      userId,
      fileId,
    });

    try {
      const deleted = await File.deleteOne({
        ...filter,
        status: "deleting",
        recoveryRequired: false,
      });

      if (!deleted.acknowledged || deleted.deletedCount !== 1) {
        const remaining = await File.exists({
          ...identityFilter(userId, fileId),
        });

        if (remaining) {
          throw new Error("Canonical deletion not confirmed");
        }
      }
    } catch {
      try {
        const remaining = await File.exists(identityFilter(userId, fileId));

        if (!remaining) {
          return;
        }
      } catch {}

      throw new ApiError(
        "File cleanup could not be confirmed; retry later",
        "FILE_CLEANUP_FAILED",
      );
    }
  });

export default remove;
