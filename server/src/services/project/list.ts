import Project from "@models/project.model";

import { toPublicProject } from "@type/project";

import type { ListFiles } from "@validators/file/fields";

import { projectFilter } from "./inspect.ts";

/**
 * Lists and counts the same owner scope with stable newest-first paging.
 *
 * @param userId - Authenticated canonical owner.
 * @param input - Validated pagination bounds.
 * @returns A Project page without internal membership or owner fields.
 */
const list = async (userId: string, { limit, offset }: ListFiles) => {
  const filter = projectFilter(userId);
  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(offset)
      .limit(limit)
      .maxTimeMS(5000)
      .lean(),
    Project.countDocuments(filter).maxTimeMS(5000),
  ]);

  return {
    projects: projects.map(toPublicProject),
    total,
    limit,
    offset,
  };
};

export default list;
