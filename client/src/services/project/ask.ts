import ragService from "@services/rag.service";

import { canonicalIdSchema } from "@validators/auth.validator";
import { questionSchema } from "@validators/file.validator";
import { validateInput } from "@validators/response.validator";
import type { ProjectAskScope } from "@validators/rag.validator";

import type { ApiRequest } from "@type/http";

const ask = (
  request: ApiRequest,
  scope: ProjectAskScope,
  question: string,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
) => {
  const id = validateInput(canonicalIdSchema, scope.projectId);

  return request(`/projects/${id}/ask`, {
    method: "POST",
    policy: "protected",
    status: 200,
    signal,
    timeoutMs: 125000,
    json: validateInput(questionSchema, { question }),
    parse: (response, activeSignal) =>
      ragService.consume(response, scope, activeSignal, onDelta),
  });
};

export default ask;
