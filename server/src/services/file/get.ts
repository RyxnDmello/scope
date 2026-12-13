import { toPublicFile } from "@type/file";

import inspect from "./inspect.ts";

/**
 * Inspects owned metadata, including unavailable lifecycle states.
 *
 * @param userId - The authenticated owner.
 * @param fileId - The canonical document identifier.
 * @returns Public metadata without internal ownership or recovery fields.
 * @throws An ApiError when the document is inaccessible.
 */
const get = async (userId: string, fileId: string) =>
  toPublicFile(await inspect(userId, fileId));

export default get;
