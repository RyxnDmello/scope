import {
  authSchema,
  loginSchema,
  type LoginInput,
} from "@validators/auth.validator";

import { parseJson, validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const login = (request: ApiRequest, input: LoginInput) =>
  request("/auth/login", {
    method: "POST",
    policy: "cookie",
    status: 200,
    json: validateInput(loginSchema, input),
    parse: parseJson(authSchema),
  });

export default login;
