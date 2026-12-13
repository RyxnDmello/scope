import {
  fileListSchema,
  paginationSchema,
  type Pagination,
} from "@validators/file.validator";
import { parseJson, validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { protocolError } from "@errors/ClientError";

const list = (
  request: ApiRequest,
  pagination: Pagination,
  signal?: AbortSignal,
) => {
  const { limit, offset } = validateInput(paginationSchema, pagination);

  return request("/files?limit=" + limit + "&offset=" + offset, {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: async (response) => {
      const page = await parseJson(fileListSchema)(response);

      if (
        page.limit !== limit ||
        page.offset !== offset ||
        page.files.some((file) => file.projectId !== null)
      ) {
        throw protocolError();
      }

      return page;
    },
  });
};

export default list;
