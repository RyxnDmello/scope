import {
  fileListSchema,
  uploadSchema,
  type UploadInput,
} from "@validators/file.validator";
import { inputIdSchema } from "@validators/auth.validator";
import { parseJson, validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { protocolError } from "@errors/ClientError";

import { parseFile } from "../file/parseFile";

const members = (
  request: ApiRequest,
  projectId: string,
  signal?: AbortSignal,
) => {
  const id = validateInput(inputIdSchema, projectId);

  return request(`/projects/${id}/files?limit=20&offset=0`, {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: async (response) => {
      const page = await parseJson(fileListSchema)(response);

      if (
        page.limit !== 20 ||
        page.offset !== 0 ||
        page.total > 20 ||
        page.files.length !== page.total ||
        page.files.some((file) => file.projectId !== id)
      ) {
        throw protocolError();
      }

      return page;
    },
  });
};

const upload = (request: ApiRequest, projectId: string, input: UploadInput) => {
  const id = validateInput(inputIdSchema, projectId);

  const data = validateInput(uploadSchema, input);

  const form = new FormData();

  form.append("file", data.file);

  if (data.name !== undefined) {
    form.append("name", data.name);
  }

  if (data.description !== undefined) {
    form.append("description", data.description);
  }

  return request(`/projects/${id}/files`, {
    method: "POST",
    policy: "protected",
    status: 201,
    body: form,
    timeoutMs: 310000,
    parse: parseFile(undefined, true, id),
  });
};

const memberService = { members, upload };

export default memberService;
