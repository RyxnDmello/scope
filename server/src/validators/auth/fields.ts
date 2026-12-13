import { z } from "zod";

import { VALIDATION_MESSAGES } from "@constants/validation";

/** Validates a trimmed Unicode-capable display name of 1–100 code points. */
export const nameSchema = z
  .string({
    error: VALIDATION_MESSAGES.NAME_TYPE,
  })
  .trim()
  .refine((value) => [...value].length >= 1, {
    error: VALIDATION_MESSAGES.NAME_REQUIRED,
  })
  .refine((value) => [...value].length <= 100, {
    error: VALIDATION_MESSAGES.NAME_LENGTH,
  });

/** Normalizes email before validating its format and maximum length. */
export const emailSchema = z
  .string({
    error: VALIDATION_MESSAGES.EMAIL_TYPE,
  })
  .trim()
  .toLowerCase()
  .min(1, {
    error: VALIDATION_MESSAGES.EMAIL_REQUIRED,
  })
  .max(254, {
    error: VALIDATION_MESSAGES.EMAIL_LENGTH,
  })
  .pipe(
    z.email({
      error: VALIDATION_MESSAGES.EMAIL_INVALID,
    }),
  );

/**
 * Bounds password code points without trimming, normalization or composition rules.
 *
 * @param min - The approved minimum for login (1) or registration (15).
 * @returns A schema preserving the exact supplied password.
 */
export const passwordSchema = (min: 1 | 15) =>
  z
    .string({
      error: VALIDATION_MESSAGES.PASSWORD_TYPE,
    })
    .max(256, {
      error: VALIDATION_MESSAGES.PASSWORD_MAX,
    })
    .refine((value) => [...value].length >= min, {
      error:
        min === 15
          ? VALIDATION_MESSAGES.PASSWORD_REGISTER_MIN
          : VALIDATION_MESSAGES.PASSWORD_LOGIN_MIN,
    })
    .refine((value) => [...value].length <= 128, {
      error: VALIDATION_MESSAGES.PASSWORD_MAX,
    });
