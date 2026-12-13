import File from "@models/file.model";

import { toPublicFile } from "@type/file";

import type { ListFiles } from "@validators/file/fields";

import { ownerFilter } from "./inspect.ts";

/**
 * Lists and counts metadata within the same explicit owner scope.
 *
 * @param userId - The authenticated owner.
 * @param input - Validated limit and offset for newest-first pagination.
 * @returns Public metadata, total count and applied pagination.
 */
const list = async (userId: string, { limit, offset }: ListFiles) => {
  const filter = ownerFilter(userId);

  const [files, total] = await Promise.all([
    File.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(offset)
      .limit(limit)
      .lean(),
    File.countDocuments(filter),
  ]);

  return {
    files: files.map(toPublicFile),
    total,
    limit,
    offset,
  };
};

export default list;
