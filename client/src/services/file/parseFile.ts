import { fileSchema } from "@validators/file.validator";
import { parseJson } from "@validators/response.validator";

import { protocolError } from "@errors/ClientError";

/** A well-shaped DTO must still match the requested resource and operation. */
export const parseFile =
  (fileId?: string, requireReady = false, projectId?: string | null) =>
  async (response: Response) => {
    const file = await parseJson(fileSchema)(response);

    if (
      (fileId && file.id !== fileId.toLowerCase()) ||
      (projectId !== undefined && file.projectId !== projectId) ||
      (requireReady && file.status !== "ready")
    ) {
      throw protocolError();
    }

    return file;
  };
