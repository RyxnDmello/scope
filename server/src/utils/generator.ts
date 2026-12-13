import { randomBytes, randomUUID } from "node:crypto";

/**
 * Generates a random UUID for noncanonical token identifiers.
 *
 * @param hyphenated - Whether to preserve UUID separators.
 * @returns A random UUID string; canonical database IDs remain ObjectIds.
 */
export const generateUUID = (hyphenated = false): string => {
  const value = randomUUID();

  return hyphenated ? value : value.replace(/-/g, "");
};

/**
 * Generates a bounded cryptographically random base64url token.
 *
 * @param size - The entropy size in bytes, from 32 through 128.
 * @returns The encoded random bytes.
 * @throws An error if the requested entropy size is outside the allowed range.
 */
export const generateBytes = (size = 32): string => {
  if (!Number.isInteger(size) || size < 32 || size > 128) {
    throw new Error("Invalid random byte count");
  }

  return randomBytes(size).toString("base64url");
};
