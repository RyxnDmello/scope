import { z } from "zod";

import { canonicalIdSchema } from "./auth.validator";

export const resourceNameSchema = (resource: "Document" | "Project") =>
  z
    .string({ error: `Enter a name for your ${resource.toLowerCase()}.` })
    .trim()
    .min(1, { error: `Enter a name for your ${resource.toLowerCase()}.` })
    .max(255, { error: `${resource} names cannot exceed 255 characters.` });

export const fileNameSchema = resourceNameSchema("Document");
export const descriptionSchema = z.string().max(1000, {
  error: "Your description cannot exceed 1,000 characters.",
});

export const metadataSchema = z.strictObject({
  name: fileNameSchema.optional(),
  description: descriptionSchema.optional(),
});

export const updateSchema = metadataSchema.refine(
  (value) => value.name !== undefined || value.description !== undefined,
  { error: "Change the document name or description to continue." },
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

export const documentFileSchema = (missingMessage: string) =>
  z.unknown().transform((value, context) => {
    const message =
      typeof File === "undefined" || !(value instanceof File)
        ? missingMessage
        : !(value.size > 0)
          ? "This document is empty. Select a document containing text."
          : value.size > 20 * 1024 * 1024
            ? "Your document exceeds the 20 MiB limit. Select a smaller file."
            : !/\.(pdf|txt)$/i.test(value.name) ||
                !["", "application/pdf", "text/plain"].includes(value.type)
              ? "Select a PDF or UTF-8 TXT file."
              : undefined;
    if (message) {
      context.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return value as File;
  });

export const documentSelectionSchema = z.array(z.unknown()).max(1, {
  error: "Select only one document at a time.",
});

export const replacementFormSchema = z.strictObject({
  file: documentFileSchema(
    "Select a new document to replace the existing content.",
  ),
  confirmed: z.boolean().refine((value) => value, {
    error:
      "Confirm that you understand the existing content will be permanently removed.",
  }),
});

export const uploadSchema = z.strictObject({
  file: documentFileSchema("Select a PDF or TXT document to continue."),
  name: fileNameSchema.optional(),
  description: descriptionSchema.optional(),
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
