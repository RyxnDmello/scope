import type { Response } from "express";

import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

/**
 * Writes one JSON-framed event and awaits native backpressure without a queue.
 *
 * @param res - The open SSE response.
 * @param event - One of the four approved public event names.
 * @param data - JSON-serializable public data only.
 * @param operation - Cancellation/deadline owner for bounded drain waiting.
 * @throws A safe timeout/transport error; never writes after observed closure.
 */
export const writeEvent = async (
  res: Response,
  event: "delta" | "citations" | "done" | "error",
  data: unknown,
  operation: Operation,
) => {
  operation.check();

  if (res.destroyed || res.writableEnded) {
    throw new ApiError("Response closed", "OPERATION_TIMEOUT");
  }

  const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

  if (res.write(frame)) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      res.removeListener("drain", drained);
      res.removeListener("close", closed);
      res.removeListener("error", closed);
      operation.signal.removeEventListener("abort", closed);
    };

    const drained = () => {
      cleanup();
      resolve();
    };

    const closed = () => {
      cleanup();
      reject(new ApiError("Response closed or timed out", "OPERATION_TIMEOUT"));
    };

    res.once("close", closed);
    res.once("error", closed);
    res.once("drain", drained);

    operation.signal.addEventListener("abort", closed, {
      once: true,
    });

    if (res.destroyed || res.writableEnded || operation.signal.aborted) {
      closed();
    }
  });

  operation.check();
};
