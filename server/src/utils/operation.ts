import { setTimeout as delay } from "node:timers/promises";

import ApiError from "@errors/ApiError";

/**
 * Owns cancellation and a deadline without pretending to kill native/remote work.
 */
export interface Operation {
  signal: AbortSignal;
  check(): void;
  remaining(): number;
}

/**
 * Creates a deadline owner without detaching outstanding native or remote work.
 *
 * @param duration - The total processing budget in milliseconds.
 * @param parent - Optional server-owned cancellation signal.
 * @returns Deadline checks, an abort signal and explicit timer cleanup.
 */
export const createOperation = (duration: number, parent?: AbortSignal) => {
  const controller = new AbortController();
  const deadline = Date.now() + duration;
  const cancel = () => controller.abort();

  if (parent?.aborted) {
    cancel();
  }

  parent?.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, duration);
  timer.unref();
  const operation: Operation = {
    signal: controller.signal,
    remaining: () => Math.max(0, deadline - Date.now()),
    check: () => {
      if (controller.signal.aborted || Date.now() >= deadline) {
        throw new ApiError(
          "Operation timed out or cancelled",
          "OPERATION_TIMEOUT",
        );
      }
    },
  };

  return {
    ...operation,
    abort: cancel,
    dispose: () => {
      clearTimeout(timer);
      parent?.removeEventListener("abort", cancel);
    },
  };
};

/**
 * Waits for transient backoff within the remaining processing budget.
 *
 * @param milliseconds - The desired retry delay.
 * @param operation - The server-owned deadline and cancellation signal.
 * @throws An ApiError if the deadline expires or cancellation is observed.
 */
export const backoff = async (milliseconds: number, operation: Operation) => {
  operation.check();

  try {
    await delay(Math.min(milliseconds, operation.remaining()), undefined, {
      signal: operation.signal,
    });
  } catch {
    operation.check();
  }

  operation.check();
};
