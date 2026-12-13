import ragService from "@services/rag.service";

import { questionSchema } from "@validators/file.validator";
import type { FileAskScope } from "@validators/rag.validator";
import { canonicalIdSchema } from "@validators/auth.validator";
import { validateInput } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

const ask = (
  request: ApiRequest,
  scope: FileAskScope,
  question: string,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
) => {
  const fileId = validateInput(canonicalIdSchema, scope.fileId);

  validateInput(canonicalIdSchema, scope.revisionId);

  return request("/files/" + fileId + "/ask", {
    method: "POST",
    policy: "protected",
    signal,
    status: 200,
    timeoutMs: 125000,
    json: validateInput(questionSchema, { question }),
    parse: (response, activeSignal) =>
      ragService.consume(response, scope, activeSignal, onDelta),
  });
};

export default ask;
