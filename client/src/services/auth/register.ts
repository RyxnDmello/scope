import {
  authSchema,
  registerSchema,
  type RegisterInput,
} from "@validators/auth.validator";

import { parseJson, validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const register = (request: ApiRequest, input: RegisterInput) =>
  request("/auth/register", {
    method: "POST",
    policy: "cookie",
    status: 201,
    json: validateInput(registerSchema, input),
    parse: parseJson(authSchema),
  });

export default register;
