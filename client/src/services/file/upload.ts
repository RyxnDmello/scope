import {
  fileSchema,
  uploadSchema,
  type UploadInput,
} from "@validators/file.validator";
import { validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { parseFile } from "./parseFile";

const upload = (
  request: ApiRequest,
  input: UploadInput,
  signal?: AbortSignal,
) => {
  const data = validateInput(uploadSchema, input);

  const form = new FormData();

  form.append("file", data.file);

  if (data.name !== undefined) {
    form.append("name", data.name);
  }

  if (data.description !== undefined) {
    form.append("description", data.description);
  }

  return request("/files", {
    method: "POST",
    policy: "protected",
    status: 201,
    signal,
    body: form,
    timeoutMs: 310000,
    parse: parseFile(undefined, true, null),
  });
};

export default upload;
