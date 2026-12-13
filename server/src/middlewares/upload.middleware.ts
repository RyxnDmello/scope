import multer from "multer";
import { rateLimit } from "express-rate-limit";
import type { Request, RequestHandler, Response } from "express";

import { authenticatedIdentity } from "@type/auth";

import {
  UPLOAD_ATTEMPTS,
  GLOBAL_INGESTION_SLOTS,
  UPLOAD_RATE_WINDOW_MS,
} from "@constants/ingestion";

import env from "@constants/environment";

import { createOperation } from "@utils/operation";

import ApiError from "@errors/ApiError";

/**
 * Holds admission until multipart teardown or server-owned processing settles.
 */
interface UploadLease {
  operation: ReturnType<typeof createOperation>;
  pending: boolean;
  buffered: boolean;
  release(): void;
}

declare global {
  namespace Express {
    interface Locals {
      ingestion?: UploadLease;
    }
  }
}

const users = new Map<string, number>();
let active = 0;

/**
 * Separate per-user attempt budget; authentication budgets are unchanged.
 */
export const uploadLimiter = rateLimit({
  windowMs: UPLOAD_RATE_WINDOW_MS,
  limit: UPLOAD_ATTEMPTS,
  keyGenerator: (_req, res) => authenticatedIdentity(res).uid,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new ApiError("Too many uploads", "RATE_LIMIT_EXCEEDED")),
});

/**
 * Acquires bounded process-local ownership before Multer allocates file buffers.
 *
 * @param req - The authenticated multipart request, still unbuffered.
 * @param res - The response holding trusted identity and the resulting lease.
 * @param next - Continues to buffering or receives a safe admission error.
 */
export const admitUpload: RequestHandler = (req, res, next) => {
  const { uid } = authenticatedIdentity(res);

  if (
    active >= GLOBAL_INGESTION_SLOTS ||
    (users.get(uid) ?? 0) >= env.INGESTION.MAX_CONCURRENT_INGESTIONS
  ) {
    return next(
      new ApiError("Ingestion capacity unavailable", "RATE_LIMIT_EXCEEDED"),
    );
  }

  if (!req.is("multipart/form-data")) {
    return next(new ApiError("Multipart upload required", "BAD_REQUEST"));
  }

  const length = req.get("Content-Length");

  if (
    length &&
    (!/^\d+$/.test(length) ||
      Number(length) > env.INGESTION.MAX_FILE_SIZE_MB * 1024 * 1024 + 16384)
  ) {
    return next(
      new ApiError("File exceeds the upload limit", "FILE_TOO_LARGE"),
    );
  }

  users.set(uid, (users.get(uid) ?? 0) + 1);
  active++;
  const operation = createOperation(env.INGESTION.INGESTION_TIMEOUT_MS);
  let released = false;

  const abort = () => {
    if (!lease.buffered) {
      operation.abort();
    }
  };

  const close = () => {
    if (!res.writableFinished) {
      abort();
    }

    if (!lease.pending) {
      lease.release();
    }
  };

  const onDeadline = () => {
    if (!lease.buffered) {
      req.destroy();
    }
  };

  const lease: UploadLease = {
    operation,
    pending: true,
    buffered: false,
    release: () => {
      if (released || lease.pending) {
        return;
      }

      released = true;

      users.delete(uid);

      active--;

      operation.dispose();
      operation.signal.removeEventListener("abort", onDeadline);

      res.removeListener("close", close);
      res.removeListener("finish", close);
      req.removeListener("aborted", abort);

      if (req.file) {
        delete req.file;
      }

      delete res.locals.ingestion;
    },
  };

  res.locals.ingestion = lease;

  res.once("close", close);
  res.once("finish", close);
  req.once("aborted", abort);

  operation.signal.addEventListener("abort", onDeadline, { once: true });

  next();
};

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fields: 2,
    parts: 3,
    fieldSize: 4000,
    fieldNameSize: 32,
    fileSize: env.INGESTION.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
}).single("file");

/**
 * Transfers complete uploads to server ownership; awaits teardown on errors.
 *
 * @param req - The admitted multipart request.
 * @param res - The response holding the existing admission lease.
 * @param next - Continues to ingestion only after the complete body is buffered.
 */
export const bufferUpload: RequestHandler = (req, res, next) => {
  memoryUpload(req, res, (error: unknown) => {
    const lease = uploadLease(res);

    lease.pending = false;
    lease.buffered = true;

    if (error || lease.operation.signal.aborted) {
      lease.release();

      const size =
        error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";

      return next(
        new ApiError(
          size ? "File exceeds the upload limit" : "Invalid multipart upload",
          size ? "FILE_TOO_LARGE" : "BAD_REQUEST",
        ),
      );
    }

    next();
  });
};

/**
 * Requires the pre-buffer lease instead of allocating resources inside a service.
 *
 * @param res - The response holding admission state.
 * @returns The existing upload lease.
 * @throws An error if admission middleware has not run.
 */
export const uploadLease = (res: Response): UploadLease => {
  if (!res.locals.ingestion) {
    throw new Error("Upload admission required");
  }

  return res.locals.ingestion;
};

/**
 * Drops request-owned references after awaited processing; does not promise memory erasure.
 *
 * @param req - The request holding any remaining upload buffer reference.
 * @param res - The response holding the server-owned admission lease.
 */
export const releaseUpload = (req: Request, res: Response) => {
  const lease = res.locals.ingestion;

  if (req.file) {
    delete req.file;
  }

  if (lease) {
    lease.pending = false;
    lease.release();
  }
};
