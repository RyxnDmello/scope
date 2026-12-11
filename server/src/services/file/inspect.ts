import File from "@models/file.model";

import ApiError from "@errors/ApiError";

import { objectIdSchema } from "@validators/file/fields";

/**
 * Builds canonical owner and PLAN 01 membership predicates.
 *
 * @param userId - The authenticated owner.
 * @param fileId - An optional canonical document identifier.
 * @returns A filter containing only validated canonical identities.
 * @throws A ZodError if an identity is invalid.
 */
export const ownerFilter = (userId: string, fileId?: string) => ({
  user: objectIdSchema.parse(userId),
  project: null,
  ...(fileId === undefined
    ? {}
    : {
        _id: objectIdSchema.parse(fileId),
      }),
});

/**
 * Looks up metadata within explicit owner and PLAN 01 membership predicates.
 *
 * @param userId - The authenticated owner.
 * @param fileId - The canonical document identifier.
 * @returns The owned canonical metadata.
 * @throws An ApiError with the same response for foreign and missing files.
 */
const inspect = async (userId: string, fileId: string) => {
  const dbFile = await File.findOne(ownerFilter(userId, fileId)).lean({
    versionKey: false,
  });

  if (!dbFile) {
    throw new ApiError("File not found", "FILE_NOT_FOUND");
  }

  return dbFile;
};

export default inspect;
