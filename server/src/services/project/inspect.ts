import Project from "@models/project.model";

import { objectIdSchema } from "@validators/file/fields";

import ApiError from "@errors/ApiError";

/** Builds an exact canonical owner/parent selector from validated identities. */
export const projectFilter = (userId: string, projectId?: string) => ({
  user: objectIdSchema.parse(userId),
  ...(projectId === undefined
    ? {}
    : {
        _id: objectIdSchema.parse(projectId),
      }),
});

/** Authorizes parent existence and ownership without revealing foreign state. */
const inspect = async (userId: string, projectId: string) => {
  const project = await Project.findOne(projectFilter(userId, projectId))
    .maxTimeMS(5000)
    .lean({
      versionKey: false,
    });

  if (!project) {
    throw new ApiError("Project not found", "PROJECT_NOT_FOUND");
  }

  return project;
};

export default inspect;
