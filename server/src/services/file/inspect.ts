import { Types } from "mongoose";

import File, { type FileSchema } from "@models/file.model";

import inspectProject from "@services/project/inspect";

import { objectIdSchema } from "@validators/file/fields";

import ApiError from "@errors/ApiError";

/** Builds an owner selector without assigning a membership scope. */
export const identityFilter = (userId: string, fileId?: string) => ({
  user: objectIdSchema.parse(userId),
  ...(fileId === undefined
    ? {}
    : {
        _id: objectIdSchema.parse(fileId),
      }),
});

/** Requires explicit persisted null, excluding missing canonical membership. */
export const membershipFilter = (project: Types.ObjectId | null) => ({
  project:
    project === null
      ? {
          $eq: null,
          $exists: true,
        }
      : project,
});

/** Keeps root list and standalone operations deliberately separate. */
export const ownerFilter = (userId: string, fileId?: string) => ({
  ...identityFilter(userId, fileId),
  ...membershipFilter(null),
});

/** Rejects malformed persisted membership without casting it to null. */
export const validateMembership = (file: Pick<FileSchema, "project">) => {
  if (file.project !== null && !(file.project instanceof Types.ObjectId)) {
    throw new ApiError("File state unavailable", "SERVICE_UNAVAILABLE");
  }
};

/** Checks parent ownership before individual file or lifecycle side effects. */
export const authorizeMembership = async (
  file: Pick<FileSchema, "user" | "project">,
) => {
  validateMembership(file);

  if (file.project !== null) {
    try {
      await inspectProject(file.user.toHexString(), file.project.toHexString());
    } catch (error) {
      if (error instanceof ApiError && error.code === "PROJECT_NOT_FOUND") {
        throw new ApiError("File not found", "FILE_NOT_FOUND");
      }

      throw error;
    }
  }
};

/** Resolves an owned individual file and validates immutable membership. */
const inspect = async (userId: string, fileId: string) => {
  const dbFile = await File.findOne(identityFilter(userId, fileId)).lean({
    versionKey: false,
  });

  if (!dbFile) {
    throw new ApiError("File not found", "FILE_NOT_FOUND");
  }

  await authorizeMembership(dbFile);

  return dbFile;
};

export default inspect;
