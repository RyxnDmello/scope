import { z } from "zod";

/**
 * Shared file metadata and canonical boundary identities.
 */
export const fileNameSchema = z.string().trim().min(1).max(255);
export const descriptionSchema = z.string().max(1000);

/**
 * Validates ObjectId boundary strings and normalizes hexadecimal case.
 */
export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/)
  .transform((value) => value.toLowerCase());

export const fileParamsSchema = z.strictObject({
  fileId: objectIdSchema,
});

export const emptySchema = z.strictObject({});

/**
 * Accepts only optional user-facing upload metadata.
 */
export const uploadMetadataSchema = z.strictObject({
  name: fileNameSchema.optional(),
  description: descriptionSchema.optional(),
});

/**
 * Requires at least one allowlisted metadata change.
 */
export const patchFileSchema = uploadMetadataSchema.refine(
  (value) => value.name !== undefined || value.description !== undefined,
);

/**
 * Parses a bounded decimal query value without accepting numeric coercion forms.
 *
 * @param minimum - The smallest accepted integer.
 * @param maximum - The largest accepted safe integer.
 * @param fallback - The decimal default for an absent field.
 * @returns A string-input schema producing a bounded integer.
 */
const integerQuery = (minimum: number, maximum: number, fallback: string) =>
  z
    .string()
    .regex(/^(0|[1-9][0-9]*)$/)
    .default(fallback)
    .transform(Number)
    .refine(
      (value) =>
        Number.isSafeInteger(value) && value >= minimum && value <= maximum,
    );

/**
 * Converts strict public pagination strings to validated numeric values.
 */
export const listFilesSchema = z.strictObject({
  limit: integerQuery(1, 100, "50"),
  offset: integerQuery(0, Number.MAX_SAFE_INTEGER, "0"),
});

/**
 * Validates numeric locals after the request middleware has transformed strings.
 */
export const listFilesOutputSchema = z.strictObject({
  limit: z.number().int().min(1).max(100),
  offset: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
});

export type PatchFile = z.infer<typeof patchFileSchema>;
export type ListFiles = z.infer<typeof listFilesSchema>;
export type UploadMetadata = z.infer<typeof uploadMetadataSchema>;
