import Project from "@models/project.model";

import { toPublicProject } from "@type/project";

import type { PatchProject } from "@validators/project/fields";

import ApiError from "@errors/ApiError";

import inspect, { projectFilter } from "./inspect.ts";
import { withProjectLock } from "./lock.ts";

/**
 * Applies allowlisted metadata under the shared short parent guard.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Validated parent selector.
 * @param metadata - Name and/or description only.
 * @returns Public metadata after the exact guarded update.
 * @throws An ApiError for missing, foreign or conflicting parent state.
 */
const patch = async (
  userId: string,
  projectId: string,
  metadata: PatchProject,
) =>
  withProjectLock(userId, projectId, async () => {
    const current = await inspect(userId, projectId);

    const updated = await Project.findOneAndUpdate(
      {
        ...projectFilter(userId, projectId),
        updatedAt: current.updatedAt,
      },
      {
        $set: {
          updatedAt: new Date(
            Math.max(Date.now(), current.updatedAt.getTime() + 1),
          ),
          ...(metadata.name === undefined
            ? {}
            : {
                name: metadata.name,
              }),
          ...(metadata.description === undefined
            ? {}
            : {
                description: metadata.description,
              }),
        },
      },
      {
        new: true,
        runValidators: true,
        timestamps: false,
        maxTimeMS: 5000,
      },
    ).lean({
      versionKey: false,
    });

    if (!updated) {
      throw new ApiError("Project is busy", "PROJECT_BUSY");
    }

    return toPublicProject(updated);
  });

export default patch;
