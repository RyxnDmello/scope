import ApiError from "@errors/ApiError";

const locked = new Set<string>();

/**
 * Rejects competing process-local mutations while preserving persistence guards.
 *
 * @template T - The business operation result.
 * @param fileId - The owner-qualified mutation key.
 * @param operation - The operation to await before releasing the key.
 * @returns The operation result.
 * @throws An ApiError if the key is already held.
 */
export const withFileLock = async <T>(
  fileId: string,
  operation: () => Promise<T>,
): Promise<T> => {
  if (locked.has(fileId)) {
    throw new ApiError("File is busy", "FILE_BUSY");
  }

  locked.add(fileId);

  try {
    return await operation();
  } finally {
    locked.delete(fileId);
  }
};
