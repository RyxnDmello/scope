import type { RequestHandler, Response } from "express";

import { askLease } from "@middlewares/ask.middleware";

import type { AskEvent } from "@type/rag";
import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import { writeEvent } from "./sse.ts";

/**
 * Adapts either Ask entry through one bounded SSE and admission release path.
 *
 * @param prepare - Validated-local selection and shared RAG preparation.
 * @returns A handler that retains admission until awaited teardown settles.
 */
const createAskHandler =
  (
    prepare: (
      res: Response,
      operation: Operation,
    ) => Promise<AsyncGenerator<AskEvent>>,
  ): RequestHandler =>
  async (_req, res, next) => {
    const lease = askLease(res);

    try {
      const events = await prepare(res, lease.operation);

      lease.operation.check();

      if (res.destroyed) {
        return;
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.flushHeaders();

      for await (const event of events) {
        if (event.type === "delta") {
          await writeEvent(
            res,
            "delta",
            {
              text: event.text,
            },
            lease.operation,
          );
        } else {
          await writeEvent(
            res,
            "citations",
            {
              citations: event.outcome.citations,
            },
            lease.operation,
          );

          await writeEvent(
            res,
            "done",
            {
              status: event.outcome.status,
            },
            lease.operation,
          );
        }
      }

      if (!res.destroyed) {
        res.end();
      }
    } catch (error) {
      if (res.destroyed || res.writableEnded) {
        return;
      }

      if (!res.headersSent) {
        next(error);

        return;
      }

      const safe =
        error instanceof ApiError
          ? error
          : new ApiError("Answer unavailable", "INTERNAL_SERVER_ERROR");

      try {
        res.end(`event: error\ndata: ${JSON.stringify(safe.toJSON())}\n\n`);
      } catch {
        res.destroy();
      }
    } finally {
      lease.release();
    }
  };

export default createAskHandler;
