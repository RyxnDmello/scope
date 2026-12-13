import { inputIdSchema } from "@validators/auth.validator";
import { parseEmpty, validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const remove = (request: ApiRequest, fileId: string, signal?: AbortSignal) =>
  request("/files/" + validateInput(inputIdSchema, fileId), {
    method: "DELETE",
    policy: "protected",
    status: 204,
    signal,
    parse: parseEmpty,
  });

export default remove;
