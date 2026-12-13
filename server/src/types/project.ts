import type { ProjectSchema } from "@models/project.model";

/** Serializes only public project metadata and canonical string identities. */
export const toPublicProject = (project: ProjectSchema) => ({
  id: project._id.toHexString(),
  name: project.name,
  description: project.description,
  createdAt: project.createdAt.toISOString(),
  updatedAt: project.updatedAt.toISOString(),
});

export type ProjectDto = ReturnType<typeof toPublicProject>;
