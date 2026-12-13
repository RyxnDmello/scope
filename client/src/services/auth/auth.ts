import { userSchema } from "@validators/auth.validator";
import { parseJson } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const auth = (request: ApiRequest, signal?: AbortSignal) =>
  request("/auth", {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: parseJson(userSchema),
  });

export default auth;
