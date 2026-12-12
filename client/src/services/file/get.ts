import { inputIdSchema } from "@validators/auth.validator";
import { validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { parseFile } from "./parseFile";

const get = (request: ApiRequest, fileId: string, signal?: AbortSignal) => {
  const id = validateInput(inputIdSchema, fileId);

  return request("/files/" + id, {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: parseFile(id),
  });
};

export default get;
