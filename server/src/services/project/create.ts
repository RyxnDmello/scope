import Project from "@models/project.model";

import { toPublicProject } from "@type/project";

import { objectIdSchema } from "@validators/file/fields";
import type { CreateProject } from "@validators/project/fields";

/**
 * Creates an owned project; duplicate names are intentionally permitted.
 *
 * @param userId - Authenticated canonical owner.
 * @param metadata - Strict transformed name and description.
 * @returns The explicit public Project DTO.
 */
const create = async (userId: string, metadata: CreateProject) => {
  const project = await Project.create({
    user: objectIdSchema.parse(userId),
    name: metadata.name,
    description: metadata.description,
  });

  return toPublicProject(project);
};

export default create;
