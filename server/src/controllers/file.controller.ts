import type { RequestHandler } from "express";

import fileService from "@services/file.service";
import ingestionService from "@services/ingestion.service";

import { authenticatedIdentity } from "@type/auth";

import { askLease } from "@middlewares/ask.middleware";
import { validatedInput } from "@middlewares/validator.middleware";
import { uploadLease, releaseUpload } from "@middlewares/upload.middleware";

import { askSchema } from "@validators/rag/ask.validator";
import {
  patchFileSchema,
  fileParamsSchema,
  listFilesOutputSchema,
} from "@validators/file/fields";

import { writeEvent } from "@utils/sse";

import ApiError from "@errors/ApiError";

/**
 * Returns owned metadata within strict pagination bounds.
 *
 * @param _ - The incoming request; pagination is already validated.
 * @param res - The response holding authenticated identity and validated locals.
 * @returns A promise that resolves after sending the metadata page.
 */
export const _list: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const input = validatedInput(res, listFilesOutputSchema, "query");

  const result = await fileService.list(uid, input);

  res.json(result);
};

/**
 * Inspects owned metadata without accessing original content or vectors.
 *
 * @param _ - The incoming request; the identifier is already validated.
 * @param res - The response holding authenticated identity and validated locals.
 * @returns A promise that resolves after sending owned metadata.
 */
export const _get: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { fileId } = validatedInput(res, fileParamsSchema, "params");

  const result = await fileService.get(uid, fileId);

  res.json(result);
};

/**
 * Changes only allowlisted metadata on an owned ready file.
 *
 * @param _ - The incoming request; metadata is already validated.
 * @param res - The response holding authenticated identity and validated locals.
 * @returns A promise that resolves after sending the updated metadata.
 */
export const _patch: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { fileId } = validatedInput(res, fileParamsSchema, "params");
  const input = validatedInput(res, patchFileSchema);

  const result = await fileService.patch(uid, fileId, input);

  res.json(result);
};

/**
 * Responds only after acknowledged all-revision and canonical cleanup.
 *
 * @param _ - The incoming request; the identifier is already validated.
 * @param res - The response holding authenticated identity and validated locals.
 * @returns A promise that resolves after sending the empty deletion response.
 */
export const _remove: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { fileId } = validatedInput(res, fileParamsSchema, "params");

  await fileService.remove(uid, fileId);

  res.status(204).end();
};

/**
 * Awaits server-owned ingestion even when the uploading client disconnects.
 *
 * Releases admission and buffer references only after awaited work settles.
 *
 * @param req - The request containing the complete in-memory upload.
 * @param res - The response holding authenticated identity and admission state.
 * @returns A promise that resolves after ingestion and transport cleanup.
 */
export const _upload: RequestHandler = async (req, res) => {
  const { uid } = authenticatedIdentity(res);

  const lease = uploadLease(res);

  lease.pending = true;

  try {
    lease.operation.check();
    const input = ingestionService.validateUpload(req.file, req.body);

    const result = await fileService.upload(uid, input, lease.operation);

    if (!res.destroyed) {
      res.status(201).json(result);
    }
  } finally {
    releaseUpload(req, res);
  }
};

/**
 * Prepares evidence before headers, then adapts validated domain events to SSE.
 *
 * @param _req - Request already authorized and validated by route middleware.
 * @param res - Response holding the request-owned admission and deadline.
 * @param next - Existing JSON error handling before headers are committed.
 * @returns After generation and transport teardown release admission.
 */
export const _ask: RequestHandler = async (_req, res, next) => {
  const lease = askLease(res);

  try {
    const { uid } = authenticatedIdentity(res);
    const { question } = validatedInput(res, askSchema);
    const { fileId } = validatedInput(res, fileParamsSchema, "params");

    const events = await fileService.ask(
      uid,
      fileId,
      question,
      lease.operation,
    );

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
