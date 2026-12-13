import File from "@models/file.model";

import { toPublicFile } from "@type/file";
import type { ListFiles } from "@validators/file/fields";

import inspect from "./inspect.ts";

/**
 * Authorizes the parent before paging its owned children in all states.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Validated immutable parent selector.
 * @param input - Validated pagination bounds.
 * @returns The existing File page shape with serialized membership.
 */
const listFiles = async (
  userId: string,
  projectId: string,
  { limit, offset }: ListFiles,
) => {
  const parent = await inspect(userId, projectId);

  const filter = {
    user: parent.user,
    project: parent._id,
  };

  const [files, total] = await Promise.all([
    File.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(offset)
      .limit(limit)
      .maxTimeMS(5000)
      .lean(),
    File.countDocuments(filter).maxTimeMS(5000),
  ]);

  return {
    files: files.map(toPublicFile),
    total,
    limit,
    offset,
  };
};

export default listFiles;
