import { z } from "zod";

import { canonicalIdSchema } from "./auth.validator";

const pagesSchema = z.number().int().positive().max(300).nullable();

export const citationSchema = z
  .strictObject({
    sourceId: z.string().regex(/^S(?:[1-9]|1[0-2])$/),
    fileId: canonicalIdSchema,
    fileName: z.string().min(1).max(255),
    revisionId: canonicalIdSchema,
    chunkId: z.uuid(),
    pageStart: pagesSchema,
    pageEnd: pagesSchema,
    excerpt: z
      .string()
      .min(1)
      .refine((value) => new TextEncoder().encode(value).length <= 64 * 1024),
  })
  .refine(
    (value) =>
      (value.pageStart === null && value.pageEnd === null) ||
      (value.pageStart !== null &&
        value.pageEnd !== null &&
        value.pageEnd >= value.pageStart),
  );

export const deltaSchema = z.strictObject({
  text: z.string().refine((text) => [...text].length <= 4096),
});

export const citationsSchema = z.strictObject({
  citations: z.array(citationSchema).max(12),
});

export const doneSchema = z.strictObject({
  status: z.enum(["answered", "abstained"]),
});

export type Citation = z.infer<typeof citationSchema>;

export type AnswerStatus = z.infer<typeof doneSchema>["status"];

export interface FileAskScope {
  kind?: "file";
  fileId: string;
  revisionId: string;
  mimeType: "application/pdf" | "text/plain";
}

export interface ProjectAskScope {
  kind: "project";
  projectId: string;
  files: readonly FileAskScope[];
}

export type AskScope = FileAskScope | ProjectAskScope;

export interface AskResult {
  text: string;
  citations: Citation[];
  status: AnswerStatus;
}
