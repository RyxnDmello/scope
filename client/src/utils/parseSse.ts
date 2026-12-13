import { protocolError } from "@errors/ClientError";

export const MAX_FRAME_BYTES = 4 * 1024 * 1024;

export const MAX_STREAM_BYTES = 8 * 1024 * 1024;

export interface SseFrame {
  event: string;
  data: string;
}

/** Pure framing: line endings, multiline data and comments survive chunk splits. */
export const createSseParser = (onFrame: (frame: SseFrame) => void) => {
  let event = "";

  let pending = "";

  let frameBytes = 0;

  let data: string[] = [];

  const encoder = new TextEncoder();

  const line = (value: string) => {
    frameBytes += encoder.encode(value).length + 1;

    if (frameBytes > MAX_FRAME_BYTES) {
      throw protocolError();
    }

    if (value === "") {
      if (data.length) {
        onFrame({
          event: event || "message",
          data: data.join("\n"),
        });
      }

      data = [];
      event = "";
      frameBytes = 0;

      return;
    }

    if (value.startsWith(":")) {
      return;
    }

    const colon = value.indexOf(":");

    const name = colon < 0 ? value : value.slice(0, colon);

    const content = colon < 0 ? "" : value.slice(colon + 1).replace(/^ /, "");

    if (name === "event") {
      event = content;
    } else if (name === "data") {
      data.push(content);
    } else {
      // Scope has no event IDs, reconnect hints or extension fields.
      throw protocolError();
    }
  };

  const push = (chunk: string) => {
    pending += chunk;

    while (true) {
      const match = /[\r\n]/.exec(pending);

      if (!match) {
        break;
      }

      const index = match.index;

      if (pending[index] === "\r" && index === pending.length - 1) {
        break;
      }

      const width =
        pending[index] === "\r" && pending[index + 1] === "\n" ? 2 : 1;

      const value = pending.slice(0, index);

      pending = pending.slice(index + width);
      line(value);
    }

    if (encoder.encode(pending).length + frameBytes > MAX_FRAME_BYTES) {
      throw protocolError();
    }
  };

  const finish = () => {
    if (pending === "\r") {
      line("");
      pending = "";
    }

    // A missing blank event delimiter is not an acknowledged final frame.
    if (pending || event || data.length) {
      throw protocolError();
    }
  };

  return {
    push,
    finish,
  };
};
