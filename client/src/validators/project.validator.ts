import { z } from "zod";

import { canonicalIdSchema } from "./auth.validator";
import { fileNameSchema } from "./file.validator";

export const projectSchema = z.strictObject({
  id: canonicalIdSchema,
  name: fileNameSchema,
  description: z.string().max(1000),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const createProjectSchema = z.strictObject({
  name: fileNameSchema,
  description: z.string().max(1000).default(""),
});

export const patchProjectSchema = z
  .strictObject({
    name: fileNameSchema.optional(),
    description: z.string().max(1000).optional(),
  })
  .refine(
    (value) => value.name !== undefined || value.description !== undefined,
  );

export const projectPageSchema = z
  .strictObject({
    projects: z.array(projectSchema),
    total: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
    limit: z.number().int().min(1).max(100),
    offset: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  })
  .refine(
    (page) =>
      page.projects.length <= page.limit &&
      page.projects.length <= page.total &&
      new Set(page.projects.map((project) => project.id)).size ===
        page.projects.length,
  );

export type ProjectDto = z.infer<typeof projectSchema>;

export type CreateProjectInput = z.input<typeof createProjectSchema>;

export type PatchProjectInput = z.infer<typeof patchProjectSchema>;
