import { inputIdSchema } from "@validators/auth.validator";
import { updateSchema, type UpdateInput } from "@validators/file.validator";
import { validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { parseFile } from "./parseFile";

const update = (
  request: ApiRequest,
  fileId: string,
  input: UpdateInput,
  signal?: AbortSignal,
  projectId?: string | null,
) => {
  const id = validateInput(inputIdSchema, fileId);

  return request("/files/" + id, {
    method: "PATCH",
    policy: "protected",
    status: 200,
    signal,
    json: validateInput(updateSchema, input),
    parse: parseFile(id, false, projectId),
  });
};

export default update;
