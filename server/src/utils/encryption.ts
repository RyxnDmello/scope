import { createHmac, timingSafeEqual } from "node:crypto";

import argon2 from "argon2";

/**
 * Computes the HMAC-SHA256 lookup digest without persisting the raw token.
 *
 * @param token - The opaque refresh token.
 * @param secret - The hexadecimal HMAC key.
 * @returns A lowercase hexadecimal digest.
 */
export const hashToken = (token: string, secret: string): string =>
  createHmac("sha256", Buffer.from(secret, "hex")).update(token).digest("hex");

/**
 * Compares a token digest using a timing-safe buffer comparison.
 *
 * @param token - The opaque token to verify.
 * @param hash - The stored hexadecimal digest.
 * @param secret - The hexadecimal HMAC key.
 * @returns Whether the digest matches.
 */
export const verifyToken = (
  token: string,
  hash: string,
  secret: string,
): boolean => {
  if (!/^[a-f0-9]{64}$/.test(hash)) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(hashToken(token, secret), "hex"),
    Buffer.from(hash, "hex"),
  );
};

/**
 * Hashes the exact password using the approved Argon2id parameters.
 *
 * @param plain - The original password, including whitespace and Unicode.
 * @returns A promise containing the encoded Argon2id hash.
 */
export const hashPassword = (plain: string) =>
  argon2.hash(plain, {
    timeCost: 2,
    parallelism: 1,
    memoryCost: 19456,
    type: argon2.argon2id,
  });

/**
 * Verifies an exact password against its encoded Argon2id hash.
 *
 * @param plain - The unchanged supplied password.
 * @param encrypted - The stored encoded hash.
 * @returns A promise indicating whether the password matches.
 */
export const verifyPassword = (plain: string, encrypted: string) =>
  argon2.verify(encrypted, plain);
