import { z } from "zod";

import { canonicalIdSchema } from "./auth.validator";

export const fileNameSchema = z.string().trim().min(1).max(255);

export const metadataSchema = z.strictObject({
  name: fileNameSchema.optional(),
  description: z.string().max(1000).optional(),
});

export const updateSchema = metadataSchema.refine(
  (value) => value.name !== undefined || value.description !== undefined,
);

export const fileSchema = z.strictObject({
  id: canonicalIdSchema,
  projectId: canonicalIdSchema.nullable(),
  name: fileNameSchema,
  description: z.string().max(1000),
  status: z.enum(["processing", "ready", "failed", "deleting"]),
  revisionId: canonicalIdSchema,
  mimeType: z.enum(["application/pdf", "text/plain"]),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(20 * 1024 * 1024),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const paginationSchema = z.strictObject({
  limit: z.number().int().min(1).max(100).default(50),
  offset: z
    .number()
    .int()
    .nonnegative()
    .max(Number.MAX_SAFE_INTEGER)
    .default(0),
});

export const fileListSchema = z
  .strictObject({
    files: z.array(fileSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().min(1).max(100),
    offset: z.number().int().nonnegative(),
  })
  .refine(
    (value) =>
      Number.isSafeInteger(value.total) &&
      Number.isSafeInteger(value.offset) &&
      value.files.length <= value.limit &&
      value.files.length <= value.total &&
      new Set(value.files.map((file) => file.id)).size === value.files.length,
  );

export const uploadSchema = z.strictObject({
  file: z.custom<File>(
    (value) =>
      typeof File !== "undefined" &&
      value instanceof File &&
      value.size > 0 &&
      value.size <= 20 * 1024 * 1024 &&
      /\.(pdf|txt)$/i.test(value.name) &&
      ["", "application/pdf", "text/plain"].includes(value.type),
    "Choose one PDF or TXT up to 20 MiB",
  ),
  name: fileNameSchema.optional(),
  description: z.string().max(1000).optional(),
});

export const questionSchema = z.strictObject({
  question: z
    .string()
    .trim()
    .min(1)
    .refine((value) => [...value].length <= 2000),
});

export type FileDto = z.infer<typeof fileSchema>;

export type FilePage = z.infer<typeof fileListSchema>;

export type UploadInput = z.infer<typeof uploadSchema>;

export type UpdateInput = z.infer<typeof updateSchema>;

export type Pagination = z.infer<typeof paginationSchema>;

export type QuestionInput = z.infer<typeof questionSchema>;
