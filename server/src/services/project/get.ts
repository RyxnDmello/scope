import { toPublicProject } from "@type/project";

import inspect from "./inspect.ts";

/**
 * Returns owned metadata without reading vectors or children.
 *
 * @param userId - Authenticated canonical owner.
 * @param projectId - Validated path selector.
 * @throws An ApiError with equivalent missing/foreign treatment.
 */
const get = async (userId: string, projectId: string) =>
  toPublicProject(await inspect(userId, projectId));

export default get;
