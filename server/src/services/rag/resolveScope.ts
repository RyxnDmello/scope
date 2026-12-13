import File from "@models/file.model";

import { fileNameSchema, objectIdSchema } from "@validators/file/fields";

import type { AuthorizedScope } from "@type/rag";
import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

/**
 * Authorizes every requested null-project file before any AI or vector work.
 *
 * @param userId - Authenticated canonical owner.
 * @param fileIds - Server-derived identifiers, normalized and deduplicated here.
 * @param operation - Request-owned cancellation and deadline.
 * @returns An immutable canonical active-pair snapshot.
 * @throws A safe error for invalid, missing, foreign or unavailable scope.
 */
const resolveScope = async (
  userId: string,
  fileIds: readonly string[],
  operation: Operation,
): Promise<AuthorizedScope> => {
  operation.check();

  if (!Array.isArray(fileIds)) {
    throw new ApiError("Invalid Ask scope", "VALIDATION_ERROR");
  }

  const owner = objectIdSchema.safeParse(userId);
  const identifiers = fileIds.map((id) => objectIdSchema.safeParse(id));

  if (
    !owner.success ||
    !fileIds.length ||
    identifiers.some((id) => !id.success)
  ) {
    throw new ApiError("Invalid Ask scope", "VALIDATION_ERROR");
  }

  const ids = [
    ...new Set(
      identifiers.map((id) => {
        if (!id.success) {
          throw new ApiError("Invalid Ask scope", "VALIDATION_ERROR");
        }

        return id.data;
      }),
    ),
  ];

  const filter = {
    user: owner.data,
    project: null,
    _id: {
      $in: ids,
    },
  };

  const projection = {
    _id: 1,
    user: 1,
    project: 1,
    status: 1,
    recoveryRequired: 1,
    revisionId: 1,
    name: 1,
    mimeType: 1,
  };

  const dbFiles = await File.find(
    {
      ...filter,
      status: "ready",
      recoveryRequired: false,
    },
    projection,
  )
    .maxTimeMS(Math.max(1, Math.min(5000, operation.remaining())))
    .lean();

  operation.check();

  if (dbFiles.length !== ids.length) {
    const ownedFiles = await File.find(filter, {
      _id: 1,
    })
      .maxTimeMS(Math.max(1, Math.min(5000, operation.remaining())))
      .lean();

    operation.check();

    if (ownedFiles.length !== ids.length) {
      throw new ApiError("File not found", "FILE_NOT_FOUND");
    }

    throw new ApiError("File is not ready", "FILE_NOT_READY");
  }

  const files = ids.map((id) => {
    const file = dbFiles.find((item) => String(item._id) === id);

    if (
      !file ||
      String(file.user) !== owner.data ||
      file.project !== null ||
      file.status !== "ready" ||
      file.recoveryRequired !== false ||
      !objectIdSchema.safeParse(String(file.revisionId)).success ||
      !fileNameSchema.safeParse(file.name).success ||
      !["application/pdf", "text/plain"].includes(file.mimeType)
    ) {
      throw new ApiError("File is not ready", "FILE_NOT_READY");
    }

    return Object.freeze({
      id,
      revisionId: objectIdSchema.parse(String(file.revisionId)),
      name: file.name,
      mimeType: file.mimeType,
    });
  });

  return Object.freeze({
    userId: owner.data,
    files: Object.freeze(files),
  });
};

/**
 * Rejects lifecycle changes without invalidating harmless metadata renames.
 *
 * @param scope - Original authorized active-pair snapshot.
 * @param operation - Request-owned cancellation and deadline.
 * @throws A safe resource error if any canonical pair becomes unavailable.
 */
export const recheckScope = async (
  scope: AuthorizedScope,
  operation: Operation,
) => {
  const current = await resolveScope(
    scope.userId,
    scope.files.map((file) => file.id),
    operation,
  );

  if (
    scope.files.some(
      (file) =>
        !current.files.some(
          (item) =>
            item.id === file.id &&
            item.revisionId === file.revisionId &&
            item.mimeType === file.mimeType,
        ),
    )
  ) {
    throw new ApiError("File is not ready", "FILE_NOT_READY");
  }
};

export default resolveScope;
