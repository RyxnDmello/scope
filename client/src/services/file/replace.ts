import { z } from "zod";

import {
  fileSchema,
  uploadSchema,
  type FileDto,
} from "@validators/file.validator";
import { validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { protocolError } from "@errors/ClientError";

import { parseFile } from "./parseFile";

export const replaceSchema = z.strictObject({ file: uploadSchema.shape.file });

const replace = (
  request: ApiRequest,
  previous: FileDto,
  input: z.infer<typeof replaceSchema>,
) => {
  previous = validateInput(fileSchema, previous);

  const { file } = validateInput(replaceSchema, input);

  const form = new FormData();

  form.append("file", file);

  return request(`/files/${previous.id}/replace`, {
    method: "PATCH",
    policy: "protected",
    status: 200,
    body: form,
    timeoutMs: 310000,
    parse: async (response) => {
      const current = await parseFile(
        previous.id,
        true,
        previous.projectId,
      )(response);

      const expectedMime = /\.pdf$/i.test(file.name)
        ? "application/pdf"
        : "text/plain";

      if (
        current.revisionId === previous.revisionId ||
        current.name !== previous.name ||
        current.description !== previous.description ||
        current.createdAt !== previous.createdAt ||
        current.sizeBytes !== file.size ||
        current.mimeType !== expectedMime
      ) {
        throw protocolError();
      }

      return current;
    },
  });
};

export default replace;
