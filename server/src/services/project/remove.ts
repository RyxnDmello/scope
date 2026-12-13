import mongoose from "mongoose";

import Project from "@models/project.model";

import ApiError from "@errors/ApiError";

import inspect, { projectFilter } from "./inspect.ts";
import { withProjectLock } from "./lock.ts";
import { countMembers } from "./members.ts";

/**
 * Deletes an empty parent under the same write conflict as reservation.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Validated parent selector.
 * @throws An ApiError for members, conflicting writes or unconfirmed deletion.
 */
const remove = async (userId: string, projectId: string) =>
  withProjectLock(userId, projectId, async () => {
    let authorized = false;

    try {
      await mongoose.connection.transaction(
        async () => {
          const parent = await inspect(userId, projectId);

          authorized = true;

          const count = await countMembers(userId, projectId);

          if (count !== 0) {
            throw new ApiError(
              "Delete project files first",
              "PROJECT_NOT_EMPTY",
            );
          }

          const deleted = await Project.deleteOne(
            {
              ...projectFilter(userId, projectId),
              updatedAt: parent.updatedAt,
            },
            {
              maxTimeMS: 5000,
            },
          );

          if (!deleted.acknowledged || deleted.deletedCount !== 1) {
            throw new ApiError("Project is busy", "PROJECT_BUSY");
          }
        },
        {
          maxCommitTimeMS: 5000,
          readConcern: {
            level: "snapshot",
          },
          writeConcern: {
            w: "majority",
          },
        },
      );
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (!authorized) {
        throw new ApiError(
          "Project deletion could not be confirmed",
          "SERVICE_UNAVAILABLE",
        );
      }
    }

    try {
      const remaining = await Project.exists(projectFilter(userId, projectId))
        .read("primary")
        .readConcern("majority")
        .maxTimeMS(5000);

      if (remaining) {
        throw new Error("Parent deletion not confirmed");
      }
    } catch {
      throw new ApiError(
        "Project deletion could not be confirmed",
        "SERVICE_UNAVAILABLE",
      );
    }
  });

export default remove;
