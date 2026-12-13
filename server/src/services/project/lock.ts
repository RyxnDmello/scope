import { objectIdSchema } from "@validators/file/fields";

import ApiError from "@errors/ApiError";

const locked = new Set<string>();

/**
 * Serializes short same-parent mutations without nesting file locks.
 *
 * @param userId - Authenticated owner; normalized for the lock key.
 * @param projectId - Canonical parent; normalized for the same shared key.
 * @param operation - Canonical-only work awaited before release in finally.
 * @returns The settled operation result.
 * @throws An ApiError if this parent is already locked.
 */
export const withProjectLock = async <T>(
  userId: string,
  projectId: string,
  operation: () => Promise<T>,
): Promise<T> => {
  const key =
    objectIdSchema.parse(userId) + ":" + objectIdSchema.parse(projectId);

  if (locked.has(key)) {
    throw new ApiError("Project is busy", "PROJECT_BUSY");
  }

  locked.add(key);

  try {
    return await operation();
  } finally {
    locked.delete(key);
  }
};
