import File from "@models/file.model";

import { toPublicFile } from "@type/file";

import ApiError from "@errors/ApiError";

import type { PatchFile } from "@validators/file/fields";

import { withFileLock } from "./lock.ts";
import inspect, { identityFilter, membershipFilter } from "./inspect.ts";

/**
 * Changes allowlisted metadata without changing revision or vector identity.
 *
 * @param userId - The authenticated owner.
 * @param fileId - The canonical document identifier.
 * @param metadata - Validated name and description changes.
 * @returns The updated public metadata.
 * @throws An ApiError when ownership, readiness or mutation guards fail.
 */
const patch = async (userId: string, fileId: string, metadata: PatchFile) =>
  withFileLock(userId + ":" + fileId, async () => {
    const dbFile = await inspect(userId, fileId);

    if (dbFile.status === "processing") {
      throw new ApiError("File is busy", "FILE_BUSY");
    }

    if (dbFile.status !== "ready") {
      throw new ApiError("File is not ready", "FILE_NOT_READY");
    }

    const update = {
      ...(metadata.name === undefined
        ? {}
        : {
            name: metadata.name,
          }),
      ...(metadata.description === undefined
        ? {}
        : {
            description: metadata.description,
          }),
    };

    const updated = await File.findOneAndUpdate(
      {
        ...identityFilter(userId, fileId),
        ...membershipFilter(dbFile.project),
        status: "ready",
        revisionId: dbFile.revisionId,
        recoveryRequired: dbFile.recoveryRequired,
      },
      {
        $set: update,
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean({
      versionKey: false,
    });

    if (!updated) {
      throw new ApiError("File is busy", "FILE_BUSY");
    }

    return toPublicFile(updated);
  });

export default patch;
