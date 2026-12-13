import { z } from "zod";

import {
  fileNameSchema,
  descriptionSchema,
  objectIdSchema,
  patchFileSchema,
} from "@validators/file/fields";

/** Validated path selectors are separate from user-controlled metadata. */
export const projectParamsSchema = z.strictObject({
  projectId: objectIdSchema,
});

export const createProjectSchema = z.strictObject({
  name: fileNameSchema,
  description: descriptionSchema.default(""),
});

export const patchProjectSchema = patchFileSchema;

export type PatchProject = z.infer<typeof patchProjectSchema>;
export type CreateProject = z.infer<typeof createProjectSchema>;
