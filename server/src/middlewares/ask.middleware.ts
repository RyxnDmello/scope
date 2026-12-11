import { rateLimit } from "express-rate-limit";
import type { RequestHandler, Response } from "express";

import {
  ASK_ATTEMPTS,
  USER_ASK_SLOTS,
  GLOBAL_ASK_SLOTS,
  ASK_RATE_WINDOW_MS,
} from "@constants/rag";

import env from "@constants/environment";

import { authenticatedIdentity } from "@type/auth";

import { createOperation } from "@utils/operation";

import ApiError from "@errors/ApiError";

/** Admission remains owned until controller/provider teardown settles. */
interface AskLease {
  operation: ReturnType<typeof createOperation>;
  release(): void;
}

declare global {
  namespace Express {
    interface Locals {
      ask?: AskLease;
    }
  }
}

const users = new Map<string, number>();
let active = 0;

/** Independent authenticated-user attempt budget, including invalid attempts. */
export const askLimiter = rateLimit({
  limit: ASK_ATTEMPTS,
  legacyHeaders: false,
  standardHeaders: "draft-8",
  windowMs: ASK_RATE_WINDOW_MS,
  keyGenerator: (_req, res) => authenticatedIdentity(res).uid,
  handler: (_req, _res, next) =>
    next(new ApiError("Too many questions", "RATE_LIMIT_EXCEEDED")),
});

/**
 * Admits validated requests without queueing; disconnect aborts but never frees
 * capacity early while bounded SDK/store work is still settling.
 *
 * @param req - Authenticated and fully validated request.
 * @param res - Response owning cancellation and the admission lease.
 * @param next - Continues to the controller or forwards a safe capacity error.
 */
export const admitAsk: RequestHandler = (req, res, next) => {
  const { uid } = authenticatedIdentity(res);

  if (active >= GLOBAL_ASK_SLOTS || (users.get(uid) ?? 0) >= USER_ASK_SLOTS) {
    return next(
      new ApiError("Ask capacity unavailable", "RATE_LIMIT_EXCEEDED"),
    );
  }

  active++;

  users.set(uid, (users.get(uid) ?? 0) + 1);

  const operation = createOperation(env.ASK.ASK_TIMEOUT_MS);

  let released = false;

  const abort = () => operation.abort();

  const close = () => {
    if (!res.writableFinished) {
      abort();
    }
  };

  res.locals.ask = {
    operation,
    release: () => {
      if (released) {
        return;
      }

      released = true;
      active--;

      const remaining = (users.get(uid) ?? 1) - 1;

      if (remaining) {
        users.set(uid, remaining);
      } else {
        users.delete(uid);
      }

      operation.abort();
      operation.dispose();

      res.removeListener("close", close);
      res.removeListener("error", abort);
      req.removeListener("aborted", abort);

      delete res.locals.ask;
    },
  };

  res.once("close", close);
  res.once("error", abort);
  req.once("aborted", abort);

  if (req.aborted || res.destroyed) {
    abort();
  }

  next();
};

/** Returns the controller-owned admission established after validation. */
export const askLease = (res: Response): AskLease => {
  if (!res.locals.ask) {
    throw new ApiError("Ask admission unavailable", "INTERNAL_SERVER_ERROR");
  }

  return res.locals.ask;
};
