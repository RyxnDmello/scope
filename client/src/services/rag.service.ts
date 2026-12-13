import {
  doneSchema,
  deltaSchema,
  citationSchema,
  citationsSchema,
  type AskScope,
  type Citation,
  type AskResult,
} from "@validators/rag.validator";
import { errorSchema } from "@validators/response.validator";

import { abortable } from "@utils/cancellation";
import { createSseParser, MAX_STREAM_BYTES } from "@utils/parseSse";

import ClientError, { protocolError } from "@errors/ClientError";

const validateCompletion = (result: AskResult, scope: AskScope) => {
  if (!result.text.trim()) {
    throw protocolError();
  }

  const markers: string[] = [];

  const project = scope.kind === "project";

  const descriptors = project ? scope.files : [scope];

  const maximum = project ? 12 : 8;

  if (result.citations.length > maximum) {
    throw protocolError();
  }

  for (const match of result.text.matchAll(
    /\[\s*[sS](?=[\d\s+\-\]])[^\]]*(?:\]|$)/g,
  )) {
    const marker = match[0];

    if (
      !/^\[S(?:[1-9]|1[0-2])\]$/.test(marker) ||
      Number(marker.slice(2, -1)) > maximum ||
      result.text[match.index - 1] === "[" ||
      result.text[match.index + marker.length] === "]"
    ) {
      throw protocolError();
    }

    const sourceId = marker.slice(1, -1);

    if (!markers.includes(sourceId)) {
      markers.push(sourceId);
    }
  }

  if (/\[\[\s*INSUFFICIENT/i.test(result.text)) {
    throw protocolError();
  }

  if (result.status === "abstained") {
    if (result.citations.length || markers.length) {
      throw protocolError();
    }

    return;
  }

  if (!markers.length || markers.length !== result.citations.length) {
    throw protocolError();
  }

  const chunks = new Set<string>();

  result.citations.forEach((citation, index) => {
    const descriptor = descriptors.find(
      (file) =>
        file.fileId === citation.fileId &&
        file.revisionId === citation.revisionId,
    );

    if (
      !citationSchema.safeParse(citation).success ||
      citation.sourceId !== markers[index] ||
      !descriptor ||
      chunks.has(citation.chunkId) ||
      (descriptor?.mimeType === "text/plain" && citation.pageStart !== null) ||
      (descriptor?.mimeType === "application/pdf" &&
        citation.pageStart === null)
    ) {
      throw protocolError();
    }

    chunks.add(citation.chunkId);
  });
};

/** Consumes provisional deltas; returns trusted final state only after valid EOF. */
const consume = async (
  response: Response,
  scope: AskScope,
  signal: AbortSignal,
  onDelta: (text: string) => void,
): Promise<AskResult> => {
  if (
    response.headers.get("content-type")?.split(";")[0].trim() !==
      "text/event-stream" ||
    !response.body
  ) {
    throw protocolError();
  }

  let text = "";

  let citations: Citation[] | undefined;

  let status: AskResult["status"] | undefined;

  let totalBytes = 0;

  let answerBytes = 0;

  let terminalTimer: ReturnType<typeof setTimeout> | undefined;

  const terminal = new AbortController();

  const readSignal = AbortSignal.any([signal, terminal.signal]);

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  const encoder = new TextEncoder();

  const reader = response.body.getReader();

  const parser = createSseParser((frame) => {
    if (status) {
      throw protocolError();
    }

    let payload: unknown;

    try {
      payload = JSON.parse(frame.data);
    } catch {
      throw protocolError();
    }

    if (frame.event === "delta") {
      const parsed = deltaSchema.safeParse(payload);

      if (!parsed.success || citations) {
        throw protocolError();
      }

      answerBytes += encoder.encode(parsed.data.text).length;

      if (answerBytes > 256 * 1024) {
        throw protocolError();
      }

      text += parsed.data.text;
      onDelta(parsed.data.text);

      return;
    }

    if (frame.event === "citations") {
      const parsed = citationsSchema.safeParse(payload);

      if (!parsed.success || citations) {
        throw protocolError();
      }

      citations = parsed.data.citations;

      return;
    }

    if (frame.event === "done") {
      const parsed = doneSchema.safeParse(payload);

      if (!parsed.success || !citations) {
        throw protocolError();
      }

      status = parsed.data.status;
      terminalTimer = setTimeout(() => terminal.abort(), 1000);

      return;
    }

    if (frame.event === "error") {
      const parsed = errorSchema.safeParse(payload);

      if (!parsed.success) {
        throw protocolError();
      }

      throw new ClientError(parsed.data.error, parsed.data.code, "api");
    }

    throw protocolError();
  });

  try {
    while (true) {
      const chunk = await abortable(reader.read(), readSignal);

      if (chunk.done) {
        parser.push(decoder.decode());
        parser.finish();
        break;
      }

      totalBytes += chunk.value.byteLength;

      if (totalBytes > MAX_STREAM_BYTES) {
        throw protocolError();
      }

      parser.push(
        decoder.decode(chunk.value, {
          stream: true,
        }),
      );
    }

    if (!status || !citations) {
      throw protocolError();
    }

    const result = {
      text,
      status,
      citations,
    };

    validateCompletion(result, scope);

    return result;
  } catch (error) {
    if (error instanceof ClientError && !terminal.signal.aborted) {
      throw error;
    }

    throw protocolError();
  } finally {
    clearTimeout(terminalTimer);
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
};

const ragService = {
  consume,
};

export default ragService;
