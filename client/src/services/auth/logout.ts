import { parseEmpty } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const logout = (request: ApiRequest) =>
  request("/auth/logout", {
    method: "POST",
    policy: "cookie",
    status: 204,
    parse: parseEmpty,
  });

export default logout;
