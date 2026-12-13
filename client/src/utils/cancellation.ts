import { abortedError } from "@errors/ClientError";

/** Wait without allowing a retired caller to cancel shared cookie coordination. */
export const abortable = <T>(
  promise: Promise<T>,
  signal: AbortSignal,
): Promise<T> =>
  new Promise((resolve, reject) => {
    const abort = () => reject(abortedError());

    if (signal.aborted) {
      void promise.catch(() => {});
      reject(abortedError());

      return;
    }

    signal.addEventListener("abort", abort, { once: true });

    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", abort));
  });
