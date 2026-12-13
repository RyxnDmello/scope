import { authSchema } from "@validators/auth.validator";
import { parseJson } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const refresh = (request: ApiRequest) =>
  request("/auth/refresh", {
    method: "POST",
    policy: "cookie",
    status: 200,
    parse: parseJson(authSchema),
  });

export default refresh;
